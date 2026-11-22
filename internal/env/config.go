package env

import (
	"fmt"
	"os"
	"time"
)

type App struct {
	Name        string
	Port        string
	Host        string
	ContextPath string
	ApiVersion  string
}

type Jwt struct {
	Secret   string
	Duration time.Duration
}

type Db struct {
	Host     string
	Port     string
	User     string
	Password string
	Name     string
	SSLMode  string
}

type Mail struct {
	Host     string
	Port     string
	User     string
	Password string
	From     string
}

type Config struct {
	App  App
	Jwt  Jwt
	Db   Db
	Mail Mail
}

func Load() (*Config, error) {
	//err := LoadEnv()
	//if err != nil {
	//	return nil, err
	//}

	duration, err := time.ParseDuration(getEnv(EnvKey.JWT_DURATION, "2h"))
	if err != nil {
		return nil, fmt.Errorf("%s inválido: %w", EnvKey.JWT_DURATION, err)
	}

	cfg := &Config{
		App: App{
			Name:        getEnv(EnvKey.APP_NAME, "app"),
			Port:        getEnv(EnvKey.APP_PORT, "9000"),
			Host:        getEnv(EnvKey.APP_HOST, "http://localhost"),
			ContextPath: getEnv(EnvKey.APP_CONTEXT_PATH, "/api"),
			ApiVersion:  getEnv(EnvKey.APP_API_VERSION, "v1"),
		},
		Jwt: Jwt{
			Secret:   getEnv(EnvKey.JWT_SECRET, "123456"),
			Duration: duration,
		},
		Db: Db{
			Host:     getEnv(EnvKey.DB_HOST, "localhost"),
			Port:     getEnv(EnvKey.DB_PORT, "5432"),
			User:     getEnv(EnvKey.DB_USER, "postgres"),
			Password: getEnv(EnvKey.DB_PASSWORD, "-"),
			Name:     getEnv(EnvKey.DB_NAME, "postgres"),
			SSLMode:  getEnv(EnvKey.DB_SSLMODE, "disable"),
		},
		Mail: Mail{
			Host:     getEnv(EnvKey.MAIL_HOST, "-"),
			Port:     getEnv(EnvKey.MAIL_PORT, "-"),
			User:     getEnv(EnvKey.MAIL_USER, "-"),
			Password: getEnv(EnvKey.MAIL_PASSWORD, "-"),
			From:     getEnv(EnvKey.MAIL_FROM, "-"),
		},
	}

	if cfg.Jwt.Secret == "" {
		return nil, fmt.Errorf("JWT_SECRET não definido")
	}

	return cfg, nil
}

func (c *Config) DSN() string {
	return fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		c.Db.Host, c.Db.Port, c.Db.User, c.Db.Password, c.Db.Name, c.Db.SSLMode,
	)
}

func (c *Config) API_URL() string {
	return fmt.Sprintf(
		"%s:%s%s/%s/%s",
		c.App.Host, c.App.Port, c.App.ContextPath, c.App.ApiVersion, c.App.Name,
	)
}

func (c *Config) API_BASE_URL() string {
	return ""
	//return fmt.Sprintf(
	//	"%s/%s",
	//	c.App.ContextPath, c.App.ApiVersion,
	//)
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
