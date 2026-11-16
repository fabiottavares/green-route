package repository

import (
	"context"
	"errors"
	"fmt"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// Códigos SQLSTATE do Postgres
// https://www.postgresql.org/docs/current/errcodes-appendix.html
const (
	pgUniqueViolation      = "23505"
	pgForeignKeyViolation  = "23503"
	pgNotNullViolation     = "23502"
	pgCheckViolation       = "23514"
	pgStringTooLong        = "22001"
	pgInvalidTextRepr      = "22P02"
	pgNumericOutOfRange    = "22003"
	pgSerializationFailure = "40001"
	pgDeadlockDetected     = "40P01"
	pgQueryCanceled        = "57014"
)

// Constraints conhecidas -> erro específico da aplicação.
var uniqueConstraintErrors = map[string]error{
	"account_email_key": apperror.ErrEmailAlreadyExists,
}

func mapPgError(err error) error {
	if err == nil {
		return nil
	}

	// Erros que não vêm do Postgres em si
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		return apperror.ErrNotFound
	case errors.Is(err, context.DeadlineExceeded):
		return apperror.ErrTimeout
	case errors.Is(err, context.Canceled):
		return err
	}

	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) {
		return fmt.Errorf("erro de banco de dados: %w", err)
	}

	switch pgErr.Code {
	case pgUniqueViolation:
		if mapped, ok := uniqueConstraintErrors[pgErr.ConstraintName]; ok {
			return mapped
		}
		return apperror.ErrAlreadyExists

	case pgForeignKeyViolation:
		// Insert/update com FK inexistente ou delete de registro ainda referenciado.
		// Se precisar diferenciar, olhe pgErr.Detail ou o ConstraintName.
		return apperror.ErrReferenceNotFound

	case pgNotNullViolation:
		return fmt.Errorf("%w: %s", apperror.ErrRequiredField, pgErr.ColumnName)

	case pgCheckViolation, pgStringTooLong, pgInvalidTextRepr, pgNumericOutOfRange:
		return apperror.ErrInvalidData

	case pgSerializationFailure, pgDeadlockDetected:
		return apperror.ErrConflict

	case pgQueryCanceled:
		return apperror.ErrTimeout
	}

	// Fallback por classe (2 primeiros caracteres do SQLSTATE)
	switch pgErr.Code[:2] {
	case "08", "53", "57": // conexão, recursos insuficientes, intervenção do operador
		return apperror.ErrUnavailable
	case "22": // data exception
		return apperror.ErrInvalidData
	case "23": // integrity constraint violation
		return apperror.ErrInvalidData
	}

	return fmt.Errorf("erro de banco de dados [%s]: %w", pgErr.Code, err)
}
