import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/events.json";

function loadEventData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { events: [], registrations: [], reminders: [] };
}

function saveEventData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function createEvent(eventData) {
  const data = loadEventData();

  const event = {
    id: uuidv4(),
    title: eventData.title,
    description: eventData.description || "",
    type: eventData.type || "webinar",
    startDate: eventData.startDate,
    endDate: eventData.endDate || eventData.startDate,
    timezone: eventData.timezone || "UTC",
    location: eventData.location || "",
    meetingUrl: eventData.meetingUrl || "",
    maxAttendees: eventData.maxAttendees || null,
    registrationRequired: eventData.registrationRequired !== false,
    reminderDays: eventData.reminderDays || [1, 3, 7],
    status: "draft",
    registrationCount: 0,
    attendeeList: [],
    analytics: {
      views: 0,
      registrations: 0,
      attended: 0,
      noShow: 0,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.events.push(event);
  saveEventData(data);
  return event;
}

export function updateEvent(id, updates) {
  const data = loadEventData();
  const index = data.events.findIndex((e) => e.id === id);
  if (index === -1) return null;

  data.events[index] = {
    ...data.events[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveEventData(data);
  return data.events[index];
}

export function getEvents(filters = {}) {
  let events = loadEventData().events;

  if (filters.status) {
    events = events.filter((e) => e.status === filters.status);
  }
  if (filters.type) {
    events = events.filter((e) => e.type === filters.type);
  }
  if (filters.upcoming) {
    events = events.filter((e) => new Date(e.startDate) > new Date());
  }

  return events.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
}

export function getEvent(id) {
  return loadEventData().events.find((e) => e.id === id);
}

export function deleteEvent(id) {
  const data = loadEventData();
  data.events = data.events.filter((e) => e.id !== id);
  saveEventData(data);
  return true;
}

export function publishEvent(id) {
  return updateEvent(id, { status: "published" });
}

export function cancelEvent(id) {
  return updateEvent(id, { status: "cancelled" });
}

export function registerForEvent(eventId, attendeeData) {
  const data = loadEventData();
  const event = data.events.find((e) => e.id === eventId);
  if (!event) return { error: "Event not found" };

  const existingRegistration = data.registrations.find(
    (r) => r.eventId === eventId && r.email === attendeeData.email,
  );
  if (existingRegistration) {
    return { error: "Already registered", registration: existingRegistration };
  }

  if (event.maxAttendees && event.registrationCount >= event.maxAttendees) {
    return { error: "Event is full" };
  }

  const registration = {
    id: uuidv4(),
    eventId,
    firstName: attendeeData.firstName,
    lastName: attendeeData.lastName,
    email: attendeeData.email,
    company: attendeeData.company || "",
    registeredAt: new Date().toISOString(),
    checkedIn: false,
    attended: false,
    feedbackSubmitted: false,
  };

  data.registrations.push(registration);
  event.registrationCount++;
  event.attendeeList.push(attendeeData.email);
  event.analytics.registrations++;

  saveEventData(data);
  return { success: true, registration };
}

export function getEventRegistrations(eventId) {
  return loadEventData().registrations.filter((r) => r.eventId === eventId);
}

export function checkInAttendee(eventId, email) {
  const data = loadEventData();
  const registration = data.registrations.find(
    (r) => r.eventId === eventId && r.email === email,
  );
  if (!registration) return null;

  registration.checkedIn = true;
  registration.attended = true;

  const event = data.events.find((e) => e.id === eventId);
  if (event) {
    event.analytics.attended++;
  }

  saveEventData(data);
  return registration;
}

export function getUpcomingReminders() {
  const data = loadEventData();
  const now = new Date();
  const reminders = [];

  for (const event of data.events) {
    if (event.status !== "published") continue;

    const eventDate = new Date(event.startDate);
    const registrations = data.registrations.filter(
      (r) => r.eventId === event.id && !r.attended,
    );

    for (const days of event.reminderDays) {
      const reminderDate = new Date(eventDate);
      reminderDate.setDate(reminderDate.getDate() - days);
      reminderDate.setHours(9, 0, 0, 0);

      if (
        reminderDate > now &&
        reminderDate.getTime() - now.getTime() < 24 * 60 * 60 * 1000
      ) {
        reminders.push({
          eventId: event.id,
          eventTitle: event.title,
          reminderDate: reminderDate.toISOString(),
          daysBefore: days,
          recipients: registrations,
        });
      }
    }
  }

  return reminders;
}

export function submitFeedback(eventId, email, feedback) {
  const data = loadEventData();
  const registration = data.registrations.find(
    (r) => r.eventId === eventId && r.email === email,
  );
  if (!registration) return null;

  registration.feedback = feedback;
  registration.feedbackSubmitted = true;

  saveEventData(data);
  return registration;
}

export function getEventAnalytics(eventId) {
  const event = getEvent(eventId);
  const registrations = getEventRegistrations(eventId);

  if (!event) return null;

  const attended = registrations.filter((r) => r.attended).length;
  const feedback = registrations.filter((r) => r.feedbackSubmitted).length;
  const avgRating =
    registrations
      .filter((r) => r.feedback?.rating)
      .reduce((sum, r) => sum + r.feedback.rating, 0) / (feedback || 1);

  return {
    event: {
      id: event.id,
      title: event.title,
      startDate: event.startDate,
      status: event.status,
    },
    metrics: {
      views: event.analytics.views,
      registrations: event.analytics.registrations,
      attended,
      noShow: event.analytics.noShow,
      attendanceRate:
        event.analytics.registrations > 0
          ? ((attended / event.analytics.registrations) * 100).toFixed(1)
          : 0,
      feedbackCount: feedback,
      averageRating: avgRating.toFixed(1),
    },
    timeline: generateEventTimeline(event),
  };
}

function generateEventTimeline(event) {
  const timeline = [];
  const eventDate = new Date(event.startDate);

  timeline.push({
    type: "created",
    date: event.createdAt,
    description: "Event created",
  });

  if (event.status === "published") {
    timeline.push({
      type: "published",
      date: event.updatedAt,
      description: "Event published",
    });
  }

  timeline.push({
    type: "event",
    date: event.startDate,
    description: "Event starts",
  });

  if (event.endDate) {
    timeline.push({
      type: "ended",
      date: event.endDate,
      description: "Event ended",
    });
  }

  return timeline;
}
