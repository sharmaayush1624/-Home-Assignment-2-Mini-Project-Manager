import React, { useState, useEffect, createContext, useContext } from 'react';
import { Briefcase, Plus, Trash2, CheckCircle, Circle, Calendar, LogOut, User, Loader2, Clock, Zap, AlertCircle, ChevronRight, Menu, X } from 'lucide-react';
import { authApi, projectApi, taskApi, schedulerApi, ScheduleRequest, ScheduleTaskInput } from './services/api';

// Auth Context
const AuthContext = createContext<any>(null);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

// Loading Spinner Component
const LoadingSpinner = ({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };
  
  return (
    <div className="flex items-center justify-center">
      <Loader2 className={`${sizeClasses[size]} animate-spin text-indigo-600`} />
    </div>
  );
};

// Auth Provider
const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ email: payload.email || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] });
      } catch {
        localStorage.removeItem('token');
        setToken(null);
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('token', response.token);
  };

  const register = async (email: string, password: string, name: string) => {
    const response = await authApi.register(email, password, name);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('token', response.token);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Login/Register Page
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    if (email.length < 3 || !email.includes('@')) {
      setError('Invalid email address');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (!isLogin && name.length < 2) {
      setError('Name must be at least 2 characters');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-md">
        <div className="flex items-center justify-center mb-6">
          <Briefcase className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-600 mr-2 sm:mr-3" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Project Manager</h1>
        </div>

        <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-md transition-colors text-sm sm:text-base ${
              isLogin ? 'bg-white shadow text-indigo-600' : 'text-gray-600'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-md transition-colors text-sm sm:text-base ${
              !isLogin ? 'bg-white shadow text-indigo-600' : 'text-gray-600'
            }`}
          >
            Register
          </button>
        </div>

        <div className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="John Doe"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isLogin ? 'Login' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Dashboard Page
const Dashboard = ({ onSelectProject }: { onSelectProject: (id: number) => void }) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectApi.getAll();
      setProjects(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    setError('');

    if (title.length < 3 || title.length > 100) {
      setError('Title must be between 3 and 100 characters');
      return;
    }

    if (description.length > 500) {
      setError('Description must be less than 500 characters');
      return;
    }

    try {
      setActionLoading(true);
      await projectApi.create({ title, description });
      setTitle('');
      setDescription('');
      setShowForm(false);
      loadProjects();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this project?')) {
      try {
        setActionLoading(true);
        await projectApi.delete(id);
        loadProjects();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete project');
      } finally {
        setActionLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Briefcase className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600 mr-2" />
              <h1 className="text-lg sm:text-xl font-bold text-gray-800">Project Manager</h1>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center text-gray-600">
                <User className="w-5 h-5 mr-2" />
                <span className="text-sm">{user?.email}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center text-red-600 hover:text-red-700"
              >
                <LogOut className="w-5 h-5 mr-1" />
                <span className="text-sm">Logout</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pt-4 border-t space-y-2">
              <div className="flex items-center text-gray-600 py-2">
                <User className="w-5 h-5 mr-2" />
                <span className="text-sm">{user?.email}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center text-red-600 hover:text-red-700 py-2"
              >
                <LogOut className="w-5 h-5 mr-1" />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">My Projects</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="w-full sm:w-auto flex items-center justify-center bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            <Plus className="w-5 h-5 mr-1" />
            New Project
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Create New Project</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={actionLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                  placeholder="Project title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={actionLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                  rows={3}
                  placeholder="Project description"
                />
              </div>
              {error && (
                <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={handleCreate}
                  disabled={actionLoading}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center justify-center gap-2"
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  disabled={actionLoading}
                  className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 disabled:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-lg shadow-md p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => onSelectProject(project.id)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 flex-1 mr-2">{project.title}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(project.id);
                      }}
                      disabled={actionLoading}
                      className="text-red-500 hover:text-red-700 disabled:text-red-300 p-1"
                    >
                      <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                  {project.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {project.description}
                    </p>
                  )}
                  <div className="flex items-center text-xs sm:text-sm text-gray-500 mb-3">
                    <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                    {new Date(project.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600">
                    {project.taskCount || 0} tasks
                    {(project.taskCount || 0) > 0 && (
                      <span className="ml-2">
                        ({project.completedTaskCount || 0} completed)
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center text-indigo-600 text-sm">
                    <span>View Details</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              ))}
            </div>

            {projects.length === 0 && !showForm && (
              <div className="text-center py-12 text-gray-500">
                <Briefcase className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
                <p className="text-sm sm:text-base">No projects yet. Create your first project to get started!</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Smart Scheduler Modal
const SmartSchedulerModal = ({ projectId, tasks, onClose, onScheduleGenerated }: any) => {
  const [scheduleTasks, setScheduleTasks] = useState<ScheduleTaskInput[]>([]);
  const [schedule, setSchedule] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const initialTasks = tasks.map((t: any) => ({
      title: t.title,
      estimatedHours: t.estimatedHours || 8,
      dueDate: t.dueDate,
      dependencies: t.dependencies ? t.dependencies.split(',').filter((d: string) => d.trim()) : []
    }));
    setScheduleTasks(initialTasks);
  }, [tasks]);

  const handleGenerateSchedule = async () => {
    try {
      setLoading(true);
      setError('');
      const request: ScheduleRequest = { tasks: scheduleTasks };
      const result = await schedulerApi.generateSchedule(projectId, request);
      setSchedule(result);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate schedule');
    } finally {
      setLoading(false);
    }
  };

  const handleApplySchedule = async () => {
    try {
      setLoading(true);
      const request: ScheduleRequest = { tasks: scheduleTasks };
      await schedulerApi.applySchedule(projectId, request);
      onScheduleGenerated();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to apply schedule');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" />
            <h2 className="text-lg sm:text-xl font-bold">Smart Scheduler</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {!schedule ? (
            <>
              <p className="text-sm sm:text-base text-gray-600 mb-4">
                Configure your tasks with estimated hours and dependencies. The AI will generate an optimal schedule.
              </p>

              <div className="space-y-4 mb-6">
                {scheduleTasks.map((task, index) => (
                  <div key={index} className="border rounded-lg p-3 sm:p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm sm:text-base">{task.title}</span>
                      <button
                        onClick={() => setScheduleTasks(scheduleTasks.filter((_, i) => i !== index))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Estimated Hours
                        </label>
                        <input
                          type="number"
                          value={task.estimatedHours}
                          onChange={(e) => {
                            const newTasks = [...scheduleTasks];
                            newTasks[index].estimatedHours = parseInt(e.target.value) || 0;
                            setScheduleTasks(newTasks);
                          }}
                          className="w-full px-3 py-2 text-sm border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Due Date
                        </label>
                        <input
                          type="date"
                          value={task.dueDate || ''}
                          onChange={(e) => {
                            const newTasks = [...scheduleTasks];
                            newTasks[index].dueDate = e.target.value;
                            setScheduleTasks(newTasks);
                          }}
                          className="w-full px-3 py-2 text-sm border rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Dependencies (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={task.dependencies.join(', ')}
                        onChange={(e) => {
                          const newTasks = [...scheduleTasks];
                          newTasks[index].dependencies = e.target.value
                            .split(',')
                            .map(d => d.trim())
                            .filter(d => d);
                          setScheduleTasks(newTasks);
                        }}
                        className="w-full px-3 py-2 text-sm border rounded-lg"
                        placeholder="Task 1, Task 2"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm mb-4 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                onClick={handleGenerateSchedule}
                disabled={loading || scheduleTasks.length === 0}
                className="w-full bg-indigo-600 text-white py-2 sm:py-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Generate Smart Schedule
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h3 className="font-semibold text-base sm:text-lg mb-2">Recommended Order</h3>
                <div className="flex flex-wrap gap-2">
                  {schedule.recommendedOrder.map((task: string, i: number) => (
                    <div key={i} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1">
                      <span className="font-semibold">{i + 1}.</span>
                      {task}
                    </div>
                  ))}
                </div>
              </div>

              {schedule.warnings && schedule.warnings.length > 0 && (
                <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600" />
                    <h4 className="font-semibold text-yellow-800 text-sm sm:text-base">Warnings</h4>
                  </div>
                  <ul className="space-y-1 text-xs sm:text-sm text-yellow-700">
                    {schedule.warnings.map((warning: string, i: number) => (
                      <li key={i}>• {warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3 mb-6">
                <h3 className="font-semibold text-base sm:text-lg">Detailed Schedule</h3>
                {schedule.detailedSchedule.map((task: any, i: number) => (
                  <div key={i} className="border rounded-lg p-3 sm:p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-sm sm:text-base">{task.title}</h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <Clock className="w-3 h-3" />
                          <span>{task.estimatedHours} hours</span>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        task.status === 'On Track' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Start:</span>{' '}
                        {task.recommendedStartDate ? new Date(task.recommendedStartDate).toLocaleDateString() : 'TBD'}
                      </div>
                      <div>
                        <span className="font-medium">End:</span>{' '}
                        {task.recommendedEndDate ? new Date(task.recommendedEndDate).toLocaleDateString() : 'TBD'}
                      </div>
                    </div>
                    {task.dependencies.length > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        <span className="font-medium">Depends on:</span> {task.dependencies.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {!schedule.hasCircularDependency && (
                <button
                  onClick={handleApplySchedule}
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-2 sm:py-3 rounded-lg hover:bg-green-700 disabled:bg-green-400 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Applying Schedule...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Apply Schedule to Project
                    </>
                  )}
                </button>
              )}

              <button
                onClick={() => setSchedule(null)}
                className="w-full mt-2 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Back to Edit
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Project Details Page
const ProjectDetails = ({ projectId, onBack }: { projectId: number; onBack: () => void }) => {
  const [project, setProject] = useState<any>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadProject();
  }, [projectId]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const data = await projectApi.getById(projectId);
      setProject(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    setError('');

    if (taskTitle.trim().length === 0) {
      setError('Task title is required');
      return;
    }

    try {
      setActionLoading(true);
      await projectApi.createTask(projectId, {
        title: taskTitle,
        dueDate: taskDueDate || undefined
      });
      setTaskTitle('');
      setTaskDueDate('');
      setShowTaskForm(false);
      loadProject();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleTask = async (taskId: number, completed: boolean) => {
    try {
      setActionLoading(true);
      await taskApi.update(taskId, { isCompleted: !completed });
      loadProject();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      setActionLoading(true);
      await taskApi.delete(taskId);
      loadProject();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete task');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Project not found</p>
          <button
            onClick={onBack}
            className="mt-4 text-indigo-600 hover:text-indigo-700"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4">
          <button
            onClick={onBack}
            className="text-indigo-600 hover:text-indigo-700 flex items-center text-sm sm:text-base"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">{project.title}</h1>
          {project.description && (
            <p className="text-gray-600 mb-4 text-sm sm:text-base">{project.description}</p>
          )}
          <div className="flex items-center text-xs sm:text-sm text-gray-500">
            <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            Created {new Date(project.createdAt).toLocaleDateString()}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Tasks</h2>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              {project.tasks && project.tasks.length > 0 && (
                <button
                  onClick={() => setShowScheduler(true)}
                  className="flex items-center justify-center bg-purple-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-purple-700 text-sm"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Smart Schedule
                </button>
              )}
              <button
                onClick={() => setShowTaskForm(!showTaskForm)}
                className="flex items-center justify-center bg-indigo-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Task
              </button>
            </div>
          </div>

          {showTaskForm && (
            <div className="mb-6 p-3 sm:p-4 bg-gray-50 rounded-lg">
              <div className="space-y-3">
                <div>
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    disabled={actionLoading}
                    className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base disabled:bg-gray-100"
                    placeholder="Task title"
                  />
                </div>
                <div>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    disabled={actionLoading}
                    className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base disabled:bg-gray-100"
                  />
                </div>
                {error && (
                  <div className="bg-red-50 text-red-600 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={handleCreateTask}
                    disabled={actionLoading}
                    className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Add
                  </button>
                  <button
                    onClick={() => setShowTaskForm(false)}
                    disabled={actionLoading}
                    className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 disabled:bg-gray-100 text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {project.tasks?.map((task: any) => (
              <div
                key={task.id}
                className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <button
                  onClick={() => handleToggleTask(task.id, task.isCompleted)}
                  disabled={actionLoading}
                  className="flex-shrink-0 disabled:opacity-50"
                >
                  {task.isCompleted ? (
                    <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                  ) : (
                    <Circle className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm sm:text-base ${task.isCompleted ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                    {task.title}
                  </div>
                  {task.dueDate && (
                    <div className="text-xs sm:text-sm text-gray-500 flex items-center mt-1">
                      <Calendar className="w-3 h-3 mr-1" />
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  disabled={actionLoading}
                  className="text-red-500 hover:text-red-700 disabled:text-red-300 p-1 flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            ))}
          </div>

          {(!project.tasks || project.tasks.length === 0) && !showTaskForm && (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm sm:text-base">No tasks yet. Add your first task to get started!</p>
            </div>
          )}
        </div>
      </div>

      {showScheduler && (
        <SmartSchedulerModal
          projectId={projectId}
          tasks={project.tasks || []}
          onClose={() => setShowScheduler(false)}
          onScheduleGenerated={loadProject}
        />
      )}
    </div>
  );
};

// Main App Component
const App = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleSelectProject = (id: number) => {
    setSelectedProjectId(id);
    setCurrentView('project');
  };

  const handleBack = () => {
    setCurrentView('dashboard');
    setSelectedProjectId(null);
  };

  return (
    <>
      {currentView === 'dashboard' && (
        <Dashboard onSelectProject={handleSelectProject} />
      )}
      {currentView === 'project' && selectedProjectId && (
        <ProjectDetails projectId={selectedProjectId} onBack={handleBack} />
      )}
    </>
  );
};

// Root Component with Provider
const Root = () => {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
};

export default Root;