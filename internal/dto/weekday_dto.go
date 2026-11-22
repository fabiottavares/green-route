package dto

import "uuid"

type WeekdayOutput struct {
	ID   uuid.UUID `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
	Code string    `json:"code" example:"MONDAY"`
	Name string    `json:"name" example:"Monday"`
} // @name [Dto]-WeekdayResponse

type WeekdayCodeInput struct {
	Code string `json:"code" example:"MONDAY"`
} // @name [Dto]-WeekdayCodeRequest
