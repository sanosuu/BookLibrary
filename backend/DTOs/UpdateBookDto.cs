using System.ComponentModel.DataAnnotations;

namespace BookLibrary.Api.DTOs;

public class UpdateBookDto : IValidatableObject
{
    [Required(ErrorMessage = "Ο τίτλος είναι υποχρεωτικός.")]
    [MaxLength(100, ErrorMessage = "Ο τίτλος δεν μπορεί να ξεπερνά τους 100 χαρακτήρες.")]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required]
    public string Status { get; set; } = string.Empty;

    [Required]
    public string Genre { get; set; } = string.Empty;

    public DateTime? DueDate { get; set; }

    [Url(ErrorMessage = "Το URL της εικόνας δεν είναι έγκυρο.")]
    public string? CoverImageUrl { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.Equals(Status, "Available", StringComparison.OrdinalIgnoreCase) && DueDate.HasValue)
        {
            yield return new ValidationResult(
                "Δεν επιτρέπεται ημερομηνία επιστροφής όταν η κατάσταση είναι 'Available'.",
                new[] { nameof(DueDate) });
        }

        if (string.Equals(Status, "CheckedOut", StringComparison.OrdinalIgnoreCase) && !DueDate.HasValue)
        {
            yield return new ValidationResult(
                "Απαιτείται ημερομηνία επιστροφής όταν η κατάσταση είναι 'CheckedOut'.",
                new[] { nameof(DueDate) });
        }
    }
}