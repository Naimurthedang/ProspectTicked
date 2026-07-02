import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/crewai.json";

function loadCrewData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { agents: [], tasks: [], runs: [], workflows: [] };
}

function saveCrewData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export const AGENT_TYPES = [
  {
    id: "lead_researcher",
    name: "Lead Researcher",
    description: "Researches and enriches lead data from various sources",
    capabilities: ["web_search", "data_enrichment", "company_research"],
  },
  {
    id: "email_writer",
    name: "Email Writer",
    description: "Generates personalized email outreach content",
    capabilities: ["content_generation", "personalization", "a_b_testing"],
  },
  {
    id: "data_analyst",
    name: "Data Analyst",
    description: "Analyzes performance data and generates insights",
    capabilities: ["analytics", "reporting", "trend_detection"],
  },
  {
    id: "content_creator",
    name: "Content Creator",
    description: "Creates marketing content and social posts",
    capabilities: ["content_generation", "seo_optimization", "blog_writing"],
  },
  {
    id: "sales_qualifier",
    name: "Sales Qualifier",
    description: "Qualifies leads based on engagement and fit criteria",
    capabilities: ["lead_scoring", "qualification", "intent_detection"],
  },
];

export const TASK_TYPES = [
  { id: "research_lead", name: "Research Lead", agentType: "lead_researcher" },
  { id: "enrich_data", name: "Enrich Data", agentType: "lead_researcher" },
  { id: "write_email", name: "Write Email", agentType: "email_writer" },
  {
    id: "analyze_performance",
    name: "Analyze Performance",
    agentType: "data_analyst",
  },
  { id: "generate_report", name: "Generate Report", agentType: "data_analyst" },
  {
    id: "create_content",
    name: "Create Content",
    agentType: "content_creator",
  },
  { id: "qualify_lead", name: "Qualify Lead", agentType: "sales_qualifier" },
  { id: "score_lead", name: "Score Lead", agentType: "sales_qualifier" },
];

export function createAgent(agentData) {
  const data = loadCrewData();

  const agent = {
    id: uuidv4(),
    name: agentData.name,
    type: agentData.type,
    description: agentData.description || "",
    capabilities: agentData.capabilities || [],
    config: agentData.config || {
      model: "gpt-4",
      temperature: 0.7,
      maxTokens: 2000,
    },
    status: "active",
    tasksCompleted: 0,
    createdAt: new Date().toISOString(),
  };

  data.agents.push(agent);
  saveCrewData(data);
  return agent;
}

export function updateAgent(id, updates) {
  const data = loadCrewData();
  const index = data.agents.findIndex((a) => a.id === id);
  if (index === -1) return null;

  data.agents[index] = { ...data.agents[index], ...updates };
  saveCrewData(data);
  return data.agents[index];
}

export function getAgents() {
  return loadCrewData().agents;
}

export function getAgent(id) {
  return loadCrewData().agents.find((a) => a.id === id);
}

export function deleteAgent(id) {
  const data = loadCrewData();
  data.agents = data.agents.filter((a) => a.id !== id);
  saveCrewData(data);
  return true;
}

export function createTask(taskData) {
  const data = loadCrewData();

  const task = {
    id: uuidv4(),
    name: taskData.name,
    type: taskData.type,
    description: taskData.description,
    agentId: taskData.agentId || null,
    agentType: taskData.agentType || null,
    input: taskData.input || {},
    output: null,
    status: "pending",
    priority: taskData.priority || "normal",
    scheduledFor: taskData.scheduledFor || null,
    completedAt: null,
    error: null,
    createdAt: new Date().toISOString(),
  };

  data.tasks.push(task);
  saveCrewData(data);
  return task;
}

export function updateTask(id, updates) {
  const data = loadCrewData();
  const index = data.tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  data.tasks[index] = { ...data.tasks[index], ...updates };
  saveCrewData(data);
  return data.tasks[index];
}

export function executeTask(taskId) {
  const data = loadCrewData();
  const taskIndex = data.tasks.findIndex((t) => t.id === taskId);
  if (taskIndex === -1) return null;

  const task = data.tasks[taskIndex];
  task.status = "running";
  task.startedAt = new Date().toISOString();
  saveCrewData(data);

  const result = simulateAgentExecution(task);

  task.status = "completed";
  task.output = result;
  task.completedAt = new Date().toISOString();
  saveCrewData(data);

  if (task.agentId) {
    const agentIndex = data.agents.findIndex((a) => a.id === task.agentId);
    if (agentIndex !== -1) {
      data.agents[agentIndex].tasksCompleted++;
      saveCrewData(data);
    }
  }

  return task;
}

function simulateAgentExecution(task) {
  switch (task.type) {
    case "research_lead":
      return {
        summary: "Lead research completed",
        data: {
          company: "Acme Corp",
          industry: "Technology",
          employees: "50-200",
          revenue: "$10M-$50M",
          technologies: ["React", "Node.js", "AWS"],
          recentNews: "Series B funding announced",
        },
        confidence: 0.92,
      };
    case "write_email":
      return {
        subject: `Re: ${task.input.subject || "Quick question"}`,
        body: `Hi ${task.input.name || "there"},\n\nI noticed ${task.input.observation || "your company"} and thought there might be a great opportunity to connect.\n\nWould you be open to a quick 15-minute call this week?\n\nBest regards`,
        variants: [
          "Variant A: Direct approach",
          "Variant B: Value-first approach",
          "Variant C: Social proof approach",
        ],
      };
    case "analyze_performance":
      return {
        summary: "Performance analysis completed",
        metrics: {
          emailOpenRate: 42.5,
          clickRate: 12.3,
          responseRate: 8.7,
          conversionRate: 3.2,
        },
        insights: [
          "Emails sent on Tuesday morning have 15% higher open rates",
          "Subject lines with numbers perform 22% better",
          "Follow-up emails increase response rate by 35%",
        ],
        recommendations: [
          "Schedule more campaigns for Tuesday 9-11 AM",
          "Add numbers to subject lines",
          "Implement 3-touch follow-up sequence",
        ],
      };
    case "generate_report":
      return {
        title: `Daily Report - ${new Date().toLocaleDateString()}`,
        sections: [
          { name: "Leads", stats: { new: 45, qualified: 32, converted: 8 } },
          { name: "Emails", stats: { sent: 1200, opened: 510, clicked: 148 } },
          { name: "Revenue", stats: { mrr: 125000, newCustomers: 5 } },
        ],
      };
    case "qualify_lead":
      return {
        qualified: true,
        score: 78,
        reasons: [
          "Company size matches ICP (500+ employees)",
          "Visited pricing page multiple times",
          "Downloaded case study",
        ],
        recommendation: "High priority - schedule discovery call",
        nextAction: "Send personalized outreach email",
      };
    default:
      return { summary: "Task completed successfully", result: "OK" };
  }
}

export function getTasks(filters = {}) {
  let tasks = loadCrewData().tasks;

  if (filters.status) {
    tasks = tasks.filter((t) => t.status === filters.status);
  }
  if (filters.agentId) {
    tasks = tasks.filter((t) => t.agentId === filters.agentId);
  }
  if (filters.priority) {
    tasks = tasks.filter((t) => t.priority === filters.priority);
  }

  return tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getTask(id) {
  return loadCrewData().tasks.find((t) => t.id === id);
}

export function deleteTask(id) {
  const data = loadCrewData();
  data.tasks = data.tasks.filter((t) => t.id !== id);
  saveCrewData(data);
  return true;
}

export function createWorkflow(workflowData) {
  const data = loadCrewData();

  const workflow = {
    id: uuidv4(),
    name: workflowData.name,
    description: workflowData.description || "",
    tasks: workflowData.tasks || [],
    trigger: workflowData.trigger || { type: "manual" },
    schedule: workflowData.schedule || null,
    status: "active",
    runs: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.workflows.push(workflow);
  saveCrewData(data);
  return workflow;
}

export function runWorkflow(workflowId, context = {}) {
  const data = loadCrewData();
  const workflow = data.workflows.find((w) => w.id === workflowId);
  if (!workflow) return null;

  const run = {
    id: uuidv4(),
    workflowId,
    status: "running",
    startedAt: new Date().toISOString(),
    completedAt: null,
    results: [],
    context,
  };

  workflow.runs.push(run);
  saveCrewData(data);

  for (const taskConfig of workflow.tasks) {
    const task = createTask({
      ...taskConfig,
      input: { ...taskConfig.input, ...context },
    });
    const result = executeTask(task.id);
    run.results.push({
      taskId: task.id,
      taskName: task.name,
      output: result?.output || null,
      status: result?.status || "failed",
    });
  }

  run.status = "completed";
  run.completedAt = new Date().toISOString();
  saveCrewData(data);

  return run;
}

export function getWorkflows() {
  return loadCrewData().workflows;
}

export function getWorkflow(id) {
  return loadCrewData().workflows.find((w) => w.id === id);
}

export function deleteWorkflow(id) {
  const data = loadCrewData();
  data.workflows = data.workflows.filter((w) => w.id !== id);
  saveCrewData(data);
  return true;
}

export function getAgentStats() {
  const data = loadCrewData();
  const agents = data.agents;
  const tasks = data.tasks;

  return {
    totalAgents: agents.length,
    activeAgents: agents.filter((a) => a.status === "active").length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t) => t.status === "completed").length,
    failedTasks: tasks.filter((t) => t.status === "failed").length,
    pendingTasks: tasks.filter((t) => t.status === "pending").length,
    avgCompletionTime: calculateAvgCompletionTime(tasks),
    topAgents: agents
      .sort((a, b) => b.tasksCompleted - a.tasksCompleted)
      .slice(0, 5),
  };
}

function calculateAvgCompletionTime(tasks) {
  const completed = tasks.filter((t) => t.completedAt && t.createdAt);
  if (completed.length === 0) return 0;

  let totalMs = 0;
  for (const task of completed) {
    totalMs += new Date(task.completedAt) - new Date(task.createdAt);
  }

  return Math.round(totalMs / completed.length / 1000);
}

export function getScheduledTasks() {
  return loadCrewData().tasks.filter(
    (t) =>
      t.status === "pending" &&
      t.scheduledFor &&
      new Date(t.scheduledFor) <= new Date(),
  );
}

export function processScheduledTasks() {
  const dueTasks = getScheduledTasks();
  const results = [];

  for (const task of dueTasks) {
    const result = executeTask(task.id);
    results.push(result);
  }

  return results;
}
