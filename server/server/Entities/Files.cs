using System.ComponentModel.DataAnnotations.Schema;

namespace server.Entities;

public class Files
{
    public long Id { get; set; }
    public string OwnerLogin { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public string Extension { get; set; } = string.Empty;
    public string MimeType { get; set; } = string.Empty;
    public long Size { get; set; }
    [Column("s3_path")]
    public string S3Path { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Uploaded";

    public Users Owner { get; set; } = null!;
    public ICollection<FileCategories> FileCategories { get; set; } = new List<FileCategories>();
}