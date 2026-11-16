package middleware

import (
	"net/http"
	"slices"

	"github.com/fabiottavares/green-route-api/internal/auth"
)

type Middleware func(http.Handler) http.Handler

func chain(h http.Handler, m ...Middleware) http.Handler {
	for _, v := range slices.Backward(m) {
		h = v(h)
	}
	return h
}

func ApplyMiddlewares(next http.Handler, tm *auth.TokenManager, allowedOrigin string) http.Handler {
	return chain(next,
		LoggingMiddleware,
		CorsMiddleware(allowedOrigin),
		AuthMiddleware(tm),
	)
}
