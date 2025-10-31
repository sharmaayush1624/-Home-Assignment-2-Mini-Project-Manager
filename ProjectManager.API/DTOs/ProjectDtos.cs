using System.ComponentModel.DataAnnotations;

namespace ProjectManager.API.DTOs;

public record CreateProjectDto(
    [Required, StringLength(100, MinimumLength = 3)] string Title,
    [StringLength(500)] string? Description
);

public record ProjectDto(
    int Id,
    string Title,
    string? Description,
    DateTime CreatedAt,
    List<TaskDto> Tasks
);

public record ProjectListDto(
    int Id,
    string Title,
    string? Description,
    DateTime CreatedAt,
    int TaskCount,
    int CompletedTaskCount
);