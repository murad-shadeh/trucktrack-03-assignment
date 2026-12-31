using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TruckTrack.Core.Entities;

namespace TruckTrack.Infra.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.Property(user => user.FullName).HasMaxLength(150).IsRequired();
        builder.Property(user => user.Email).HasMaxLength(256).IsRequired();
        builder.Property(user => user.PhoneNumber).HasMaxLength(30).IsRequired();
        builder.Property(user => user.PasswordHash).HasMaxLength(500).IsRequired();
        builder.Property(user => user.PhotoUrl).HasMaxLength(500);
        builder.Property(user => user.LicenceNumber).HasMaxLength(100);
        builder.Property(user => user.LicenceExpiry).HasColumnType("date");
        builder.Property(user => user.PasswordResetTokenHash).HasMaxLength(64);

        builder.HasIndex(user => user.Email).IsUnique();
        builder.HasIndex(user => user.LicenceNumber).IsUnique();

        builder.HasOne(user => user.Role).WithMany().HasForeignKey(user => user.RoleId) // tie up the navigation property
        .OnDelete(DeleteBehavior.Restrict);
    }
}