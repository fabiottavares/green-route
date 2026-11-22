package repository

import (
	"context"
	"uuid"

	"github.com/fabiottavares/green-route-api/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// queryRower é satisfeita por *pgxpool.Pool e por pgx.Tx.
type queryRower interface {
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

type RouteScheduleRepository struct {
	db *pgxpool.Pool
}

func NewRouteScheduleRepository(db *pgxpool.Pool) *RouteScheduleRepository {
	return &RouteScheduleRepository{db: db}
}

// Create grava um horário. Passe a tx para gravar dentro de uma transação
// ou o pool para uso avulso. O Weekday.ID já deve estar resolvido.
func (r *RouteScheduleRepository) Create(ctx context.Context, q queryRower, routeId uuid.UUID, s *domain.RouteSchedule) (*domain.RouteSchedule, error) {
	const query = `
		INSERT INTO green_route.route_schedule (route_id, weekday_id, start_at, end_at)
		VALUES ($1, $2, $3, $4)
		RETURNING id`

	err := q.QueryRow(ctx, query, routeId, s.Weekday.ID, s.StartAt, s.EndAt).Scan(&s.ID)
	if err != nil {
		return nil, mapPgError(err)
	}
	return s, nil
}

func (r *RouteScheduleRepository) FindById(ctx context.Context, id uuid.UUID) (*domain.RouteSchedule, error) {
	const query = `
		SELECT rs.id, w.id, w.code, w.name, rs.start_at, rs.end_at
		FROM green_route.route_schedule rs
		JOIN green_route.weekday w ON w.id = rs.weekday_id
		WHERE rs.id = $1`

	var s domain.RouteSchedule
	err := r.db.QueryRow(ctx, query, id).Scan(
		&s.ID,
		&s.Weekday.ID, &s.Weekday.Code, &s.Weekday.Name,
		&s.StartAt, &s.EndAt,
	)
	if err != nil {
		return nil, mapPgError(err)
	}
	return &s, nil
}

func (r *RouteScheduleRepository) FindByRouteId(ctx context.Context, routeId uuid.UUID) ([]domain.RouteSchedule, error) {
	const query = `
		SELECT rs.id, w.id, w.code, w.name, rs.start_at, rs.end_at
		FROM green_route.route_schedule rs
		JOIN green_route.weekday w ON w.id = rs.weekday_id
		WHERE rs.route_id = $1
		ORDER BY
			CASE w.code
				WHEN 'MONDAY'    THEN 1
				WHEN 'TUESDAY'   THEN 2
				WHEN 'WEDNESDAY' THEN 3
				WHEN 'THURSDAY'  THEN 4
				WHEN 'FRIDAY'    THEN 5
				WHEN 'SATURDAY'  THEN 6
				WHEN 'SUNDAY'    THEN 7
			END,
			rs.start_at`

	rows, err := r.db.Query(ctx, query, routeId)
	if err != nil {
		return nil, mapPgError(err)
	}
	defer rows.Close()

	schedules := make([]domain.RouteSchedule, 0)
	for rows.Next() {
		var s domain.RouteSchedule
		if err := rows.Scan(
			&s.ID,
			&s.Weekday.ID, &s.Weekday.Code, &s.Weekday.Name,
			&s.StartAt, &s.EndAt,
		); err != nil {
			return nil, mapPgError(err)
		}
		schedules = append(schedules, s)
	}
	if err := rows.Err(); err != nil {
		return nil, mapPgError(err)
	}
	return schedules, nil
}

// FindByRouteIds carrega os horários de várias rotas de uma vez (evita N+1).
func (r *RouteScheduleRepository) FindByRouteIds(ctx context.Context, routeIds []uuid.UUID) (map[uuid.UUID][]domain.RouteSchedule, error) {
	const query = `
		SELECT rs.route_id, rs.id, w.id, w.code, w.name, rs.start_at, rs.end_at
		FROM green_route.route_schedule rs
		JOIN green_route.weekday w ON w.id = rs.weekday_id
		WHERE rs.route_id = ANY($1)
		ORDER BY
			CASE w.code
				WHEN 'MONDAY'    THEN 1
				WHEN 'TUESDAY'   THEN 2
				WHEN 'WEDNESDAY' THEN 3
				WHEN 'THURSDAY'  THEN 4
				WHEN 'FRIDAY'    THEN 5
				WHEN 'SATURDAY'  THEN 6
				WHEN 'SUNDAY'    THEN 7
			END,
			rs.start_at`

	rows, err := r.db.Query(ctx, query, routeIds)
	if err != nil {
		return nil, mapPgError(err)
	}
	defer rows.Close()

	result := make(map[uuid.UUID][]domain.RouteSchedule, len(routeIds))
	for rows.Next() {
		var (
			routeId uuid.UUID
			s       domain.RouteSchedule
		)
		if err := rows.Scan(
			&routeId, &s.ID,
			&s.Weekday.ID, &s.Weekday.Code, &s.Weekday.Name,
			&s.StartAt, &s.EndAt,
		); err != nil {
			return nil, mapPgError(err)
		}
		result[routeId] = append(result[routeId], s)
	}
	if err := rows.Err(); err != nil {
		return nil, mapPgError(err)
	}
	return result, nil
}
