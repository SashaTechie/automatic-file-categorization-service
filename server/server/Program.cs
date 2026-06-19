using Microsoft.EntityFrameworkCore;
using server.Data;
using server.Services;
using server.Configuration;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
        .UseSnakeCaseNamingConvention());

builder.Services.Configure<MinioConfiguration>(
    builder.Configuration.GetSection("Minio"));

builder.Services.AddScoped<IMinioService, MinioService>();
builder.Services.AddHttpClient<AiServiceClient>();

builder.Services.AddControllers();

// Set CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

var app = builder.Build();

//app.UseHttpsRedirection();

// Allow CORS
app.UseCors("AllowAll");

app.UseAuthorization();

app.MapControllers();

app.Run();