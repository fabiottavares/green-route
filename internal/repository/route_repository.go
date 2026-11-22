package repository

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"uuid"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	"github.com/fabiottavares/green-route-api/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type RouteRepository struct {
	db                      *pgxpool.Pool
	routeScheduleRepository *RouteScheduleRepository
}

func NewRouteRepository(db *pgxpool.Pool, routeScheduleRepository *RouteScheduleRepository) *RouteRepository {
	return &RouteRepository{db: db, routeScheduleRepository: routeScheduleRepository}
}

// Create grava a rota e seus horários na mesma transação.
func (r *RouteRepository) Create(ctx context.Context, route *domain.Route) error {
	const query = `
		INSERT INTO green_route.route (account_id, name, geometry)
		VALUES (
			$1,
			$2,
			ST_SetSRID(
				ST_MakeLine(ARRAY(
					SELECT ST_MakePoint(t.lon, t.lat)
					FROM unnest($3::float8[], $4::float8[]) WITH ORDINALITY AS t(lon, lat, ord)
					ORDER BY t.ord
				)),
				4326
			)
		)
		RETURNING id, created_at, updated_at`

	lons := make([]float64, len(route.Geometry))
	lats := make([]float64, len(route.Geometry))
	for i, c := range route.Geometry {
		lons[i] = c.Longitude
		lats[i] = c.Latitude
	}

	tx, err := r.db.Begin(ctx)
	if err != nil {
		return mapPgError(err)
	}
	defer tx.Rollback(ctx) // no-op depois do Commit

	err = tx.QueryRow(ctx, query, route.AccountID, route.Name, lons, lats).
		Scan(&route.ID, &route.CreatedAt, &route.UpdatedAt)
	if err != nil {
		return mapPgError(err)
	}

	for i := range route.Schedules {
		created, err := r.routeScheduleRepository.Create(ctx, tx, route.ID, &route.Schedules[i])
		if err != nil {
			return err
		}
		route.Schedules[i] = *created
	}

	if err := tx.Commit(ctx); err != nil {
		return mapPgError(err)
	}

	if route.Schedules == nil {
		route.Schedules = make([]domain.RouteSchedule, 0)
	}
	return nil
}

// FindAll lista as rotas da conta, já com os horários.
func (r *RouteRepository) FindAll(ctx context.Context, accountId uuid.UUID) ([]domain.Route, error) {
	const query = `
		SELECT id, account_id, name, ST_AsGeoJSON(geometry), created_at, updated_at
		FROM green_route.route
		WHERE account_id = $1 AND deleted_at IS NULL
		ORDER BY created_at DESC`

	rows, err := r.db.Query(ctx, query, accountId)
	if err != nil {
		return nil, mapPgError(err)
	}
	defer rows.Close()

	routes := make([]domain.Route, 0)
	ids := make([]uuid.UUID, 0)
	for rows.Next() {
		var (
			route   domain.Route
			geoJSON string
		)
		if err := rows.Scan(
			&route.ID, &route.AccountID, &route.Name, &geoJSON,
			&route.CreatedAt, &route.UpdatedAt,
		); err != nil {
			return nil, mapPgError(err)
		}

		coords, err := parseLineString(geoJSON)
		if err != nil {
			return nil, err
		}
		route.Geometry = coords
		routes = append(routes, route)
		ids = append(ids, route.ID)
	}
	if err := rows.Err(); err != nil {
		return nil, mapPgError(err)
	}
	rows.Close() // libera a conexão antes da próxima query

	if len(routes) == 0 {
		return routes, nil
	}

	schedulesByRoute, err := r.routeScheduleRepository.FindByRouteIds(ctx, ids)
	if err != nil {
		return nil, err
	}
	for i := range routes {
		if s, ok := schedulesByRoute[routes[i].ID]; ok {
			routes[i].Schedules = s
		} else {
			routes[i].Schedules = make([]domain.RouteSchedule, 0)
		}
	}
	return routes, nil
}

// parseLineString converte o GeoJSON do PostGIS ([lon, lat]) em []domain.Coordinate.
func parseLineString(geoJSON string) ([]domain.Coordinate, error) {
	var g struct {
		Coordinates [][2]float64 `json:"coordinates"`
	}
	if err := json.Unmarshal([]byte(geoJSON), &g); err != nil {
		return nil, fmt.Errorf("parse route geometry: %w", err)
	}

	coords := make([]domain.Coordinate, len(g.Coordinates))
	for i, c := range g.Coordinates {
		coords[i] = domain.Coordinate{Longitude: c[0], Latitude: c[1]}
	}
	return coords, nil
}

func (r *RouteRepository) FindNearest(ctx context.Context, latitude, longitude float64) (*domain.NearestRoute, error) {
	const query = `
		WITH p AS (
			SELECT ST_SetSRID(ST_MakePoint($1, $2), 4326) AS geom
		)
		SELECT
			r.id, r.name, ST_AsGeoJSON(r.geometry),
			r.created_at, r.updated_at,
			ST_AsGeoJSON(ST_ClosestPoint(r.geometry, p.geom))
		FROM green_route.route r, p
		WHERE r.deleted_at IS NULL
		ORDER BY r.geometry::geography <-> p.geom::geography
		LIMIT 1`

	var (
		result       domain.NearestRoute
		routeGeoJSON string
		pointGeoJSON string
	)
	err := r.db.QueryRow(ctx, query, longitude, latitude).Scan(
		&result.Route.ID, &result.Route.Name, &routeGeoJSON,
		&result.Route.CreatedAt, &result.Route.UpdatedAt,
		&pointGeoJSON,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, apperror.ErrRouteNotFound
		}
		return nil, mapPgError(err)
	}

	coords, err := parseLineString(routeGeoJSON)
	if err != nil {
		return nil, err
	}
	result.Route.Geometry = coords

	point, err := parsePoint(pointGeoJSON)
	if err != nil {
		return nil, err
	}
	result.ClosestPoint = point

	schedules, err := r.routeScheduleRepository.FindByRouteId(ctx, result.Route.ID)
	if err != nil {
		return nil, err
	}
	result.Route.Schedules = schedules

	return &result, nil
}

func parsePoint(geoJSON string) (domain.Coordinate, error) {
	var g struct {
		Coordinates [2]float64 `json:"coordinates"`
	}
	if err := json.Unmarshal([]byte(geoJSON), &g); err != nil {
		return domain.Coordinate{}, fmt.Errorf("parse closest point: %w", err)
	}
	return domain.Coordinate{Longitude: g.Coordinates[0], Latitude: g.Coordinates[1]}, nil
}
