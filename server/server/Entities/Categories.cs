namespace server.Entities;

public class Categories
{
    public string OwnerLogin { get; set; } = string.Empty;
    public short Level { get; set; }
    public string Name { get; set; } = string.Empty;

    public Users Owner { get; set; } = null!;
    public ICollection<FileCategories> FileCategories { get; set; } = new List<FileCategories>();
}