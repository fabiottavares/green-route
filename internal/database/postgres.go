package database

import (
	"context"
	"embed"
	"errors"
	"fmt"
	"net/url"
	"os"
	"time"

	"github.com/fabiottavares/green-route-api/internal/env"
	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/pgx/v5"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	"github.com/golang-migrate/migrate/v4/source/iofs"
	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed migration/*.sql
var migrationsFS embed.FS

func buildURL(scheme string) string {

	dbUser := os.Getenv(env.EnvKey.DB_USER)
	dbPassword := os.Getenv(env.EnvKey.DB_PASSWORD)
	dbHost := os.Getenv(env.EnvKey.DB_HOST)
	dbPort := os.Getenv(env.EnvKey.DB_PORT)
	dbName := os.Getenv(env.EnvKey.DB_NAME)

	u := url.URL{
		Scheme: scheme,
		User:   url.UserPassword(dbUser, dbPassword),
		Host:   fmt.Sprintf("%s:%s", dbHost, dbPort),
		Path:   dbName,
	}
	fmt.Println(u.String())
	return u.String()
}

func Connect(ctx context.Context, dsn string) (*pgxpool.Pool, error) {
	fmt.Println(dsn)
	cfg, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		return nil, fmt.Errorf("dsn inválido: %w", err)
	}

	cfg.MaxConns = 25
	cfg.MinConns = 2
	cfg.MaxConnLifetime = 5 * time.Minute
	cfg.MaxConnIdleTime = 1 * time.Minute
	cfg.HealthCheckPeriod = 30 * time.Second

	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, fmt.Errorf("erro ao criar pool: %w", err)
	}

	pingCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("erro ao conectar ao banco: %w", err)
	}

	return pool, nil
}

func RunMigrations() error {
	src, err := iofs.New(migrationsFS, "migration")
	if err != nil {
		return err
	}

	m, err := migrate.NewWithSourceInstance("iofs", src, buildURL("pgx5"))
	if err != nil {
		return err
	}
	defer func(m *migrate.Migrate) {
		err, _ := m.Close()
		if err != nil {
			panic(err)
		}
	}(m)

	if err := m.Up(); err != nil && !errors.Is(err, migrate.ErrNoChange) {
		return err
	}
	return nil
}
