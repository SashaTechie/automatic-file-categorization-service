using Microsoft.EntityFrameworkCore;
using server.Entities;

namespace server.Data;

// Класс-конфигурация
public class AppDbContext : DbContext
{
    // Пустым конструктором воспользуется фреймворк
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    
    // Внесение классов-моделей, представляющих сущности системы
    public DbSet<Users> Users { get; set; }
    public DbSet<Files> Files { get; set; }
    public DbSet<Categories> Categories { get; set; }
    public DbSet<FileCategories> FileCategories { get; set; }
    
    // Переопределение метода с целью инициализации модели данных
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Характеристики сущностей (названия таблиц, ключи, ограничения)
        modelBuilder.Entity<Users>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(u => u.Login);
            entity.HasCheckConstraint("CK_Users_UsedSpace", "used_space >= 0");
            entity.HasCheckConstraint("CK_Users_Quota", "quota > 0");
        });

        modelBuilder.Entity<Files>(entity =>
        {
            entity.ToTable("files");
            entity.HasKey(f => f.Id);
            entity.HasOne(f => f.Owner)
                .WithMany(u => u.Files)
                .HasForeignKey(f => f.OwnerLogin)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasIndex(f => f.S3Path).IsUnique();
            entity.HasCheckConstraint("CK_Files_Size", "size > 0 AND size <= 26214400");
        });

        modelBuilder.Entity<Categories>(entity =>
        {
            entity.ToTable("categories");
            entity.HasKey(c => new { c.OwnerLogin, c.Level, c.Name });
            entity.HasOne(c => c.Owner)
                .WithMany(u => u.Categories)
                .HasForeignKey(c => c.OwnerLogin)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasCheckConstraint("CK_Categories_Level", "level BETWEEN 1 AND 5");
        });
		
        modelBuilder.Entity<FileCategories>(entity =>
        {
            entity.ToTable("file_categories");
            entity.HasKey(fc => new { fc.FileId, fc.CategoryOwner, fc.CategoryLevel, fc.CategoryName });
            entity.HasOne(fc => fc.File)
                .WithMany(f => f.FileCategories)
                .HasForeignKey(fc => fc.FileId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(fc => fc.Category)
                .WithMany(c => c.FileCategories)
                .HasForeignKey(fc => new { fc.CategoryOwner, fc.CategoryLevel, fc.CategoryName })
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasCheckConstraint("CK_FileCategories_Confidence", "confidence BETWEEN 0.00 AND 1.00");
        });
    }
}