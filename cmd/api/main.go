package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	_ "github.com/fabiottavares/green-route-api/docs"
	"github.com/fabiottavares/green-route-api/internal/server"
)

// @title           Green Route API
// @version         1.0
// @description     API do Green Route.
// @host            localhost:9000
// @BasePath        /

func main() {
	srv, err := server.NewServer()
	if err != nil {
		log.Fatal(err)
	}

	go func() {
		if err := srv.Run(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatal(err)
		}
	}()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	<-ctx.Done()

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Println("shutdown:", err)
	}
}
