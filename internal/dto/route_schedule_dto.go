package dto

import "uuid"

type CreateRouteScheduleInput struct {
	WeekdayID uuid.UUID `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
	StartAt   string    `json:"startAt" example:"08:00"`
	EndAt     string    `json:"endAt" example:"10:30"`
} // @name [Dto]-CreateRouteScheduleRequest

type UpdateRouteScheduleInput struct {
	WeekdayCode *string `json:"weekdayCode,omitempty" example:"MONDAY"`
	StartAt     *string `json:"startAt,omitempty" example:"08:00"`
	EndAt       *string `json:"endAt,omitempty" example:"10:30"`
} // @name [Dto]-UpdateRouteScheduleRequest

type SetRouteSchedulesInput struct {
	Schedules []CreateRouteScheduleInput `json:"schedules"`
} // @name [Dto]-SetRouteSchedulesRequest

type RouteScheduleIDInput struct {
	ID uuid.UUID `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
} // @name [Dto]-RouteScheduleIDRequest
