using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectManager.API.Data;
using ProjectManager.API.DTOs;
using ProjectManager.API.Services;
using System.Security.Claims;

namespace ProjectManager.API.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/projects")]
public class SchedulerController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ISchedulerService _schedulerService;

    public SchedulerController(AppDbContext context, ISchedulerService schedulerService)
    {
        _context = context;
        _schedulerService = schedulerService;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("{projectId}/schedule")]
    public async Task<ActionResult<ScheduleResponseDto>> GenerateSchedule(
        int projectId,
        ScheduleRequestDto request)
    {
        var userId = GetUserId();
        
        // Verify project ownership
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);
        
        if (project == null)
            return NotFound(new { message = "Project not found" });
        
        // Generate schedule
        var schedule = _schedulerService.GenerateSchedule(request);
        
        return Ok(schedule);
    }
    
    [HttpPost("{projectId}/schedule/apply")]
    public async Task<ActionResult> ApplySchedule(
        int projectId,
        ScheduleRequestDto request)
    {
        var userId = GetUserId();
        
        // Verify project ownership
        var project = await _context.Projects
            .Include(p => p.Tasks)
            .FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);
        
        if (project == null)
            return NotFound(new { message = "Project not found" });
        
        // Generate schedule
        var schedule = _schedulerService.GenerateSchedule(request);
        
        if (schedule.HasCircularDependency)
        {
            return BadRequest(new { 
                message = "Cannot apply schedule due to circular dependencies",
                warnings = schedule.Warnings
            });
        }
        
        // Update or create tasks based on schedule
        foreach (var scheduledTask in schedule.DetailedSchedule)
        {
            var existingTask = project.Tasks.FirstOrDefault(t => t.Title == scheduledTask.Title);
            
            if (existingTask != null)
            {
                // Update existing task
                existingTask.EstimatedHours = scheduledTask.EstimatedHours;
                existingTask.DueDate = scheduledTask.RecommendedEndDate;
                existingTask.Dependencies = string.Join(",", scheduledTask.Dependencies);
                existingTask.ScheduleOrder = scheduledTask.Order;
            }
            else
            {
                // Create new task
                var newTask = new Models.TaskItem
                {
                    Title = scheduledTask.Title,
                    EstimatedHours = scheduledTask.EstimatedHours,
                    DueDate = scheduledTask.RecommendedEndDate,
                    Dependencies = string.Join(",", scheduledTask.Dependencies),
                    ScheduleOrder = scheduledTask.Order,
                    ProjectId = projectId
                };
                _context.Tasks.Add(newTask);
            }
        }
        
        await _context.SaveChangesAsync();
        
        return Ok(new { 
            message = "Schedule applied successfully",
            schedule = schedule
        });
    }
}