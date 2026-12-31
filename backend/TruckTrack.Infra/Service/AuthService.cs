using TruckTrack.Core.DTOs;
using TruckTrack.Core.Entities;
using TruckTrack.Core.Exceptions;
using TruckTrack.Core.Repository;
using TruckTrack.Core.Security;
using TruckTrack.Core.Service;
using FluentValidation;
using System.Security.Cryptography;
using System.Text;

namespace TruckTrack.Infra.Service
{
    // injecting the three steps, users repo, hasher and the tokens
    public class AuthService(
        IUserRepository users,
        IPasswordHasher hasher,
        ITokenService tokens,
        IValidator<CreateAccountRequestDto> createAccountValidator,
        IValidator<ChangePasswordRequestDto> changePasswordValidator,
        IValidator<RegisterRequestDto> registerValidator,
        IValidator<ForgotPasswordRequestDto> forgotPasswordValidator,
        IValidator<ResetPasswordRequestDto> resetPasswordValidator,
        IEmailService emailService) : IAuthService
    {
        private const int ResetLinkMinutes = 15;

        public async Task<LoginResponseDto> LoginAsync(LoginRequestDto dto)
        {
            var email = dto.Email.Trim();
            var user = await users.GetByEmailAsync(email);

            if (user is null || !user.IsActive || !hasher.Verify(dto.Password, user.PasswordHash))
                throw new UnauthorizedException("Invalid email or password.");

            var (token, expiresAt) = tokens.CreateToken(user);

            return new LoginResponseDto(token, expiresAt, user.Role.Name, user.MustChangePassword);
        }

        public async Task<CreateAccountResponseDto> CreateAccountAsync(CreateAccountRequestDto dto)
        {
            await createAccountValidator.ValidateAndThrowAsync(dto);

            var fullName = dto.FullName.Trim();
            var email = dto.Email.Trim().ToLowerInvariant();
            var phoneNumber = dto.PhoneNumber.Trim();

            if (await users.GetByEmailAsync(email) is not null)
                throw new ConflictException("A user with this email already exists.");

            var roleName = dto.Role.Trim();
            var role = await users.GetRoleByNameAsync(roleName);
            if (role is null)
                throw new BusinessRuleException("Invalid role.");

            var user = new User
            {
                RoleId = role.Id,
                Role = role,
                FullName = fullName,
                Email = email,
                PhoneNumber = phoneNumber,
                PasswordHash = hasher.Hash(dto.TemporaryPassword),
                IsActive = true,
                MustChangePassword = true
            };

            await users.AddAsync(user);
            await users.SaveChangesAsync();

            return new CreateAccountResponseDto(
                user.Id,
                user.FullName,
                user.Email,
                user.PhoneNumber,
                role.Name,
                user.MustChangePassword);
        }

        public async Task ChangePasswordAsync(int userId, ChangePasswordRequestDto dto)
        {
            await changePasswordValidator.ValidateAndThrowAsync(dto);

            var user = await users.GetByIdAsync(userId)
                ?? throw new NotFoundException("User not found.");

            if (!hasher.Verify(dto.CurrentPassword, user.PasswordHash))
                throw new BusinessRuleException("The current password is incorrect.");

            user.PasswordHash = hasher.Hash(dto.NewPassword);
            user.MustChangePassword = false;
            await users.SaveChangesAsync();
        }
        // The register method:
        public async Task<RegisterResponseDto> RegisterAsync(RegisterRequestDto dto)
        {
            await registerValidator.ValidateAndThrowAsync(dto);

            var email = dto.Email.Trim().ToLowerInvariant();

            if (await users.GetByEmailAsync(email) is not null)
                throw new ConflictException("This email is already registered.");

            // self-registered users are always drivers so the role never comes from the client
            var role = await users.GetRoleByNameAsync(RoleNames.Driver)
                ?? throw new BusinessRuleException("Driver role is missing.");

            var user = new User
            {
                RoleId = role.Id,
                Role = role,
                FullName = dto.FullName.Trim(),
                Email = email,
                PhoneNumber = dto.PhoneNumber.Trim(),
                PasswordHash = hasher.Hash(dto.Password),
                IsActive = true,
                MustChangePassword = false // here means they chose their own password
            };

            await users.AddAsync(user);
            await users.SaveChangesAsync();

            return new RegisterResponseDto(user.Id, user.FullName, user.Email);
        }

        // Forgot password always finishes the same way so nobody can tell if an email is registered
        public async Task ForgotPasswordAsync(ForgotPasswordRequestDto dto)
        {
            await forgotPasswordValidator.ValidateAndThrowAsync(dto);

            var found = await users.GetByEmailAsync(dto.Email.Trim());
            if (found is null || !found.IsActive)
                return;

            // GetByEmailAsync is read-only so load the tracked user to save the token
            var user = await users.GetByIdAsync(found.Id);
            if (user is null)
                return;

            // the raw token goes in the email link => only its hash is stored
            var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)); // generate a random token first
            user.PasswordResetTokenHash = HashToken(token); // hash it
            user.PasswordResetTokenExpiresAt = DateTime.UtcNow.AddMinutes(ResetLinkMinutes);
            await users.SaveChangesAsync();

            await emailService.SendPasswordResetAsync(user, token);
        }

        public async Task ResetPasswordAsync(ResetPasswordRequestDto dto)
        {
            await resetPasswordValidator.ValidateAndThrowAsync(dto);

            var user = await users.GetByResetTokenHashAsync(HashToken(dto.Token.Trim()));
            if (user is null || user.PasswordResetTokenExpiresAt is null || user.PasswordResetTokenExpiresAt <= DateTime.UtcNow)
                throw new BusinessRuleException("This reset link is invalid or has expired.");

            user.PasswordHash = hasher.Hash(dto.NewPassword);
            user.MustChangePassword = false;
            // clearing the token makes the link work only once
            user.PasswordResetTokenHash = null;
            user.PasswordResetTokenExpiresAt = null;
            await users.SaveChangesAsync();
        }

        private static string HashToken(string token) =>
            Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
    }
}