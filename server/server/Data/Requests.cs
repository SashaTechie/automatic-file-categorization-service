namespace server.Data;

public class RegisterRequest
{
    public string Login { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public long Quota { get; set; } = 1073741824;
}

public class LoginRequest
{
    public string Login { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class UserResponse
{
    public string Login { get; set; } = string.Empty;
    public long Quota { get; set; }
    public DateTime RegisteredAt { get; set; }
}

public class CategorizationResponse
{
    public List<LevelResult> Categories { get; set; } = new();
}

public class LevelResult
{
    public int Level { get; set; }
    public string Tag { get; set; } = string.Empty;
    public double Confidence { get; set; }
}