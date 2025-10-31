using System.ComponentModel.DataAnnotations;

namespace ProjectManager.API.DTOs;

public record ScheduleTaskInputDto(
    [Required] string Title,
    [Required] int EstimatedHours,
    DateTime? DueDate,
    List<string> Dependencies
);

public record ScheduleRequestDto(
    [Required] List<ScheduleTaskInputDto> Tasks
);

public record ScheduleTaskOutputDto(
    string Title,
    DateTime? RecommendedStartDate,
    DateTime? RecommendedEndDate,
    int EstimatedHours,
    List<string> Dependencies,
    int Order,
    string Status
);

public record ScheduleResponseDto(
    List<string> RecommendedOrder,
    List<ScheduleTaskOutputDto> DetailedSchedule,
    bool HasCircularDependency,
    List<string> Warnings
);