import React, { useState, useEffect } from "react";

const PRIORITIES = {
  high: { label: "High", color: "bg-red-100 text-red-700" },
  medium: { label: "Medium", color: "bg-amber-100 text-amber-700" },
  low: { label: "Low", color: "bg-slate-100 text-slate-700" },
};

const STATUS_LABELS = {
  pending: "To Do",
  completed: "Completed",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
    dueTime: "09:00",
    assignee: "You",
    tags: "",
  });

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      let url = "/api/tasks";
      if (filter === "overdue") url += "?overdue=true";
      else if (filter === "today") url += "?dueToday=true";
      else if (filter === "completed") url += "?status=completed";

      const res = await fetch(url);
      const data = await res.json();
      setTasks(data.tasks || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          tags: formData.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        fetchTasks();
        setShowForm(false);
        setFormData({
          title: "",
          description: "",
          priority: "medium",
          dueDate: "",
          dueTime: "09:00",
          assignee: "You",
          tags: "",
        });
      }
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  const handleComplete = async (id) => {
    try {
      await fetch(`/api/tasks/${id}/complete`, { method: "POST" });
      fetchTasks();
    } catch (error) {
      console.error("Failed to complete task:", error);
    }
  };

  const handleReopen = async (id) => {
    try {
      await fetch(`/api/tasks/${id}/reopen`, { method: "POST" });
      fetchTasks();
    } catch (error) {
      console.error("Failed to reopen task:", error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this task?")) {
      try {
        await fetch(`/api/tasks/${id}`, { method: "DELETE" });
        fetchTasks();
      } catch (error) {
        console.error("Failed to delete task:", error);
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const isOverdue = (task) => {
    if (!task.dueDate || task.status === "completed") return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Manager</h1>
          <p className="text-slate-500">Manage your tasks and reminders</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          New Task
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-3xl font-bold text-slate-900">
              {stats.total}
            </div>
            <div className="text-sm text-slate-500">Total</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-amber-500">
              {stats.pending}
            </div>
            <div className="text-sm text-slate-500">Pending</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-emerald-500">
              {stats.completed}
            </div>
            <div className="text-sm text-slate-500">Completed</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-red-500">
              {stats.overdue}
            </div>
            <div className="text-sm text-slate-500">Overdue</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-blue-500">
              {stats.dueToday}
            </div>
            <div className="text-sm text-slate-500">Due Today</div>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {["all", "today", "overdue", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-12">
          <svg
            className="w-16 h-16 mx-auto text-slate-300 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
          <p className="text-slate-500 mb-4">No tasks found</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Your First Task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`card flex items-start gap-4 ${
                task.status === "completed" ? "opacity-60" : ""
              } ${isOverdue(task) ? "border-l-4 border-red-500" : ""}`}
            >
              <button
                onClick={() =>
                  task.status === "completed"
                    ? handleReopen(task.id)
                    : handleComplete(task.id)
                }
                className={`mt-1 w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                  task.status === "completed"
                    ? "bg-emerald-500 border-emerald-500"
                    : "border-slate-300 hover:border-primary"
                }`}
              >
                {task.status === "completed" && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3
                      className={`font-medium text-slate-900 ${
                        task.status === "completed" ? "line-through" : ""
                      }`}
                    >
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-sm text-slate-500 mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        PRIORITIES[task.priority]?.color
                      }`}
                    >
                      {PRIORITIES[task.priority]?.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-2 text-sm">
                  {task.dueDate && (
                    <span
                      className={`flex items-center gap-1 ${
                        isOverdue(task) ? "text-red-500" : "text-slate-500"
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      {formatDate(task.dueDate)}
                      {task.dueTime && ` at ${task.dueTime}`}
                    </span>
                  )}
                  <span className="text-slate-500">{task.assignee}</span>
                  {task.tags?.length > 0 && (
                    <div className="flex gap-1">
                      {task.tags.slice(0, 2).map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedTask(task)}
                  className="text-slate-400 hover:text-slate-600"
                  title="View details"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="text-slate-400 hover:text-red-500"
                  title="Delete task"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create New Task</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="input"
                  placeholder="What needs to be done?"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="input"
                  rows={3}
                  placeholder="Additional details..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    className="input"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Assignee
                  </label>
                  <input
                    type="text"
                    value={formData.assignee}
                    onChange={(e) =>
                      setFormData({ ...formData, assignee: e.target.value })
                    }
                    className="input"
                    placeholder="You"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Due Time
                  </label>
                  <input
                    type="time"
                    value={formData.dueTime}
                    onChange={(e) =>
                      setFormData({ ...formData, dueTime: e.target.value })
                    }
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                  className="input"
                  placeholder="follow-up, meeting, urgent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTask && (
        <div className="modal-overlay" onClick={() => setSelectedTask(null)}>
          <div className="modal max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold">{selectedTask.title}</h2>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-sm text-slate-500">Status</span>
                <p className="font-medium">
                  {STATUS_LABELS[selectedTask.status]}
                </p>
              </div>

              {selectedTask.description && (
                <div>
                  <span className="text-sm text-slate-500">Description</span>
                  <p className="text-slate-700">{selectedTask.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-slate-500">Priority</span>
                  <p className="font-medium capitalize">
                    {selectedTask.priority}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-slate-500">Assignee</span>
                  <p className="font-medium">{selectedTask.assignee}</p>
                </div>
              </div>

              {selectedTask.dueDate && (
                <div>
                  <span className="text-sm text-slate-500">Due Date</span>
                  <p className="font-medium">
                    {new Date(selectedTask.dueDate).toLocaleDateString(
                      "en-US",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      },
                    )}
                    {selectedTask.dueTime && ` at ${selectedTask.dueTime}`}
                  </p>
                </div>
              )}

              {selectedTask.tags?.length > 0 && (
                <div>
                  <span className="text-sm text-slate-500">Tags</span>
                  <div className="flex gap-2 mt-1">
                    {selectedTask.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-slate-100 rounded text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                {selectedTask.status === "completed" ? (
                  <button
                    onClick={() => {
                      handleReopen(selectedTask.id);
                      setSelectedTask(null);
                    }}
                    className="btn btn-secondary flex-1"
                  >
                    Reopen Task
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleComplete(selectedTask.id);
                      setSelectedTask(null);
                    }}
                    className="btn btn-primary flex-1"
                  >
                    Mark Complete
                  </button>
                )}
                <button
                  onClick={() => {
                    handleDelete(selectedTask.id);
                    setSelectedTask(null);
                  }}
                  className="btn btn-secondary text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
