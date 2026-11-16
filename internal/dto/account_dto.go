package dto

type LoginInput struct {
	Email    string `json:"email" example:"account@email.com"`
	Password string `json:"password" example:"Password@123456"`
} // @name [Dto]-LoginRequest

type RegisterInput struct {
	Name     string `json:"name" example:"Account name"`
	Email    string `json:"email" example:"account@email.com"`
	Password string `json:"password" example:"Password@123456"`
} // @name [Dto]-RegisterRequest

type RequestResetPasswordInput struct {
	Email string `json:"email" example:"account@email.com"`
} // @name [Dto]-RequestResetPasswordRequest

type ResetPasswordInput struct {
	Email            string `json:"email" example:"account@email.com"`
	ResetPasswordKey string `json:"resetPasswordKey" example:"a8f3c91d7e2b4a6f9c0d1e5b7a3f8c2d"`
	NewPassword      string `json:"newPassword" example:"NewPassword@123456"`
} // @name [Dto]-ResetPasswordRequest
