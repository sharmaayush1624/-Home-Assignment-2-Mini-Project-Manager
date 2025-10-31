using ProjectManager.API.DTOs;

namespace ProjectManager.API.Services;

public class SchedulerService : ISchedulerService
{
    public ScheduleResponseDto GenerateSchedule(ScheduleRequestDto request)
    {
        var tasks = request.Tasks;
        var warnings = new List<string>();
        var recommendedOrder = new List<string>();
        var detailedSchedule = new List<ScheduleTaskOutputDto>();
        
        // Build dependency graph
        var taskMap = tasks.ToDictionary(t => t.Title, t => t);
        var visited = new HashSet<string>();
        var recursionStack = new HashSet<string>();
        
        // Check for circular dependencies and perform topological sort
        bool hasCircular = false;
        
        foreach (var task in tasks)
        {
            if (!visited.Contains(task.Title))
            {
                if (HasCircularDependency(task.Title, taskMap, visited, recursionStack))
                {
                    hasCircular = true;
                    warnings.Add($"Circular dependency detected involving: {task.Title}");
                }
            }
        }
        
        if (!hasCircular)
        {
            // Perform topological sort
            visited.Clear();
            foreach (var task in tasks)
            {
                if (!visited.Contains(task.Title))
                {
                    TopologicalSort(task.Title, taskMap, visited, recommendedOrder);
                }
            }
            
            recommendedOrder.Reverse();
            
            // Calculate recommended dates
            var taskDates = new Dictionary<string, (DateTime start, DateTime end)>();
            var currentDate = DateTime.Today;
            const int hoursPerDay = 8;
            
            for (int i = 0; i < recommendedOrder.Count; i++)
            {
                var taskTitle = recommendedOrder[i];
                var task = taskMap[taskTitle];
                
                // Find the latest end date of all dependencies
                var dependencyEndDate = currentDate;
                foreach (var dep in task.Dependencies)
                {
                    if (taskDates.ContainsKey(dep))
                    {
                        var depEnd = taskDates[dep].end;
                        if (depEnd > dependencyEndDate)
                        {
                            dependencyEndDate = depEnd;
                        }
                    }
                }
                
                var startDate = dependencyEndDate > currentDate ? dependencyEndDate : currentDate;
                var daysNeeded = (int)Math.Ceiling((double)task.EstimatedHours / hoursPerDay);
                var endDate = startDate.AddDays(daysNeeded);
                
                taskDates[taskTitle] = (startDate, endDate);
                
                // Check if due date is feasible
                var status = "On Track";
                if (task.DueDate.HasValue && endDate > task.DueDate.Value)
                {
                    status = "At Risk";
                    warnings.Add($"{taskTitle}: Estimated completion ({endDate:yyyy-MM-dd}) is after due date ({task.DueDate.Value:yyyy-MM-dd})");
                }
                
                detailedSchedule.Add(new ScheduleTaskOutputDto(
                    taskTitle,
                    startDate,
                    endDate,
                    task.EstimatedHours,
                    task.Dependencies,
                    i + 1,
                    status
                ));
            }
        }
        
        return new ScheduleResponseDto(
            recommendedOrder,
            detailedSchedule,
            hasCircular,
            warnings
        );
    }
    
    private bool HasCircularDependency(
        string taskTitle,
        Dictionary<string, ScheduleTaskInputDto> taskMap,
        HashSet<string> visited,
        HashSet<string> recursionStack)
    {
        if (!taskMap.ContainsKey(taskTitle))
            return false;
            
        visited.Add(taskTitle);
        recursionStack.Add(taskTitle);
        
        var task = taskMap[taskTitle];
        foreach (var dep in task.Dependencies)
        {
            if (!visited.Contains(dep))
            {
                if (HasCircularDependency(dep, taskMap, visited, recursionStack))
                    return true;
            }
            else if (recursionStack.Contains(dep))
            {
                return true;
            }
        }
        
        recursionStack.Remove(taskTitle);
        return false;
    }
    
    private void TopologicalSort(
        string taskTitle,
        Dictionary<string, ScheduleTaskInputDto> taskMap,
        HashSet<string> visited,
        List<string> result)
    {
        if (!taskMap.ContainsKey(taskTitle))
            return;
            
        visited.Add(taskTitle);
        
        var task = taskMap[taskTitle];
        foreach (var dep in task.Dependencies)
        {
            if (!visited.Contains(dep))
            {
                TopologicalSort(dep, taskMap, visited, result);
            }
        }
        
        result.Add(taskTitle);
    }
}