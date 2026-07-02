import React, { useState, useEffect } from "react";

export default function CrewAI() {
  const [agents, setAgents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState("agents");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    description: "",
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/crewai/stats");
      const data = await res.json();
      setStats(data);
      setAgents(data.topAgents || []);

      const tasksRes = await fetch("/api/crewai/tasks");
      const tasksData = await tasksRes.json();
      setTasks(tasksData.tasks || []);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/crewai/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchData();
        setShowForm(false);
        setFormData({ name: "", type: "", description: "" });
      }
    } catch (error) {
      console.error("Failed to create:", error);
    }
  };

  const handleExecuteTask = async (taskId) => {
    setLoading(true);
    try {
      await fetch(`/api/crewai/tasks/${taskId}/execute`, { method: "POST" });
      fetchData();
    } catch (error) {
      console.error("Failed to execute:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRunTask = async () => {
    setLoading(true);
    try {
      await fetch("/api/crewai/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "AI Analysis Task",
          type: "analyze_performance",
          description: "Run AI-powered performance analysis",
          input: {},
        }),
      });
      fetchData();
    } catch (error) {
      console.error("Failed to create task:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CrewAI Studio</h1>
          <p className="text-slate-500">
            AI-powered automation with multi-agent workflows
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRunTask}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? "Running..." : "Run Analysis"}
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="btn btn-secondary"
          >
            Add Agent
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-6 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-slate-900">
              {stats.totalAgents}
            </div>
            <div className="text-sm text-slate-500">Total Agents</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-emerald-600">
              {stats.activeAgents}
            </div>
            <div className="text-sm text-slate-500">Active</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.totalTasks}
            </div>
            <div className="text-sm text-slate-500">Tasks</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-purple-600">
              {stats.completedTasks}
            </div>
            <div className="text-sm text-slate-500">Completed</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-amber-500">
              {stats.pendingTasks}
            </div>
            <div className="text-sm text-slate-500">Pending</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-slate-900">
              {stats.avgCompletionTime}s
            </div>
            <div className="text-sm text-slate-500">Avg Time</div>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("agents")}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === "agents" ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}
        >
          Agents
        </button>
        <button
          onClick={() => setActiveTab("tasks")}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === "tasks" ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}
        >
          Tasks
        </button>
      </div>

      {activeTab === "agents" && (
        <div className="grid grid-cols-3 gap-4">
          {agents.map((agent) => (
            <div key={agent.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{agent.name}</h3>
                  <span className="text-sm text-slate-500">{agent.type}</span>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${agent.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}`}
                >
                  {agent.status}
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">{agent.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  {agent.tasksCompleted} tasks completed
                </span>
              </div>
            </div>
          ))}
          {agents.length === 0 && (
            <div className="col-span-3 card text-center py-12">
              <p className="text-slate-500 mb-4">
                No agents yet. Create your first AI agent.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
              >
                Add Agent
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="card flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <span
                  className={`w-3 h-3 rounded-full ${task.status === "completed" ? "bg-emerald-500" : task.status === "running" ? "bg-blue-500 animate-pulse" : task.status === "failed" ? "bg-red-500" : "bg-slate-300"}`}
                />
                <div>
                  <h4 className="font-medium">{task.name}</h4>
                  <p className="text-sm text-slate-500">{task.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${task.status === "completed" ? "bg-emerald-100 text-emerald-700" : task.status === "pending" ? "bg-slate-100 text-slate-700" : task.status === "running" ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}
                >
                  {task.status}
                </span>
                {task.status === "pending" && (
                  <button
                    onClick={() => handleExecuteTask(task.id)}
                    className="btn btn-secondary text-sm"
                  >
                    Execute
                  </button>
                )}
                {task.output && (
                  <span className="text-sm text-emerald-600">✓ Done</span>
                )}
              </div>
            </div>
          ))}
          {tasks.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-slate-500 mb-4">
                No tasks yet. Run an analysis to get started.
              </p>
              <button onClick={handleRunTask} className="btn btn-primary">
                Run Analysis
              </button>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create AI Agent</h2>
            <form onSubmit={handleCreateAgent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="input"
                  required
                >
                  <option value="">Select type...</option>
                  <option value="lead_researcher">Lead Researcher</option>
                  <option value="email_writer">Email Writer</option>
                  <option value="data_analyst">Data Analyst</option>
                  <option value="content_creator">Content Creator</option>
                  <option value="sales_qualifier">Sales Qualifier</option>
                </select>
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
