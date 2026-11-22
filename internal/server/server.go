package server

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/fabiottavares/green-route-api/internal/doc"
	"github.com/fabiottavares/green-route-api/internal/middleware"
	"github.com/fabiottavares/green-route-api/internal/service"
	httpSwagger "github.com/swaggo/http-swagger/v2"

	_ "github.com/fabiottavares/green-route-api/docs"

	"github.com/fabiottavares/green-route-api/internal/auth"
	"github.com/fabiottavares/green-route-api/internal/database"
	"github.com/fabiottavares/green-route-api/internal/env"
	"github.com/fabiottavares/green-route-api/internal/handler"
	"github.com/fabiottavares/green-route-api/internal/repository"
)

type Server struct {
	http *http.Server
}

func registerSwagger(mux *http.ServeMux) {
	mux.Handle(
		"GET /swagger/",
		httpSwagger.Handler(
			httpSwagger.DefaultModelsExpandDepth(httpSwagger.ShowModel),
			httpSwagger.UIConfig(map[string]string{
				"defaultModelsExpandDepth": "1",
				"defaultModelExpandDepth":  "5",
			}),
			httpSwagger.AfterScript(doc.DarkTheme),
		),
	)
}

func NewServer() (*Server, error) {
	config, err := env.Load()
	if err != nil {
		return nil, err
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	db, err := database.Connect(ctx, config.DSN())
	if err != nil {
		return nil, err
	}

	if err := database.RunMigrations(); err != nil {
		db.Close()
		return nil, err
	}

	tokenManager := auth.NewTokenManager(config.Jwt.Secret, config.Jwt.Duration)
	routeScheduleRepository := repository.NewRouteScheduleRepository(db)
	routeRepository := repository.NewRouteRepository(db, routeScheduleRepository)
	accountRepository := repository.NewAccountRepository(db)
	mailService := service.NewMailService(config)
	accountService := service.NewAccountService(mailService, accountRepository, tokenManager)
	accountHandler := handler.NewAccountHandler(accountService)
	routeService := service.NewRouteService(routeRepository)
	routeHandler := handler.NewRouteHandler(routeService)

	mux := http.NewServeMux()

	registerSwagger(mux)
	mux.HandleFunc(buildPath(http.MethodPost, config.API_BASE_URL(), "/register"), accountHandler.Register)
	mux.HandleFunc(buildPath(http.MethodPost, config.API_BASE_URL(), "/login"), accountHandler.Login)
	mux.HandleFunc(buildPath(http.MethodPost, config.API_BASE_URL(), "/logout"), accountHandler.Logout)
	mux.HandleFunc(buildPath(http.MethodGet, config.API_BASE_URL(), "/account"), accountHandler.GetAccount)
	mux.HandleFunc(buildPath(http.MethodPost, config.API_BASE_URL(), "/request-reset-password"), accountHandler.RequestResetPassword)
	mux.HandleFunc(buildPath(http.MethodPost, config.API_BASE_URL(), "/reset-password"), accountHandler.ResetPassword)
	mux.HandleFunc(buildPath(http.MethodPost, config.API_BASE_URL(), "/route/create"), routeHandler.Create)
	mux.HandleFunc(buildPath(http.MethodGet, config.API_BASE_URL(), "/route/find-all"), routeHandler.FindAll)
	mux.HandleFunc(buildPath(http.MethodGet, config.API_BASE_URL(), "/route/nearest"), routeHandler.FindNearest)

	return &Server{
		http: &http.Server{
			Addr:    ":" + config.App.Port,
			Handler: middleware.ApplyMiddlewares(mux, tokenManager, config.App.Host),
		},
	}, nil
}

func (s *Server) Run() error {
	log.Printf("Server is running on %s", s.http.Addr)
	return s.http.ListenAndServe()
}

func (s *Server) Shutdown(ctx context.Context) error {
	err := s.http.Shutdown(ctx)
	return err
}

func buildPath(method string, baseUrl string, path string) string {
	return fmt.Sprintf("%s %s%s", method, baseUrl, path)
}
