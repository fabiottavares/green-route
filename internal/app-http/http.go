package app_http

import (
	"encoding/json"
	"net/http"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	"github.com/fabiottavares/green-route-api/internal/dto"
	validation "github.com/fabiottavares/green-route-api/internal/validate"
)

func RespondJSON(writer http.ResponseWriter, status int, data any) {
	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(status)
	err := json.NewEncoder(writer).Encode(data)
	if err != nil {
		return
	}
}

func RespondError(writer http.ResponseWriter, errorResponse *dto.ErrorResponse) {
	RespondJSON(writer, errorResponse.Status, errorResponse)
}

func RespondInternalServerError(writer http.ResponseWriter) {
	errorResponse := &dto.ErrorResponse{
		Status: http.StatusInternalServerError,
		Error:  apperror.ErrInternalServerError.Error(),
	}

	RespondError(writer, errorResponse)
}

func MethodIsNotAllowed(writer http.ResponseWriter, request *http.Request, method string) bool {
	if request.Method != method {
		errorResponse := &dto.ErrorResponse{
			Status: http.StatusMethodNotAllowed,
			Error:  apperror.ErrMethodNotAllowed.Error(),
		}
		RespondError(writer, errorResponse)
		return true
	}
	return false
}

func ErrorInDecodeBody[T any](writer http.ResponseWriter, request *http.Request, validate bool) (T, bool) {
	var input T
	if err := json.NewDecoder(request.Body).Decode(&input); err != nil {
		errorResponse := &dto.ErrorResponse{
			Status: http.StatusBadRequest,
			Error:  apperror.ErrInvalidData.Error(),
		}

		RespondError(writer, errorResponse)
		return input, true
	}

	if validate {
		if err := validation.ValidateRequired(input); err != nil {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusBadRequest,
				Error:  err.Error(),
			}

			RespondError(writer, errorResponse)
			return input, true
		}
	}
	return input, false
}
