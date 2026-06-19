using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using server.Data;
using server.Entities;
using server.Services;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FilesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMinioService _minioService;
    private readonly AiServiceClient _aiServiceClient;
    
    public FilesController(AppDbContext context, IMinioService minioService, AiServiceClient aiServiceClient)
    {
        _context = context;
        _minioService = minioService;
        _aiServiceClient = aiServiceClient;
    }
    
    [HttpPost("upload")]
    public async Task<IActionResult> UploadFileWithCategorization(
        [FromForm] IFormFile file,
        [FromForm] string ownerLogin,
        [FromForm] int depth,
        [FromForm] string tagsByLevelJson)
    {
        if (file == null || file.Length == 0)
            return BadRequest("Файл пуст или не выбран");
        
        if (file.Length > 26214400)
            return BadRequest("Размер файла превышает допустимые 25 МБ");
            
        if (depth < 1 || depth > 5)
            return BadRequest("Глубина категоризации должна быть от 1 до 5");
        
        var user = await _context.Users.FindAsync(ownerLogin);
        if (user == null)
            return BadRequest("Пользователь не найден");
            
        if (user.UsedSpace + file.Length > user.Quota)
            return BadRequest($"Превышена квота хранилища. Доступно: {user.Quota - user.UsedSpace} байт");

        var s3Path = await _minioService.UploadFileAsync(file, ownerLogin);

        var dbFile = new Files
        {
            OwnerLogin = ownerLogin,
            OriginalName = file.FileName,
            Extension = Path.GetExtension(file.FileName).TrimStart('.'),
            MimeType = file.ContentType,
            Size = file.Length,
            S3Path = s3Path,
            Status = "Uploaded"
        };

        _context.Files.Add(dbFile);
        await _context.SaveChangesAsync();
        
        user.UsedSpace += file.Length;
        await _context.SaveChangesAsync();

        var presignedUrl = await _minioService.GetPresignedUrlAsync(s3Path, expiresInSeconds: 300);

        Dictionary<string, List<string>> tagsByLevel;
        try
        {
            tagsByLevel = JsonSerializer.Deserialize<Dictionary<string, List<string>>>(tagsByLevelJson) 
                          ?? new Dictionary<string, List<string>>();
        }
        catch
        {
            return BadRequest("Некорректный JSON для tagsByLevelJson");
        }
        
        try
        {
            var categorizationResult = await _aiServiceClient.CategorizeAsync(
                presignedUrl, 
                file.ContentType, 
                depth, 
                tagsByLevel);

            if (categorizationResult?.Categories != null && categorizationResult.Categories.Count > 0)
            {
                foreach (var cat in categorizationResult.Categories)
                {
                    var categoryExists = await _context.Categories.AnyAsync(c => 
                        c.OwnerLogin == ownerLogin && 
                        c.Level == (short)cat.Level && 
                        c.Name == cat.Tag);

                    if (!categoryExists)
                    {
                        _context.Categories.Add(new Categories
                        {
                            OwnerLogin = ownerLogin,
                            Level = (short)cat.Level,
                            Name = cat.Tag
                        });
                    }

                    _context.FileCategories.Add(new FileCategories
                    {
                        FileId = dbFile.Id,
                        CategoryOwner = ownerLogin,
                        CategoryLevel = (short)cat.Level,
                        CategoryName = cat.Tag,
                        Confidence = (decimal)cat.Confidence
                    });
                }

                dbFile.Status = "Categorized";
                await _context.SaveChangesAsync();
            }
        }
        catch (Exception ex)
        {
            dbFile.Status = "CategorizationFailed";
            await _context.SaveChangesAsync();
            
            return Ok(new 
            { 
                message = "Файл загружен, но классификация не удалась",
                file = new
                {
                    dbFile.Id,
                    dbFile.OriginalName,
                    dbFile.Extension,
                    dbFile.MimeType,
                    dbFile.Size,
                    dbFile.S3Path,
                    dbFile.UploadedAt,
                    dbFile.Status
                },
                error = ex.Message
            });
        }

        return Ok(new
        {
            dbFile.Id,
            dbFile.OriginalName,
            dbFile.Extension,
            dbFile.MimeType,
            dbFile.Size,
            dbFile.S3Path,
            dbFile.UploadedAt,
            dbFile.Status
        });
    }
    
    [HttpGet("{id}/download")]
    public async Task<IActionResult> DownloadFile(long id)
    {
        var dbFile = await _context.Files.FindAsync(id);
        if (dbFile == null)
            return NotFound("Файл не найден в базе данных");

        var stream = await _minioService.DownloadFileAsync(dbFile.S3Path);

        return File(stream, dbFile.MimeType, dbFile.OriginalName);
    }
    
    [HttpGet]
    public async Task<IActionResult> GetFiles([FromQuery] string ownerLogin = "test_user")
    {
        var files = await _context.Files
            .Where(f => f.OwnerLogin == ownerLogin)
            .Select(f => new 
            {
                f.Id,
                f.OriginalName,
                f.Extension,
                f.MimeType,
                f.Size,
                f.UploadedAt,
                f.Status,
                Categories = f.FileCategories
                    .OrderBy(fc => fc.CategoryLevel)
                    .Select(fc => new { fc.CategoryLevel, fc.CategoryName, fc.Confidence })
                    .ToList()
            })
            .ToListAsync();

        return Ok(files);
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteFile(long id)
    {
        var dbFile = await _context.Files.FindAsync(id);
        if (dbFile == null)
            return NotFound("Файл не найден в базе данных");

        await _minioService.DeleteFileAsync(dbFile.S3Path);
        
        var user = await _context.Users.FindAsync(dbFile.OwnerLogin);
        if (user != null)
        {
            user.UsedSpace -= dbFile.Size;
            if (user.UsedSpace < 0) user.UsedSpace = 0;
        }

        _context.Files.Remove(dbFile);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}