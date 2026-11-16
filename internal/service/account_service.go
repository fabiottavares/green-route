package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"uuid"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	"github.com/fabiottavares/green-route-api/internal/auth"
	"github.com/fabiottavares/green-route-api/internal/domain"
	"github.com/fabiottavares/green-route-api/internal/dto"
	"github.com/fabiottavares/green-route-api/internal/repository"
)

type AccountService struct {
	mailService       *MailService
	accountRepository *repository.AccountRepository
	tokenManager      *auth.TokenManager
}

var CleanedToken = ""

func NewAccountService(
	mailService *MailService,
	accountRepository *repository.AccountRepository,
	tokenManager *auth.TokenManager,
) *AccountService {
	return &AccountService{
		mailService:       mailService,
		accountRepository: accountRepository,
		tokenManager:      tokenManager,
	}
}

func (h *AccountService) Login(ctx context.Context, input dto.LoginInput) (string, error) {

	input.Email = strings.ToLower(strings.TrimSpace(input.Email))

	if input.Email == "" || input.Password == "" {
		return CleanedToken, apperror.ErrInvalidEmailOrPassword
	}

	account, err := h.accountRepository.FindByEmail(ctx, input.Email)
	if err != nil || account == nil {
		return CleanedToken, apperror.ErrEmailOrPasswordIsInvalid
	}

	if err := auth.CheckPassword(input.Password, account.PasswordHash); err != nil {
		if errors.Is(err, apperror.ErrInvalidCredentials) {
			return CleanedToken, apperror.ErrEmailOrPasswordIsInvalid
		}
		return CleanedToken, apperror.ErrInternalServerError
	}

	token, err := h.tokenManager.GenerateToken(account.ID)
	if err != nil {
		return CleanedToken, apperror.ErrInternalServerError
	}

	return token, err
}

func (h *AccountService) Register(ctx context.Context, input dto.RegisterInput) (*domain.Account, error) {

	input.Name = strings.TrimSpace(input.Name)
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))

	if input.Name == "" || input.Email == "" || len(input.Password) < 8 {
		return nil, apperror.ErrNameOrEmailOrPasswordIsInvalid
	}

	passwordHash, err := auth.HashPassword(input.Password)
	if err != nil {
		return nil, apperror.ErrInternalServerError
	}

	newAccount := &domain.Account{
		Name:         input.Name,
		Email:        input.Email,
		PasswordHash: passwordHash,
	}

	if err := h.accountRepository.Create(ctx, newAccount); err != nil {
		if errors.Is(err, apperror.ErrEmailAlreadyExists) {
			return nil, apperror.ErrEmailAlreadyExists
		}
		return nil, apperror.ErrInternalServerError
	}

	return newAccount, nil
}

func (h *AccountService) FindById(ctx context.Context, accountID uuid.UUID) (*domain.Account, error) {

	existingUser, err := h.accountRepository.FindById(ctx, accountID)
	if err != nil || existingUser == nil {
		return nil, apperror.ErrAccountNotFound
	}

	return existingUser, nil
}

func (h *AccountService) RequestResetPassword(ctx context.Context, input dto.RequestResetPasswordInput) error {

	if input.Email == "" {
		return apperror.ErrEmailIsInvalid
	}

	account, err := h.accountRepository.FindByEmail(ctx, input.Email)
	if err != nil || account == nil {
		return apperror.ErrEmailIsInvalid
	}

	resetPassworKey, err := auth.GenerateResetPasswordKey()
	if err != nil {
		return apperror.ErrInternalServerError
	}
	resetPassworKeyHash := auth.HashResetPasswordKey(resetPassworKey, account.Email)

	err = h.accountRepository.SetHashResetPasswordKeyByAccountEmail(ctx, account.Email, resetPassworKeyHash)
	if err != nil {
		return apperror.ErrInternalServerError
	}

	emailContent := fmt.Sprintf(
		"<div><a>%s<a><div>",
		resetPassworKey,
	)

	err = h.mailService.Send(ctx, account.Email, emailContent, "Reset Password")
	if err != nil {
		return apperror.ErrInternalServerError
	}

	return nil
}

func (h *AccountService) ResetPassword(ctx context.Context, input dto.ResetPasswordInput) error {

	if input.Email == "" {
		return apperror.ErrEmailIsInvalid
	}

	if len(input.NewPassword) < 8 {
		return apperror.ErrEmailOrPasswordIsInvalid
	}

	account, err := h.accountRepository.FindByEmail(ctx, input.Email)
	if err != nil || account == nil {
		return apperror.ErrEmailIsInvalid
	}

	inputResetPassworKey := auth.HashResetPasswordKey(
		input.ResetPasswordKey,
		account.Email,
	)

	if account.PasswordResetKeyHash == nil || *account.PasswordResetKeyHash == "" {
		return apperror.ErrInternalServerError
	}

	if inputResetPassworKey != *account.PasswordResetKeyHash {
		return apperror.ErrInternalServerError
	}

	newPasswordHash, err := auth.HashPassword(input.NewPassword)
	if err != nil {
		return apperror.ErrInternalServerError
	}

	return h.accountRepository.ResetPassword(ctx, account.Email, newPasswordHash)
}
