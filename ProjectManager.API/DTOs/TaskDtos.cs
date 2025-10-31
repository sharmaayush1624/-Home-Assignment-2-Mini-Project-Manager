using System.ComponentModel.DataAnnotations;

namespace ProjectManager.API.DTOs;

public record CreateTaskDto(
    [Required] string Title,
    DateTime? DueDate
);

public record UpdateTaskDto(
    string? Title,
    DateTime? DueDate,
    bool? IsCompleted
);

public record TaskDto(
    int Id,
    string Title,
    DateTime? DueDate,
    bool IsCompleted,
    int ProjectId
);