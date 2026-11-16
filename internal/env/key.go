package env

var EnvKey = struct {
	APP_NAME         string
	APP_PORT         string
	APP_HOST         string
	APP_CONTEXT_PATH string
	APP_API_VERSION  string

	JWT_SECRET   string
	JWT_DURATION string

	DB_HOST     string
	DB_PORT     string
	DB_USER     string
	DB_PASSWORD string
	DB_NAME     string
	DB_SSLMODE  string

	MAIL_HOST     string
	MAIL_PORT     string
	MAIL_USER     string
	MAIL_PASSWORD string
	MAIL_FROM     string
}{
	APP_NAME:         "APP_NAME",
	APP_PORT:         "APP_PORT",
	APP_HOST:         "APP_HOST",
	APP_CONTEXT_PATH: "APP_CONTEXT_PATH",
	APP_API_VERSION:  "APP_API_VERSION",

	JWT_SECRET:   "JWT_SECRET",
	JWT_DURATION: "JWT_DURATION",

	DB_HOST:     "DB_HOST",
	DB_PORT:     "DB_PORT",
	DB_USER:     "DB_USER",
	DB_PASSWORD: "DB_PASSWORD",
	DB_NAME:     "DB_NAME",
	DB_SSLMODE:  "DB_SSLMODE",

	MAIL_HOST:     "MAIL_HOST",
	MAIL_PORT:     "MAIL_PORT",
	MAIL_USER:     "MAIL_USER",
	MAIL_PASSWORD: "MAIL_PASSWORD",
	MAIL_FROM:     "MAIL_FROM",
}
