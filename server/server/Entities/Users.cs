namespace server.Entities;

public class Users
{
    public string Login { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public long UsedSpace { get; set; }
    public long Quota { get; set; } = 10737418240;
    public DateTime RegisteredAt { get; set; } = DateTime.UtcNow;

    public ICollection<Files> Files { get; set; } = new List<Files>();
    public ICollection<Categories> Categories { get; set; } = new List<Categories>();
}