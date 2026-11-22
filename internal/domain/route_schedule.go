package domain

import "uuid"

type RouteSchedule struct {
	ID      uuid.UUID `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
	Weekday Weekday   `json:"weekday"`
	StartAt string    `json:"startAt" example:"22:00"`
	EndAt   string    `json:"endAt" example:"02:00"`
} // @name [Domain]-RouteSchedule
