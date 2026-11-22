package dto

import "uuid"

type CoordinateInput struct {
	Latitude  float64 `json:"latitude" example:"-21.2453"`
	Longitude float64 `json:"longitude" example:"-44.9999"`
} // @name [Dto]-Coordinate

type CreateRouteInput struct {
	Name      string                     `json:"name" example:"Route name"`
	Geometry  []CoordinateInput          `json:"geometry"`
	Schedules []CreateRouteScheduleInput `json:"schedules"`
} // @name [Dto]-CreateRouteRequest

type UpdateRouteInput struct {
	Name     *string            `json:"name,omitempty" example:"Route name"`
	Geometry *[]CoordinateInput `json:"geometry,omitempty"`
} // @name [Dto]-UpdateRouteRequest

type RouteIDInput struct {
	ID uuid.UUID `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
} // @name [Dto]-RouteIDRequest

type NearestRouteInput struct {
	Latitude  float64 `json:"latitude" example:"-21.2453"`
	Longitude float64 `json:"longitude" example:"-44.9999"`
} // @name [Dto]-NearestRouteRequest
