import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/tasks.json";

function loadTaskData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { tasks: [], subtasks: [], reminders: [] };
}

function saveTaskData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function createTask(taskData) {
  const data = loadTaskData();

  const task = {
    id: uuidv4(),
    title: taskData.title,
    description: taskData.description || "",
    status: "pending",
    priority: taskData.priority || "medium",
    dueDate: taskData.dueDate,
    dueTime: taskData.dueTime || "09:00",
    assignee: taskData.assignee || "You",
    leadId: taskData.leadId || null,
    dealId: taskData.dealId || null,
    tags: taskData.tags || [],
    subtasks: [],
    recurring: taskData.recurring || null,
    reminder: taskData.reminder || { enabled: true, minutesBefore: 30 },
    completedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.tasks.push(task);
  saveTaskData(data);
  return task;
}

export function updateTask(id, updates) {
  const data = loadTaskData();
  const index = data.tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  data.tasks[index] = {
    ...data.tasks[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  saveTaskData(data);
  return data.tasks[index];
}

export function getTasks(filters = {}) {
  let tasks = loadTaskData().tasks;

  if (filters.status) {
    if (filters.status === "completed") {
      tasks = tasks.filter((t) => t.status === "completed");
    } else {
      tasks = tasks.filter((t) => t.status !== "completed");
    }
  }
  if (filters.priority) {
    tasks = tasks.filter((t) => t.priority === filters.priority);
  }
  if (filters.assignee) {
    tasks = tasks.filter((t) => t.assignee === filters.assignee);
  }
  if (filters.overdue) {
    const now = new Date();
    tasks = tasks.filter(
      (t) => t.status !== "completed" && t.dueDate && new Date(t.dueDate) < now,
    );
  }
  if (filters.dueToday) {
    const today = new Date().toDateString();
    tasks = tasks.filter(
      (t) =>
        t.status !== "completed" &&
        t.dueDate &&
        new Date(t.dueDate).toDateString() === today,
    );
  }
  if (filters.leadId) {
    tasks = tasks.filter((t) => t.leadId === filters.leadId);
  }
  if (filters.dealId) {
    tasks = tasks.filter((t) => t.dealId === filters.dealId);
  }

  return tasks.sort((a, b) => {
    if (a.priority !== b.priority) {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    }
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

export function completeTask(id) {
  return updateTask(id, {
    status: "completed",
    completedAt: new Date().toISOString(),
  });
}

export function reopenTask(id) {
  return updateTask(id, {
    status: "pending",
    completedAt: null,
  });
}

export function deleteTask(id) {
  const data = loadTaskData();
  data.tasks = data.tasks.filter((t) => t.id !== id);
  data.subtasks = data.subtasks.filter((s) => s.taskId !== id);
  saveTaskData(data);
  return true;
}

export function addSubtask(taskId, subtaskData) {
  const data = loadTaskData();
  const task = data.tasks.find((t) => t.id === taskId);
  if (!task) return null;

  const subtask = {
    id: uuidv4(),
    taskId,
    title: subtaskData.title,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  data.subtasks.push(subtask);
  task.subtasks.push(subtask.id);
  saveTaskData(data);
  return subtask;
}

export function toggleSubtask(subtaskId) {
  const data = loadTaskData();
  const subtask = data.subtasks.find((s) => s.id === subtaskId);
  if (!subtask) return null;

  subtask.completed = !subtask.completed;
  saveTaskData(data);
  return subtask;
}

export function getTaskStats() {
  const tasks = loadTaskData().tasks;
  const now = new Date();

  const pending = tasks.filter((t) => t.status === "pending");
  const completed = tasks.filter((t) => t.status === "completed");
  const overdue = pending.filter((t) => t.dueDate && new Date(t.dueDate) < now);
  const dueToday = pending.filter((t) => {
    if (!t.dueDate) return false;
    return new Date(t.dueDate).toDateString() === now.toDateString();
  });

  const highPriority = pending.filter((t) => t.priority === "high");

  const completionRate =
    tasks.length > 0 ? ((completed.length / tasks.length) * 100).toFixed(1) : 0;

  return {
    total: tasks.length,
    pending: pending.length,
    completed: completed.length,
    overdue: overdue.length,
    dueToday: dueToday.length,
    highPriority: highPriority.length,
    completionRate,
    avgCompletionTime: calculateAvgCompletionTime(tasks),
  };
}

function calculateAvgCompletionTime(tasks) {
  const completedWithDates = tasks.filter((t) => t.completedAt && t.createdAt);

  if (completedWithDates.length === 0) return 0;

  let totalHours = 0;
  for (const task of completedWithDates) {
    const created = new Date(task.createdAt);
    const completed = new Date(task.completedAt);
    totalHours += (completed - created) / (1000 * 60 * 60);
  }

  return Math.round(totalHours / completedWithDates.length);
}

export function getUpcomingReminders() {
  const tasks = loadTaskData().tasks;
  const now = new Date();
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);

  return tasks
    .filter(
      (t) =>
        t.status !== "completed" &&
        t.reminder?.enabled &&
        t.dueDate &&
        t.dueTime,
    )
    .map((t) => {
      const dueDateTime = new Date(`${t.dueDate}T${t.dueTime}`);
      const reminderTime = new Date(
        dueDateTime.getTime() - (t.reminder.minutesBefore || 30) * 60000,
      );

      return {
        ...t,
        reminderTime: reminderTime.toISOString(),
        isDue: now >= dueDateTime,
        isReminderDue: now >= reminderTime && now < dueDateTime,
      };
    })
    .filter((t) => t.isReminderDue || t.isDue)
    .slice(0, 10);
}
