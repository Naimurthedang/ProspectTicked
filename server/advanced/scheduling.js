import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/scheduling.json";

function loadSchedulingData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { appointments: [], availability: [], eventTypes: [] };
}

function saveSchedulingData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export const DEFAULT_EVENT_TYPES = [
  {
    id: "discovery-call",
    name: "Discovery Call",
    duration: 30,
    description: "Initial consultation to understand your needs",
    color: "#6366f1",
    location: "video",
  },
  {
    id: "demo",
    name: "Product Demo",
    duration: 45,
    description: "Walkthrough of our product features",
    color: "#10b981",
    location: "video",
  },
  {
    id: "consultation",
    name: "Strategy Consultation",
    duration: 60,
    description: "In-depth strategy session",
    color: "#f59e0b",
    location: "video",
  },
  {
    id: "onboarding",
    name: "Onboarding Call",
    duration: 30,
    description: "Welcome and setup assistance",
    color: "#8b5cf6",
    location: "video",
  },
];

export function createAppointment(appointmentData) {
  const data = loadSchedulingData();

  const appointment = {
    id: uuidv4(),
    eventTypeId: appointmentData.eventTypeId,
    title: appointmentData.title,
    description: appointmentData.description || "",
    startTime: appointmentData.startTime,
    endTime: appointmentData.endTime,
    timezone: appointmentData.timezone || "UTC",
    status: "confirmed",
    host: appointmentData.host || "You",
    hostEmail: appointmentData.hostEmail || "",
    guestName: appointmentData.guestName,
    guestEmail: appointmentData.guestEmail,
    guestPhone: appointmentData.guestPhone || "",
    guestCompany: appointmentData.guestCompany || "",
    location: appointmentData.location || "video",
    meetingUrl: appointmentData.meetingUrl || "",
    notes: appointmentData.notes || "",
    reminders: appointmentData.reminders || [15, 60],
    leadId: appointmentData.leadId || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    cancelledAt: null,
    rescheduledFrom: null,
  };

  data.appointments.push(appointment);
  saveSchedulingData(data);
  return appointment;
}

export function updateAppointment(id, updates) {
  const data = loadSchedulingData();
  const index = data.appointments.findIndex((a) => a.id === id);
  if (index === -1) return null;

  data.appointments[index] = {
    ...data.appointments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  saveSchedulingData(data);
  return data.appointments[index];
}

export function getAppointments(filters = {}) {
  let appointments = loadSchedulingData().appointments;

  if (filters.status) {
    appointments = appointments.filter((a) => a.status === filters.status);
  }
  if (filters.date) {
    const targetDate = new Date(filters.date).toDateString();
    appointments = appointments.filter(
      (a) => new Date(a.startTime).toDateString() === targetDate,
    );
  }
  if (filters.fromDate) {
    appointments = appointments.filter(
      (a) => new Date(a.startTime) >= new Date(filters.fromDate),
    );
  }
  if (filters.toDate) {
    appointments = appointments.filter(
      (a) => new Date(a.startTime) <= new Date(filters.toDate),
    );
  }
  if (filters.host) {
    appointments = appointments.filter((a) => a.host === filters.host);
  }

  return appointments.sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime),
  );
}

export function getAppointment(id) {
  return loadSchedulingData().appointments.find((a) => a.id === id);
}

export function cancelAppointment(id, reason = "") {
  return updateAppointment(id, {
    status: "cancelled",
    cancelledAt: new Date().toISOString(),
    cancellationReason: reason,
  });
}

export function rescheduleAppointment(id, newStartTime, newEndTime) {
  const data = loadSchedulingData();
  const appointment = data.appointments.find((a) => a.id === id);
  if (!appointment) return null;

  const oldStartTime = appointment.startTime;

  appointment.rescheduledFrom = oldStartTime;
  appointment.startTime = newStartTime;
  appointment.endTime = newEndTime;
  appointment.status = "rescheduled";
  appointment.updatedAt = new Date().toISOString();

  saveSchedulingData(data);
  return appointment;
}

export function getAvailableSlots(date, duration, timezone = "UTC") {
  const appointments = loadSchedulingData().appointments.filter(
    (a) =>
      a.status !== "cancelled" &&
      new Date(a.startTime).toDateString() === new Date(date).toDateString(),
  );

  const defaultWorkingHours = {
    start: "09:00",
    end: "17:00",
  };

  const slots = [];
  const [startHour, startMin] = defaultWorkingHours.start
    .split(":")
    .map(Number);
  const [endHour, endMin] = defaultWorkingHours.end.split(":").map(Number);

  const dayStart = new Date(date);
  dayStart.setHours(startHour, startMin, 0, 0);

  const dayEnd = new Date(date);
  dayEnd.setHours(endHour, endMin, 0, 0);

  let currentSlot = new Date(dayStart);

  while (currentSlot < dayEnd) {
    const slotEnd = new Date(currentSlot.getTime() + duration * 60000);

    if (slotEnd > dayEnd) break;

    const conflicting = appointments.find((a) => {
      const aptStart = new Date(a.startTime);
      const aptEnd = new Date(a.endTime);
      return (
        (currentSlot >= aptStart && currentSlot < aptEnd) ||
        (slotEnd > aptStart && slotEnd <= aptEnd) ||
        (currentSlot <= aptStart && slotEnd >= aptEnd)
      );
    });

    if (!conflicting) {
      slots.push({
        startTime: currentSlot.toISOString(),
        endTime: slotEnd.toISOString(),
        available: true,
      });
    }

    currentSlot = new Date(currentSlot.getTime() + 30 * 60000);
  }

  return slots;
}

export function getUpcomingAppointments(limit = 5) {
  const now = new Date();
  return loadSchedulingData()
    .appointments.filter(
      (a) => new Date(a.startTime) > now && a.status !== "cancelled",
    )
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    .slice(0, limit);
}

export function addAvailability(availabilityData) {
  const data = loadSchedulingData();

  const availability = {
    id: uuidv4(),
    ...availabilityData,
    createdAt: new Date().toISOString(),
  };

  data.availability.push(availability);
  saveSchedulingData(data);
  return availability;
}

export function getEventTypes() {
  const data = loadSchedulingData();
  if (data.eventTypes.length === 0) {
    data.eventTypes = DEFAULT_EVENT_TYPES;
    saveSchedulingData(data);
  }
  return data.eventTypes;
}
