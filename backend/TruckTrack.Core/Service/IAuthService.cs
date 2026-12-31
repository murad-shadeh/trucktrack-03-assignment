using TruckTrack.Core.DTOs;

namespace TruckTrack.Core.Service
{
    public interface IAuthService
    {
        Task<LoginResponseDto> LoginAsync(LoginRequestDto dto);
        Task<CreateAccountResponseDto> CreateAccountAsync(CreateAccountRequestDto dto);
        Task ChangePasswordAsync(int userId, ChangePasswordRequestDto dto);
        // the register
        Task<RegisterResponseDto> RegisterAsync(RegisterRequestDto dto);
        Task ForgotPasswordAsync(ForgotPasswordRequestDto dto);
        Task ResetPasswordAsync(ResetPasswordRequestDto dto);
    }
}