package middleware

import (
	"context"
	"net/http"
	"strings"
	"uuid"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	apphttp "github.com/fabiottavares/green-route-api/internal/app-http"
	"github.com/fabiottavares/green-route-api/internal/auth"
	"github.com/fabiottavares/green-route-api/internal/dto"
)

type ctxKey string

const accountIDKey ctxKey = "account_id"

// Chave no formato "MÉTODO /caminho"
var publicRoutes = map[string]struct{}{
	"POST /login":                  {},
	"POST /logout":                 {},
	"POST /register":               {},
	"POST /request-reset-password": {},
	"POST /reset-password":         {},
	"GET /route/nearest":           {},
}

// Prefixos públicos (ex.: documentação do Swagger)
var publicPrefixes = []string{
	"/swagger/",
}

func isPublic(r *http.Request) bool {
	if _, ok := publicRoutes[r.Method+" "+r.URL.Path]; ok {
		return true
	}
	for _, p := range publicPrefixes {
		if strings.HasPrefix(r.URL.Path, p) {
			return true
		}
	}
	return false
}

func AuthMiddleware(tm *auth.TokenManager) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if isPublic(r) {
				next.ServeHTTP(w, r)
				return
			}

			cookie, err := r.Cookie("access_token")
			if err != nil {
				errorResponse := &dto.ErrorResponse{
					Status: http.StatusUnauthorized,
					Error:  apperror.ErrNotAuthenticated.Error(),
				}

				apphttp.RespondError(w, errorResponse)
				return
			}

			claims, err := tm.ValidateToken(cookie.Value)
			if err != nil {
				errorResponse := &dto.ErrorResponse{
					Status: http.StatusUnauthorized,
					Error:  err.Error(),
				}

				apphttp.RespondError(w, errorResponse)
				return
			}

			accountID, err := uuid.Parse(claims.AccountID)
			if err != nil {
				errorResponse := &dto.ErrorResponse{
					Status: http.StatusUnauthorized,
					Error:  apperror.ErrInvalidToken.Error(),
				}

				apphttp.RespondError(w, errorResponse)
				return
			}

			ctx := context.WithValue(r.Context(), accountIDKey, accountID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func AccountIDFromContext(ctx context.Context) (uuid.UUID, bool) {
	id, ok := ctx.Value(accountIDKey).(uuid.UUID)
	return id, ok
}
