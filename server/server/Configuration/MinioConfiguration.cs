namespace server.Configuration;

public class MinioConfiguration
{
    public string Endpoint { get; set; } = "localhost:9000";
    public string AccessKey { get; set; } = "aspnet_key";
    public string SecretKey { get; set; } = "aspnet_secret";
    public string BucketName { get; set; } = "user-files";
    public bool UseSsl { get; set; } = false;
}