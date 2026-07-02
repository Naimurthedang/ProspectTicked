import React, { useState, useEffect } from "react";

const STATUS_STYLES = {
  confirmed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-slate-100 text-slate-700",
  rescheduled: "bg-amber-100 text-amber-700",
};

export default function Scheduling() {
  const [appointments, setAppointments] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(new Date());
  const [formData, setFormData] = useState({
    eventTypeId: "discovery-call",
    title: "",
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    guestCompany: "",
    startTime: "",
    endTime: "",
    notes: "",
  });

  useEffect(() => {
    fetchAppointments();
    fetchEventTypes();
  }, [viewDate]);

  const fetchAppointments = async () => {
    try {
      const res = await fetch("/api/scheduling/appointments");
      const data = await res.json();
      setAppointments(data || []);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventTypes = async () => {
    try {
      const res = await fetch("/api/scheduling/event-types");
      const data = await res.json();
      setEventTypes(data || []);
    } catch (error) {
      console.error("Failed to fetch event types:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const eventType = eventTypes.find((et) => et.id === formData.eventTypeId);
      const startTime = new Date(formData.startTime);
      const endTime = new Date(
        startTime.getTime() + (eventType?.duration || 30) * 60000,
      );

      const res = await fetch("/api/scheduling/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          endTime: endTime.toISOString(),
          title:
            formData.title || `${eventType?.name} with ${formData.guestName}`,
        }),
      });
      if (res.ok) {
        fetchAppointments();
        setShowForm(false);
        setFormData({
          eventTypeId: "discovery-call",
          title: "",
          guestName: "",
          guestEmail: "",
          guestPhone: "",
          guestCompany: "",
          startTime: "",
          endTime: "",
          notes: "",
        });
      }
    } catch (error) {
      console.error("Failed to create appointment:", error);
    }
  };

  const handleCancel = async (id) => {
    if (confirm("Cancel this appointment?")) {
      try {
        await fetch(`/api/scheduling/appointments/${id}/cancel`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: "Cancelled by host" }),
        });
        fetchAppointments();
        setSelectedAppointment(null);
      } catch (error) {
        console.error("Failed to cancel appointment:", error);
      }
    }
  };

  const handleReschedule = async (id) => {
    const newTime = prompt("Enter new date and time (YYYY-MM-DDTHH:MM):");
    if (!newTime) return;

    try {
      const eventType = eventTypes.find(
        (et) => et.id === selectedAppointment?.eventTypeId,
      );
      const startTime = new Date(newTime);
      const endTime = new Date(
        startTime.getTime() + (eventType?.duration || 30) * 60000,
      );

      await fetch(`/api/scheduling/appointments/${id}/reschedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStartTime: startTime.toISOString(),
          newEndTime: endTime.toISOString(),
        }),
      });
      fetchAppointments();
      setSelectedAppointment(null);
    } catch (error) {
      console.error("Failed to reschedule:", error);
    }
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const getAppointmentsForDate = (date) => {
    if (!date) return [];
    return appointments.filter(
      (a) =>
        new Date(a.startTime).toDateString() === date.toDateString() &&
        a.status !== "cancelled",
    );
  };

  const selectedDate = getDaysInMonth(viewDate);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Scheduling</h1>
          <p className="text-slate-500">Manage appointments and availability</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          New Appointment
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {viewDate.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={prevMonth}
                  className="p-2 hover:bg-slate-100 rounded"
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
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  onClick={nextMonth}
                  className="p-2 hover:bg-slate-100 rounded"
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-slate-500 py-2"
                >
                  {day}
                </div>
              ))}
              {selectedDate.map((date, idx) => {
                const dayAppointments = date
                  ? getAppointmentsForDate(date)
                  : [];
                const isToday =
                  date?.toDateString() === new Date().toDateString();

                return (
                  <div
                    key={idx}
                    className={`min-h-20 border rounded p-1 ${
                      !date
                        ? "bg-slate-50"
                        : isToday
                          ? "bg-primary/5 border-primary"
                          : ""
                    }`}
                  >
                    {date && (
                      <>
                        <div
                          className={`text-sm font-medium mb-1 ${
                            isToday ? "text-primary" : "text-slate-700"
                          }`}
                        >
                          {date.getDate()}
                        </div>
                        <div className="space-y-1">
                          {dayAppointments.slice(0, 2).map((apt) => (
                            <div
                              key={apt.id}
                              onClick={() => setSelectedAppointment(apt)}
                              className="text-xs p-1 bg-primary/10 text-primary rounded truncate cursor-pointer hover:bg-primary/20"
                            >
                              {formatTime(apt.startTime)}
                            </div>
                          ))}
                          {dayAppointments.length > 2 && (
                            <div className="text-xs text-slate-500">
                              +{dayAppointments.length - 2} more
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">
              Upcoming Appointments
            </h2>
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                No upcoming appointments
              </div>
            ) : (
              <div className="space-y-3">
                {appointments
                  .filter(
                    (a) =>
                      new Date(a.startTime) > new Date() &&
                      a.status !== "cancelled",
                  )
                  .slice(0, 5)
                  .map((apt) => (
                    <div
                      key={apt.id}
                      onClick={() => setSelectedAppointment(apt)}
                      className="p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-sm">{apt.title}</div>
                          <div className="text-xs text-slate-500 mt-1">
                            {formatDate(apt.startTime)} at{" "}
                            {formatTime(apt.startTime)}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            STATUS_STYLES[apt.status] || STATUS_STYLES.confirmed
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>
                      {apt.guestName && (
                        <div className="text-xs text-slate-500 mt-2">
                          with {apt.guestName}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="card mt-4">
            <h2 className="text-lg font-semibold mb-4">Event Types</h2>
            <div className="space-y-2">
              {eventTypes.map((et) => (
                <div
                  key={et.id}
                  className="flex items-center gap-3 p-2 rounded hover:bg-slate-50"
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: et.color }}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{et.name}</div>
                    <div className="text-xs text-slate-500">
                      {et.duration} min
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Schedule Appointment</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Event Type
                </label>
                <select
                  value={formData.eventTypeId}
                  onChange={(e) =>
                    setFormData({ ...formData, eventTypeId: e.target.value })
                  }
                  className="input"
                >
                  {eventTypes.map((et) => (
                    <option key={et.id} value={et.id}>
                      {et.name} ({et.duration} min)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Guest Name
                </label>
                <input
                  type="text"
                  value={formData.guestName}
                  onChange={(e) =>
                    setFormData({ ...formData, guestName: e.target.value })
                  }
                  className="input"
                  placeholder="John Smith"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Guest Email
                  </label>
                  <input
                    type="email"
                    value={formData.guestEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, guestEmail: e.target.value })
                    }
                    className="input"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Guest Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.guestPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, guestPhone: e.target.value })
                    }
                    className="input"
                    placeholder="+1 555 123 4567"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Guest Company
                </label>
                <input
                  type="text"
                  value={formData.guestCompany}
                  onChange={(e) =>
                    setFormData({ ...formData, guestCompany: e.target.value })
                  }
                  className="input"
                  placeholder="Company name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={(e) =>
                    setFormData({ ...formData, startTime: e.target.value })
                  }
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="input"
                  rows={3}
                  placeholder="Additional notes..."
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
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAppointment && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >
          <div className="modal max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold">{selectedAppointment.title}</h2>
              <button
                onClick={() => setSelectedAppointment(null)}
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
                <p className="flex items-center gap-2 mt-1">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      STATUS_STYLES[selectedAppointment.status] ||
                      STATUS_STYLES.confirmed
                    }`}
                  >
                    {selectedAppointment.status}
                  </span>
                </p>
              </div>

              <div>
                <span className="text-sm text-slate-500">Date & Time</span>
                <p className="font-medium">
                  {new Date(selectedAppointment.startTime).toLocaleDateString(
                    "en-US",
                    {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    },
                  )}
                </p>
                <p className="text-slate-600">
                  {formatTime(selectedAppointment.startTime)} -{" "}
                  {formatTime(selectedAppointment.endTime)}
                </p>
              </div>

              <div>
                <span className="text-sm text-slate-500">Guest</span>
                <p className="font-medium">{selectedAppointment.guestName}</p>
                <p className="text-slate-600">
                  {selectedAppointment.guestEmail}
                </p>
                {selectedAppointment.guestCompany && (
                  <p className="text-slate-600">
                    {selectedAppointment.guestCompany}
                  </p>
                )}
              </div>

              {selectedAppointment.notes && (
                <div>
                  <span className="text-sm text-slate-500">Notes</span>
                  <p className="text-slate-700">{selectedAppointment.notes}</p>
                </div>
              )}

              {selectedAppointment.status !== "cancelled" &&
                selectedAppointment.status !== "completed" && (
                  <div className="flex gap-3 pt-4 border-t">
                    <button
                      onClick={() => handleReschedule(selectedAppointment.id)}
                      className="btn btn-secondary flex-1"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleCancel(selectedAppointment.id)}
                      className="btn btn-secondary flex-1 text-red-600"
                    >
                      Cancel
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
