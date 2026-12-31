using TruckTrack.Core.Entities;

namespace TruckTrack.Core.Service;

public interface IEmailService
{
    // send the email
    Task SendAsync(string toEmail, string toName, string subject, string htmlBody);
    // send email it's started
    Task SendTripStartedAsync(Trip trip);
    // send email it's delivered
    Task SendTripDeliveredAsync(Trip trip);
    // send the forgot password link
    Task SendPasswordResetAsync(User user, string token);
}