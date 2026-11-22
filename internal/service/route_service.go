package service

import (
	"context"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"uuid"

	"github.com/fabiottavares/green-route-api/internal/domain"
	"github.com/fabiottavares/green-route-api/internal/dto"
	"github.com/fabiottavares/green-route-api/internal/repository"
)

var (
	ErrInvalidRoute = errors.New("invalid route")

	timeRegex = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)
)

type RouteService struct {
	routeRepository *repository.RouteRepository
}

func NewRouteService(routeRepository *repository.RouteRepository) *RouteService {
	return &RouteService{routeRepository: routeRepository}
}

func (s *RouteService) Create(ctx context.Context, input dto.CreateRouteInput, accountId uuid.UUID) (*domain.Route, error) {
	name := strings.TrimSpace(input.Name)
	if name == "" {
		return nil, fmt.Errorf("%w: name is required", ErrInvalidRoute)
	}
	if len(input.Geometry) < 2 {
		return nil, fmt.Errorf("%w: geometry needs at least 2 points", ErrInvalidRoute)
	}

	geometry := make([]domain.Coordinate, len(input.Geometry))
	for i, c := range input.Geometry {
		if c.Latitude < -90 || c.Latitude > 90 || c.Longitude < -180 || c.Longitude > 180 {
			return nil, fmt.Errorf("%w: invalid coordinate at position %d", ErrInvalidRoute, i)
		}
		geometry[i] = domain.Coordinate{Latitude: c.Latitude, Longitude: c.Longitude}
	}

	schedules := make([]domain.RouteSchedule, 0, len(input.Schedules))
	for i, in := range input.Schedules {
		if in.WeekdayID == uuid.Nil() {
			return nil, fmt.Errorf("%w: weekdayId is required at schedule %d", ErrInvalidRoute, i)
		}
		if !timeRegex.MatchString(in.StartAt) || !timeRegex.MatchString(in.EndAt) {
			return nil, fmt.Errorf("%w: startAt and endAt must be HH:MM at schedule %d", ErrInvalidRoute, i)
		}
		schedules = append(schedules, domain.RouteSchedule{
			Weekday: domain.Weekday{ID: in.WeekdayID},
			StartAt: in.StartAt,
			EndAt:   in.EndAt,
		})
	}

	route := &domain.Route{
		AccountID: accountId,
		Name:      name,
		Geometry:  geometry,
		Schedules: schedules,
	}
	if err := s.routeRepository.Create(ctx, route); err != nil {
		return nil, err
	}
	return route, nil
}

func (s *RouteService) FindAll(ctx context.Context, accountId uuid.UUID) ([]domain.Route, error) {
	return s.routeRepository.FindAll(ctx, accountId)
}

func (s *RouteService) FindNearest(ctx context.Context, input dto.NearestRouteInput) (*domain.NearestRoute, error) {
	if input.Latitude < -90 || input.Latitude > 90 || input.Longitude < -180 || input.Longitude > 180 {
		return nil, fmt.Errorf("%w: invalid coordinate", ErrInvalidRoute)
	}
	return s.routeRepository.FindNearest(ctx, input.Latitude, input.Longitude)
}
