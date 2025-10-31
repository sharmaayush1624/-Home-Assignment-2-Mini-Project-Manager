using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectManager.API.Data;
using ProjectManager.API.DTOs;
using ProjectManager.API.Models;
using System.Security.Claims;

namespace ProjectManager.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProjectsController(AppDbContext context)
    {
        _context = context;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<List<ProjectListDto>>> GetProjects()
    {
        var userId = GetUserId();
        var projects = await _context.Projects
            .Include(p => p.Tasks)
            .Where(p => p.UserId == userId)
            .Select(p => new ProjectListDto(
                p.Id,
                p.Title,
                p.Description,
                p.CreatedAt,
                p.Tasks.Count,
                p.Tasks.Count(t => t.IsCompleted)
            ))
            .ToListAsync();

        return Ok(projects);
    }

    [HttpPost]
    public async Task<ActionResult<ProjectDto>> CreateProject(CreateProjectDto dto)
    {
        var userId = GetUserId();
        var project = new Project
        {
            Title = dto.Title,
            Description = dto.Description,
            UserId = userId
        };

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        var projectDto = new ProjectDto(
            project.Id,
            project.Title,
            project.Description,
            project.CreatedAt,
            new List<TaskDto>()
        );

        return CreatedAtAction(nameof(GetProject), new { id = project.Id }, projectDto);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> GetProject(int id)
    {
        var userId = GetUserId();
        var project = await _context.Projects
            .Include(p => p.Tasks)
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (project == null)
            return NotFound();

        var projectDto = new ProjectDto(
            project.Id,
            project.Title,
            project.Description,
            project.CreatedAt,
            project.Tasks.Select(t => new TaskDto(t.Id, t.Title, t.DueDate, t.IsCompleted, t.ProjectId)).ToList()
        );

        return Ok(projectDto);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var userId = GetUserId();
        var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (project == null)
            return NotFound();

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPost("{projectId}/tasks")]
    public async Task<ActionResult<TaskDto>> CreateTask(int projectId, CreateTaskDto dto)
    {
        var userId = GetUserId();
        var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);

        if (project == null)
            return NotFound();

        var task = new TaskItem
        {
            Title = dto.Title,
            DueDate = dto.DueDate,
            ProjectId = projectId
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var taskDto = new TaskDto(task.Id, task.Title, task.DueDate, task.IsCompleted, task.ProjectId);
        return CreatedAtAction(nameof(GetProject), new { id = projectId }, taskDto);
    }
}