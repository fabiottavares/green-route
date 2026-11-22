package domain

import "uuid"

const (
	WeekdayMonday    = "MONDAY"
	WeekdayTuesday   = "TUESDAY"
	WeekdayWednesday = "WEDNESDAY"
	WeekdayThursday  = "THURSDAY"
	WeekdayFriday    = "FRIDAY"
	WeekdaySaturday  = "SATURDAY"
	WeekdaySunday    = "SUNDAY"
)

type Weekday struct {
	ID   uuid.UUID `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
	Code string    `json:"code" example:"MONDAY"`
	Name string    `json:"name" example:"Monday"`
} // @name [Domain]-Weekday
