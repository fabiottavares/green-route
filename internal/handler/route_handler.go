package handler

import (
	"errors"
	"net/http"
	"strconv"

	apperror "github.com/fabiottavares/green-route-api/internal/app-error"
	apphttp "github.com/fabiottavares/green-route-api/internal/app-http"
	"github.com/fabiottavares/green-route-api/internal/dto"
	"github.com/fabiottavares/green-route-api/internal/middleware"
	"github.com/fabiottavares/green-route-api/internal/service"
)

type RouteHandler struct {
	routeService *service.RouteService
}

func NewRouteHandler(routeService *service.RouteService) *RouteHandler {
	return &RouteHandler{
		routeService: routeService,
	}
}

// Create godoc
// @Summary      Cadastra uma nova rota
// @Description  Cria uma rota com nome, geometria (lista de coordenadas, mínimo 2 pontos) e horários opcionais por dia da semana.
// @Tags         Route
// @Accept       json
// @Produce      json
// @Param        body body dto.CreateRouteInput true "Dados da rota"
// @Success      201 {object} domain.Route
// @Failure      400 {object} dto.ErrorResponse "Corpo ou dados inválidos"
// @Failure      500 {object} dto.ErrorResponse "Erro interno"
// @Router       /route/create [post]
func (h *RouteHandler) Create(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodPost) {
		return
	}

	input, errDecodeBody := apphttp.ErrorInDecodeBody[dto.CreateRouteInput](writer, request, true)
	if errDecodeBody {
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

	newRoute, err := h.routeService.Create(request.Context(), input, accountID)
	if err != nil {
		if errors.Is(err, service.ErrInvalidRoute) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusBadRequest,
				Error:  err.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		apphttp.RespondInternalServerError(writer)
		return
	}

	apphttp.RespondJSON(writer, http.StatusCreated, map[string]any{
		"route": newRoute,
	})
}

// FindAll godoc
// @Summary      Lista as rotas
// @Description  Retorna todas as rotas ativas, com geometria e horários.
// @Tags         Route
// @Produce      json
// @Success      200 {array} domain.Route
// @Failure      500 {object} dto.ErrorResponse "Erro interno"
// @Router       /route/find-all [get]
func (h *RouteHandler) FindAll(writer http.ResponseWriter, request *http.Request) {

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

	routes, err := h.routeService.FindAll(request.Context(), accountID)
	if err != nil {
		apphttp.RespondInternalServerError(writer)
		return
	}

	apphttp.RespondJSON(writer, http.StatusOK, map[string]any{
		"routes": routes,
	})
}

// FindNearest godoc
// @Summary      Localiza a rota mais próxima
// @Description  Recebe uma coordenada e retorna a rota mais próxima e o ponto da rota mais perto da coordenada. Endpoint público.
// @Tags         Route
// @Produce      json
// @Param        latitude  query number true "Latitude"  default(-21.2453) example(-21.2453)
// @Param        longitude query number true "Longitude" default(-44.9999) example(-44.9999)
// @Success      200 {object} domain.NearestRoute
// @Failure      400 {object} dto.ErrorResponse "Coordenada inválida"
// @Failure      404 {object} dto.ErrorResponse "Nenhuma rota encontrada"
// @Failure      500 {object} dto.ErrorResponse "Erro interno"
// @Router       /route/nearest [get]
func (h *RouteHandler) FindNearest(writer http.ResponseWriter, request *http.Request) {

	if apphttp.MethodIsNotAllowed(writer, request, http.MethodGet) {
		return
	}

	query := request.URL.Query()
	latitude, errLat := strconv.ParseFloat(query.Get("latitude"), 64)
	longitude, errLon := strconv.ParseFloat(query.Get("longitude"), 64)
	if errLat != nil || errLon != nil {
		errorResponse := &dto.ErrorResponse{
			Status: http.StatusBadRequest,
			Error:  "latitude and longitude are required and must be numbers",
		}

		apphttp.RespondError(writer, errorResponse)
		return
	}

	nearest, err := h.routeService.FindNearest(request.Context(), dto.NearestRouteInput{
		Latitude:  latitude,
		Longitude: longitude,
	})
	if err != nil {
		if errors.Is(err, service.ErrInvalidRoute) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusBadRequest,
				Error:  err.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		if errors.Is(err, apperror.ErrRouteNotFound) {
			errorResponse := &dto.ErrorResponse{
				Status: http.StatusNotFound,
				Error:  apperror.ErrRouteNotFound.Error(),
			}

			apphttp.RespondError(writer, errorResponse)
			return
		}
		apphttp.RespondInternalServerError(writer)
		return
	}

	apphttp.RespondJSON(writer, http.StatusOK, map[string]any{
		"nearest": nearest,
	})
}
