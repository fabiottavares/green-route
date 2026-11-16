package service

import (
	"context"
	"fmt"
	"net/smtp"

	"github.com/fabiottavares/green-route-api/internal/env"
)

type MailService struct {
	config *env.Config
}

func NewMailService(config *env.Config) *MailService {
	return &MailService{
		config: config,
	}
}

func (mailService MailService) Send(ctx context.Context, email string, body string, subject string) error {

	auth := smtp.PlainAuth(
		"",
		mailService.config.Mail.User,
		mailService.config.Mail.Password,
		mailService.config.Mail.Host,
	)

	msg := []byte(
		"From: " + mailService.config.Mail.From + "\r\n" +
			"To: " + email + "\r\n" +
			"Subject: " + subject + "\r\n" +
			"MIME-Version: 1.0\r\n" +
			"Content-Type: text/html; charset=UTF-8\r\n" +
			"\r\n" +
			body + "\r\n",
	)

	addr := fmt.Sprintf(
		"%s:%s",
		mailService.config.Mail.Host,
		mailService.config.Mail.Port,
	)
	return smtp.SendMail(addr, auth, mailService.config.Mail.From, []string{email}, msg)
}
