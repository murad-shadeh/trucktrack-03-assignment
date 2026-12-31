using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
using System.Net;
using TruckTrack.Core.Entities;
using TruckTrack.Core.Service;

namespace TruckTrack.Infra.Email;

public class EmailService(IOptions<EmailSettings> options, ILogger<EmailService> logger) : IEmailService
{
    private readonly EmailSettings _settings = options.Value; // read the settings file

    public async Task SendAsync(string toEmail, string toName, string subject, string htmlBody)
    {
        var message = new MimeMessage();// this is the email itself (sender, recipient, subject and an HTML body)
        message.From.Add(new MailboxAddress(_settings.FromName, _settings.FromAddress));
        message.To.Add(new MailboxAddress(toName, toEmail));
        message.Subject = subject;
        message.Body = new BodyBuilder { HtmlBody = htmlBody }.ToMessageBody();

        using var client = new SmtpClient();
        client.Timeout = 10_000; // MailKit waits 2 minutes by default if the server is down
        await client.ConnectAsync(_settings.Host, _settings.Port, SecureSocketOptions.Auto);
        // Log in only when credentials are configured here.. smtp4dev needs none but real SMTP services do if we scale up later.
        if (!string.IsNullOrEmpty(_settings.Username))
            await client.AuthenticateAsync(_settings.Username, _settings.Password ?? string.Empty);

        await client.SendAsync(message);
        await client.DisconnectAsync(true);
    }
    public async Task SendTripStartedAsync(Trip trip)
    {
        var trackingLink = $"{_settings.FrontendBaseUrl.TrimEnd('/')}/track/{trip.TrackingToken}";

        var body = $"""
        <p>Hello {WebUtility.HtmlEncode(trip.CustomerName)},</p>
        <p>Your delivery <strong>{WebUtility.HtmlEncode(trip.Reference)}</strong> is on its way.</p>
        <p>Expected arrival: {trip.ExpectedArrival:yyyy-MM-dd HH:mm} UTC</p>
        <p><a href="{trackingLink}">Track your delivery</a></p>
        """;

        await TrySendAsync(trip, $"Your delivery {trip.Reference} is on its way", body);
    }
    public async Task SendTripDeliveredAsync(Trip trip)
    {
        var body = $"""
        <p>Hello {WebUtility.HtmlEncode(trip.CustomerName)},</p>
        <p>Your delivery <strong>{WebUtility.HtmlEncode(trip.Reference)}</strong> has been delivered.</p>
        <p>Delivered at: {trip.DeliveredAt:yyyy-MM-dd HH:mm} UTC</p>
        """;

        await TrySendAsync(trip, $"Your delivery {trip.Reference} has been delivered", body);
    }

    public async Task SendPasswordResetAsync(User user, string token)
    {
        var resetLink = $"{_settings.FrontendBaseUrl.TrimEnd('/')}/reset-password?token={token}";

        var body = $"""
        <p>Hello {WebUtility.HtmlEncode(user.FullName)},</p>
        <p>We received a request to reset your TruckTrack password.</p>
        <p><a href="{resetLink}">Set a new password</a></p>
        <p>This link works once and expires in 15 minutes. If you did not ask for it, you can ignore this email.</p>
        """;

        try
        {
            await SendAsync(user.Email, user.FullName, "Reset your TruckTrack password", body);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send the password reset email to user {UserId}.", user.Id);
        }
    }

    // if something went wrong with the email which is already saved: log it and move on..
    private async Task TrySendAsync(Trip trip, string subject, string body)
    {
        try
        {
            await SendAsync(trip.CustomerEmail, trip.CustomerName, subject, body);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send email for trip {Reference}.", trip.Reference);
        }
    }
}