package domain

import (
	"time"
	"uuid"
)

type Account struct {
	ID                   uuid.UUID  `json:"id" example:"550e8400-e29b-41d4-a716-446655440000"`
	Name                 string     `json:"name" example:"Account name"`
	Email                string     `json:"email" example:"account@email.com"`
	PasswordHash         string     `json:"-"`
	PasswordResetKeyHash *string    `json:"-"`
	CreatedAt            time.Time  `json:"createdAt" example:"2026-11-16T02:35:50.027552Z"`
	UpdatedAt            time.Time  `json:"-"`
	DeletedAt            *time.Time `json:"-"`
	PasswordResetAt      *time.Time `json:"-"`
} // @name [Domain]-Account
