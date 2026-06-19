using Microsoft.Extensions.Options;
using Minio;
using Minio.DataModel.Args;
using server.Configuration;

namespace server.Services;

public class MinioService : IMinioService
{
    private readonly IMinioClient _minioClient;
    private readonly string _bucketName;

    public MinioService(IOptions<MinioConfiguration> config)
    {
        var minioConfig = config.Value;
        
        _minioClient = new MinioClient()
            .WithEndpoint(minioConfig.Endpoint)
            .WithCredentials(minioConfig.AccessKey, minioConfig.SecretKey)
            .WithSSL(minioConfig.UseSsl)
            .Build();

        _bucketName = minioConfig.BucketName;
    }

    public async Task<string> UploadFileAsync(IFormFile file, string userId)
    {
        var objectName = $"{userId}/{Guid.NewGuid()}_{file.FileName}";
        
        await using var stream = file.OpenReadStream();
        
        var putObjectArgs = new PutObjectArgs()
            .WithBucket(_bucketName)
            .WithObject(objectName)
            .WithStreamData(stream)
            .WithObjectSize(stream.Length)
            .WithContentType(file.ContentType);

        await _minioClient.PutObjectAsync(putObjectArgs);
        
        return objectName;
    }

    public async Task<Stream> DownloadFileAsync(string objectName)
    {
        var stream = new MemoryStream();
        
        var getObjectArgs = new GetObjectArgs()
            .WithBucket(_bucketName)
            .WithObject(objectName)
            .WithCallbackStream(s => s.CopyTo(stream));
        
        await _minioClient.GetObjectAsync(getObjectArgs);
        stream.Position = 0;
        
        return stream;
    }

    public async Task<bool> FileExistsAsync(string objectName)
    {
        try
        {
            var statObjectArgs = new StatObjectArgs()
                .WithBucket(_bucketName)
                .WithObject(objectName);

            await _minioClient.StatObjectAsync(statObjectArgs);
            return true;
        }
        catch
        {
            return false;
        }
    }

    public async Task DeleteFileAsync(string objectName)
    {
        var removeObjectArgs = new RemoveObjectArgs()
            .WithBucket(_bucketName)
            .WithObject(objectName);

        await _minioClient.RemoveObjectAsync(removeObjectArgs);
    }

    public async Task<string> GetPresignedUrlAsync(string objectName, int expiresInSeconds = 3600)
    {
        var presignedGetObjectArgs = new PresignedGetObjectArgs()
            .WithBucket(_bucketName)
            .WithObject(objectName)
            .WithExpiry(expiresInSeconds);

        return await _minioClient.PresignedGetObjectAsync(presignedGetObjectArgs);
    }
}