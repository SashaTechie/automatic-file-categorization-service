namespace server.Services;

public interface IMinioService
{
    Task<string> UploadFileAsync(IFormFile file, string ownerLogin);
    Task<Stream> DownloadFileAsync(string objectName);
    Task<bool> FileExistsAsync(string objectName);
    Task DeleteFileAsync(string objectName);
    Task<string> GetPresignedUrlAsync(string objectName, int expiresInSeconds = 3600);
}