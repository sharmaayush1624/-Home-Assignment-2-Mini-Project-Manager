using ProjectManager.API.DTOs;

namespace ProjectManager.API.Services;

public interface ISchedulerService
{
    ScheduleResponseDto GenerateSchedule(ScheduleRequestDto request);
}