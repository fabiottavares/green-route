package auth

import (
	"errors"
	"time"
	"uuid"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	"github.com/golang-jwt/jwt/v5"
)

// Claims customizadas — adicione os campos que precisar
type Claims struct {
	AccountID string `json:"account_id"`
	jwt.RegisteredClaims
}

// TokenManager encapsula a chave secreta e a duração do token
type TokenManager struct {
	secretKey []byte
	duration  time.Duration
}

func NewTokenManager(secret string, duration time.Duration) *TokenManager {
	return &TokenManager{
		secretKey: []byte(secret),
		duration:  duration,
	}
}

// GenerateToken cria um novo JWT assinado
func (tm *TokenManager) GenerateToken(accountID uuid.UUID) (string, error) {
	now := time.Now()

	claims := Claims{
		AccountID: accountID.String(),
		Subject:   accountID.String(),
		ExpiresAt: jwt.NewNumericDate(now.Add(tm.duration)),
		IssuedAt:  jwt.NewNumericDate(now),
		NotBefore: jwt.NewNumericDate(now),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(tm.secretKey)
}

// ValidateToken verifica a assinatura e retorna as claims se válido
func (tm *TokenManager) ValidateToken(tokenString string) (*Claims, error) {
	claims := &Claims{}

	token, err := jwt.ParseWithClaims(tokenString, claims, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, apperror.ErrInvalidToken
		}
		return tm.secretKey, nil
	})

	if err != nil {
		if errors.Is(err, jwt.ErrTokenExpired) {
			return nil, apperror.ErrExpiredToken
		}
		return nil, apperror.ErrInvalidToken
	}

	if !token.Valid {
		return nil, apperror.ErrInvalidToken
	}

	return claims, nil
}
