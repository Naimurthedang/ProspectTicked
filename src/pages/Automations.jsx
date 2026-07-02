import React, { useState, useEffect } from "react";

export default function Automations() {
  const [automations, setAutomations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    trigger: "manual",
    actions: [{ type: "add_tag", tag: "" }],
    schedule: { enabled: false, type: "daily" },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAutomations();
  }, []);

  const fetchAutomations = async () => {
    try {
      const res = await fetch("/api/automations");
      const data = await res.json();
      setAutomations(data);
    } catch (error) {
      console.error("Failed to fetch automations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchAutomations();
        setShowForm(false);
      }
    } catch (error) {
      console.error("Failed to create automation:", error);
    }
  };

  const runAutomation = async (id) => {
    try {
      await fetch(`/api/automations/${id}/run`, { method: "POST" });
      alert("Automation triggered successfully");
    } catch (error) {
      console.error("Failed to run automation:", error);
    }
  };

  const deleteAutomation = async (id) => {
    if (confirm("Delete this automation?")) {
      try {
        await fetch(`/api/automations/${id}`, { method: "DELETE" });
        fetchAutomations();
      } catch (error) {
        console.error("Failed to delete:", error);
      }
    }
  };

  const updateAction = (index, field, value) => {
    const newActions = [...formData.actions];
    newActions[index] = { ...newActions[index], [field]: value };
    setFormData({ ...formData, actions: newActions });
  };

  const addAction = () => {
    setFormData({
      ...formData,
      actions: [
        ...formData.actions,
        { type: "update_lead", status: "contacted" },
      ],
    });
  };

  const removeAction = (index) => {
    setFormData({
      ...formData,
      actions: formData.actions.filter((_, i) => i !== index),
    });
  };

  const actionTypes = [
    { value: "add_tag", label: "Add Tag" },
    { value: "remove_tag", label: "Remove Tag" },
    { value: "change_status", label: "Change Status" },
    { value: "enroll_sequence", label: "Enroll in Sequence" },
    { value: "send_email", label: "Send Email" },
    { value: "webhook", label: "Webhook" },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Automations</h1>
          <p className="text-slate-500">Workflow rules and triggers</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          Create Automation
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : automations.length === 0 ? (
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
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <p className="text-slate-500 mb-4">No automations yet</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Your First Automation
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {automations.map((auto) => (
            <div key={auto.id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{auto.name}</h3>
                  <p className="text-sm text-slate-500">
                    {auto.description || "No description"}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    auto.status === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {auto.status}
                </span>
              </div>

              <div className="bg-slate-50 rounded-lg p-3 mb-4">
                <div className="text-xs text-slate-500 mb-1">
                  Actions ({auto.actions?.length || 0})
                </div>
                <div className="text-sm">
                  {auto.actions?.map((a, i) => (
                    <span
                      key={i}
                      className="inline-block bg-white px-2 py-1 rounded mr-1 mb-1 text-xs"
                    >
                      {a.type.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => runAutomation(auto.id)}
                  className="btn btn-secondary text-sm flex-1"
                >
                  Run Now
                </button>
                <button
                  onClick={() => deleteAutomation(auto.id)}
                  className="btn btn-danger text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create Automation</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="e.g., Auto-qualify hot leads"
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
                  rows={2}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-slate-700">
                    Actions
                  </label>
                  <button
                    type="button"
                    onClick={addAction}
                    className="text-sm text-primary hover:underline"
                  >
                    + Add Action
                  </button>
                </div>

                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {formData.actions.map((action, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <select
                        value={action.type}
                        onChange={(e) =>
                          updateAction(index, "type", e.target.value)
                        }
                        className="input flex-1"
                      >
                        {actionTypes.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      {formData.actions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAction(index)}
                          className="text-red-500"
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
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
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
                  Create Automation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
