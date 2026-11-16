package repository

import (
	"context"
	"uuid"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	"github.com/fabiottavares/green-route-api/internal/domain"
	"github.com/jackc/pgx/v5/pgxpool"
)

type AccountRepository struct {
	db *pgxpool.Pool
}

func NewAccountRepository(db *pgxpool.Pool) *AccountRepository {
	return &AccountRepository{db: db}
}

func (r *AccountRepository) Create(ctx context.Context, u *domain.Account) error {
	const query = `
		INSERT INTO green_route.account (name, email, password_hash)
		VALUES ($1, $2, $3)
		RETURNING id, created_at, updated_at`

	err := r.db.QueryRow(ctx, query, u.Name, u.Email, u.PasswordHash).
		Scan(&u.ID, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		return mapPgError(err)
	}
	return nil
}

func (r *AccountRepository) FindByEmail(ctx context.Context, email string) (*domain.Account, error) {
	const query = `
		SELECT id, name, email, password_hash, password_reset_key_hash, created_at, updated_at, deleted_at
		FROM green_route.account
		WHERE lower(email) = lower($1) AND deleted_at IS NULL`

	var a domain.Account
	err := r.db.QueryRow(ctx, query, email).Scan(
		&a.ID, &a.Name, &a.Email, &a.PasswordHash, &a.PasswordResetKeyHash,
		&a.CreatedAt, &a.UpdatedAt, &a.DeletedAt,
	)
	if err != nil {
		return nil, mapPgError(err)
	}
	return &a, nil
}

func (r *AccountRepository) FindById(ctx context.Context, id uuid.UUID) (*domain.Account, error) {

	const query = `
		SELECT id, name, email, password_hash, created_at, updated_at, deleted_at
		FROM green_route.account
		WHERE id = $1 AND deleted_at IS NULL`

	var a domain.Account
	err := r.db.QueryRow(ctx, query, id.String()).Scan(
		&a.ID, &a.Name, &a.Email, &a.PasswordHash,
		&a.CreatedAt, &a.UpdatedAt, &a.DeletedAt,
	)
	if err != nil {
		return nil, mapPgError(err)
	}
	return &a, nil
}

func (r *AccountRepository) SetHashResetPasswordKeyByAccountEmail(ctx context.Context, email string, hash string) error {

	const query = `
		UPDATE green_route.account
		SET password_reset_key_hash = $1
		WHERE email = $2 AND deleted_at IS NULL`

	tag, err := r.db.Exec(ctx, query, hash, email)
	if err != nil {
		return mapPgError(err)
	}
	if tag.RowsAffected() == 0 {
		return apperror.ErrAccountNotFound
	}
	return nil
}

func (r *AccountRepository) ResetPassword(ctx context.Context, email string, hash string) error {

	const query = `
		UPDATE green_route.account
		SET password_hash = $1, 
		    password_reset_key_hash = null,
		    updated_at = (timezone('UTC', now())),
		    password_reset_at = (timezone('UTC', now()))
		WHERE email = $2 AND deleted_at IS NULL`

	tag, err := r.db.Exec(ctx, query, hash, email)
	if err != nil {
		return mapPgError(err)
	}
	if tag.RowsAffected() == 0 {
		return apperror.ErrAccountNotFound
	}
	return nil
}
