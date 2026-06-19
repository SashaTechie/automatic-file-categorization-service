using System.ComponentModel.DataAnnotations.Schema;

namespace server.Entities;

[Table("file_categories")]
public class FileCategories
{
    public long FileId { get; set; }
    public string CategoryOwner { get; set; } = string.Empty;
    public short CategoryLevel { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public decimal Confidence { get; set; }
    
    public Files File { get; set; } = null!;
    public Categories Category { get; set; } = null!;
}