using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.Entities;

namespace server.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;

    public AuthController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        // Проверяем, есть ли уже такой пользователь
        var existingUser = await _context.Users.FindAsync(request.Login);
        if (existingUser != null)
        {
            return BadRequest(new { message = "Пользователь с таким логином уже существует" });
        }

        // Хешируем пароль
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        // Создаём нового пользователя
        var user = new Users
        {
            Login = request.Login,
            PasswordHash = passwordHash,
            Quota = request.Quota,
            UsedSpace = 0,
            RegisteredAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new UserResponse
        {
            Login = user.Login,
            Quota = user.Quota,
            RegisteredAt = user.RegisteredAt
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        // Ищем пользователя по логину
        var user = await _context.Users.FindAsync(request.Login);
        if (user == null)
        {
            return Unauthorized(new { message = "Пользователь не найден" });
        }

        // Проверяем пароль
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Неверный пароль" });
        }

        return Ok(new UserResponse
        {
            Login = user.Login,
            Quota = user.Quota,
            RegisteredAt = user.RegisteredAt
        });
    }
}