package dto

type ErrorResponse struct {
	Status int    `json:"status" example:"400"`
	Error  string `json:"error" example:"Error description"`
} // @name [Dto]-ErrorResponse
