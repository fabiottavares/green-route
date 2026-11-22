package domain

import (
	"time"
	"uuid"
)

type Coordinate struct {
	Latitude  float64 `json:"latitude" example:"-21.2453"`
	Longitude float64 `json:"longitude" example:"-44.9999"`
} // @name [Domain]-Coordinate

type Route struct {
	ID        uuid.UUID       `json:"id" example:"550e8400-e29b-41d4-a716-446655440001"`
	AccountID uuid.UUID       `json:"accountId" example:"550e8400-e29b-41d4-a716-446655440003"`
	Name      string          `json:"name" example:"Route name"`
	Geometry  []Coordinate    `json:"geometry"`
	Schedules []RouteSchedule `json:"schedules"`
	CreatedAt time.Time       `json:"createdAt" example:"2026-11-16T02:35:50.027552Z"`
	UpdatedAt time.Time       `json:"updatedAt" example:"2026-11-16T02:35:50.027552Z"`
	DeletedAt *time.Time      `json:"-"`
} // @name [Domain]-Route
