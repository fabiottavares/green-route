package handler

import (
	"context"
	"errors"
	"net/http"
	"time"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	apphttp "github.com/fabiottavares/green-route-api/internal/app-http"
	"github.com/fabiottavares/green-route-api/internal/dto"
	"github.com/fabiottavares/green-route-api/internal/middleware"
	"github.com/fabiottavares/green-route-api/internal/service"
)

type AccountHandler struct {
	context        *context.Context
	accountService *service.AccountService
}

func NewAccountHandler(accountService *service.AccountService) *AccountHandler {
	return &AccountHandler{
		accountService: accountService,
	}
}

// Login godoc
// @Summary      Autentica uma conta
// @Description  Valida email e senha e define o cookie HttpOnly access_token com o token JWT. Não retorna corpo na resposta.
// @Tags         Auth
// @Accept       json
// @Param        body body dto.LoginInput true "Credenciais de acesso"
// @Success      204 "Autenticado; cookie access_token definido no header Set-Cookie"
// @Failure      400 {object} dto.ErrorResponse "Corpo inválido"
// @Failure      401 {object} dto.ErrorResponse "Credenciais inválidas"
// @Failure      500 {object} dto.ErrorResponse "Erro interno"
// @Router       /login [post]
func (h *AccountHandler) Login(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodPost) {
		return
	}

	input, errDecodeBody := apphttp.ErrorInDecodeBody[dto.LoginInput](writer, request, true)
	if errDecodeBody {
		return
	}

	token, err := h.accountService.Login(request.Context(), input)
	if err != nil {
		if errors.Is(err, apperror.ErrEmailOrPasswordIsInvalid) ||
			errors.Is(err, apperror.ErrInvalidEmailOrPassword) {

			errorResponse := &dto.ErrorResponse{
				Status: http.StatusUnauthorized,
				Error:  err.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return

		}

		errorResponse := &dto.ErrorResponse{
			Status: http.StatusInternalServerError,
			Error:  apperror.ErrInternalServerError.Error(),
		}

		apphttp.RespondError(writer, errorResponse)
		return
	}

	http.SetCookie(writer, &http.Cookie{
		Name:     "access_token",
		Value:    token,
		Path:     "/",
		MaxAge:   int((24 * time.Hour).Seconds()),
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	})

	writer.WriteHeader(http.StatusNoContent)
}

// Logout godoc
// @Summary      Encerra a sessão
// @Description  Invalida o cookie HttpOnly access_token, expirando-o imediatamente. Não retorna corpo na resposta.
// @Tags         Auth
// @Success      204 "Sessão encerrada; cookie access_token removido via Set-Cookie"
// @Failure      500 {object} dto.ErrorResponse
// @Router       /logout [post]
func (h *AccountHandler) Logout(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodPost) {
		return
	}

	http.SetCookie(writer, &http.Cookie{
		Name:     "access_token",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		Expires:  time.Unix(0, 0),
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	})

	writer.WriteHeader(http.StatusNoContent)
}

// Register godoc
// @Summary      Cadastra uma nova conta
// @Description  Cria uma conta com nome, email e senha.
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        body body dto.RegisterInput true "Dados do cadastro"
// @Success      201 {object} domain.Account
// @Failure      400 {object} dto.ErrorResponse
// @Failure      409 {object} dto.ErrorResponse
// @Failure      500 {object} dto.ErrorResponse
// @Router       /register [post]
func (h *AccountHandler) Register(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodPost) {
		return
	}

	input, errDecodeBody := apphttp.ErrorInDecodeBody[dto.RegisterInput](writer, request, true)
	if errDecodeBody {
		return
	}

	newAccount, err := h.accountService.Register(request.Context(), input)
	if err != nil {
		if errors.Is(err, apperror.ErrEmailAlreadyExists) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusConflict,
				Error:  apperror.ErrEmailAlreadyExists.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		apphttp.RespondInternalServerError(writer)
		return
	}

	apphttp.RespondJSON(writer, http.StatusCreated, map[string]any{
		"account": newAccount,
	})
}

// GetAccount godoc
// @Summary      Retorna a conta autenticada
// @Description  Identifica a conta pelo JWT no cookie access_token e retorna seus dados.
// @Tags         Account
// @Produce      json
// @Success      200 {object} domain.Account
// @Failure      401 {object} dto.ErrorResponse "Não autenticado"
// @Failure      404 {object} dto.ErrorResponse "Conta não encontrada"
// @Failure      500 {object} dto.ErrorResponse "Erro interno"
// @Router       /account [get]
func (h *AccountHandler) GetAccount(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodGet) {
		return
	}

	accountID, ok := middleware.AccountIDFromContext(request.Context())
	if !ok {
		errorResponse := &dto.ErrorResponse{
			Status: http.StatusUnauthorized,
			Error:  apperror.ErrNotAuthenticated.Error(),
		}

		apphttp.RespondError(writer, errorResponse)
		return
	}

	account, err := h.accountService.FindById(request.Context(), accountID)
	if err != nil {
		if errors.Is(err, apperror.ErrAccountNotFound) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusNotFound,
				Error:  apperror.ErrAccountNotFound.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		apphttp.RespondInternalServerError(writer)
		return
	}

	apphttp.RespondJSON(writer, http.StatusOK, map[string]any{
		"account": account,
	})
}

// Register godoc
// @Summary      Solicita redefinição de senha
// @Description  Envia email com link para redefinição de senha
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        body body dto.RequestResetPasswordInput true "Email da conta"
// @Success      204 "Solicitação feito com sucesso"
// @Failure      400 {object} dto.ErrorResponse
// @Failure      500 {object} dto.ErrorResponse
// @Router       /request-reset-password [post]
func (h *AccountHandler) RequestResetPassword(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodPost) {
		return
	}

	input, errDecodeBody := apphttp.ErrorInDecodeBody[dto.RequestResetPasswordInput](writer, request, true)
	if errDecodeBody {
		return
	}

	err := h.accountService.RequestResetPassword(request.Context(), input)

	if err != nil {
		if errors.Is(err, apperror.ErrAccountNotFound) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusNotFound,
				Error:  apperror.ErrAccountNotFound.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		apphttp.RespondInternalServerError(writer)
		return
	}

	writer.WriteHeader(http.StatusNoContent)
}

// Register godoc
// @Summary      Redefinir senha
// @Description  Redefine a senha da conta
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        body body dto.ResetPasswordInput true "Email, chave de redefinicao e nova senha"
// @Success      200 {object} dto.ErrorResponse
// @Failure      400 {object} dto.ErrorResponse
// @Failure      500 {object} dto.ErrorResponse
// @Router       /reset-password [post]
func (h *AccountHandler) ResetPassword(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodPost) {
		return
	}

	input, errDecodeBody := apphttp.ErrorInDecodeBody[dto.ResetPasswordInput](writer, request, true)
	if errDecodeBody {
		return
	}

	err := h.accountService.ResetPassword(request.Context(), input)
	if err != nil {
		if errors.Is(err, apperror.ErrAccountNotFound) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusNotFound,
				Error:  apperror.ErrAccountNotFound.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		apphttp.RespondInternalServerError(writer)
		return
	}

	writer.WriteHeader(http.StatusOK)

}
