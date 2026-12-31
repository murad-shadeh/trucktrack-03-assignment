using FluentValidation;
using TruckTrack.Core.DTOs;

namespace TruckTrack.Core.Validators;

public class CreateAccountRequestDtoValidator : AbstractValidator<CreateAccountRequestDto>
{
    public CreateAccountRequestDtoValidator()
    {
        RuleFor(dto => dto.FullName)
            .NotEmpty().WithMessage("Full name is required.")
            .MaximumLength(150).WithMessage("Full name cannot exceed 150 characters.");

        RuleFor(dto => dto.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("Email is not valid.")
            .MaximumLength(256).WithMessage("Email cannot exceed 256 characters.");

        RuleFor(dto => dto.PhoneNumber)
            .NotEmpty().WithMessage("Phone number is required.")
            .MaximumLength(30).WithMessage("Phone number cannot exceed 30 characters.");

        RuleFor(dto => dto.Role)
            .NotEmpty().WithMessage("Role is required.");

        RuleFor(dto => dto.TemporaryPassword)
            .NotEmpty().WithMessage("Temporary password is required.")
            .MinimumLength(8).WithMessage("Temporary password must be at least 8 characters.");
    }
}

public class ChangePasswordRequestDtoValidator : AbstractValidator<ChangePasswordRequestDto>
{
    public ChangePasswordRequestDtoValidator()
    {
        RuleFor(dto => dto.CurrentPassword)
            .NotEmpty().WithMessage("Current password is required.");

        RuleFor(dto => dto.NewPassword)
            .NotEmpty().WithMessage("New password is required.")
            .MinimumLength(8).WithMessage("New password must be at least 8 characters.")
            .NotEqual(dto => dto.CurrentPassword)
            .WithMessage("The new password must be different from the current password.");
    }
}

public class RegisterRequestDtoValidator : AbstractValidator<RegisterRequestDto>
{
    public RegisterRequestDtoValidator()
    {
        RuleFor(dto => dto.FullName)
            .NotEmpty().WithMessage("Full name is required.")
            .MaximumLength(150).WithMessage("Full name cannot exceed 150 characters.");

        RuleFor(dto => dto.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("Email is not valid.")
            .MaximumLength(256).WithMessage("Email cannot exceed 256 characters.");

        RuleFor(dto => dto.PhoneNumber)
            .NotEmpty().WithMessage("Phone number is required.")
            .MaximumLength(30).WithMessage("Phone number cannot exceed 30 characters.");

        RuleFor(dto => dto.Password)
            .NotEmpty().WithMessage("Password is required.")
            .MinimumLength(8).WithMessage("Password must be at least 8 characters.");

        RuleFor(dto => dto.ConfirmPassword)
            .NotEmpty().WithMessage("Please confirm your password.")
            .Equal(dto => dto.Password).WithMessage("Passwords do not match.");
    }
}

public class ForgotPasswordRequestDtoValidator : AbstractValidator<ForgotPasswordRequestDto>
{
    public ForgotPasswordRequestDtoValidator()
    {
        RuleFor(dto => dto.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("Email is not valid.");
    }
}

public class ResetPasswordRequestDtoValidator : AbstractValidator<ResetPasswordRequestDto>
{
    public ResetPasswordRequestDtoValidator()
    {
        RuleFor(dto => dto.Token)
            .NotEmpty().WithMessage("The reset link is invalid.");

        RuleFor(dto => dto.NewPassword)
            .NotEmpty().WithMessage("Password is required.")
            .MinimumLength(8).WithMessage("Password must be at least 8 characters.");

        RuleFor(dto => dto.ConfirmPassword)
            .NotEmpty().WithMessage("Please confirm your password.")
            .Equal(dto => dto.NewPassword).WithMessage("Passwords do not match.");
    }
}