import React, { useState, useEffect } from "react";

const DEFAULT_STEPS = [
  {
    type: "email",
    subject: "Introduction",
    body: "Hi {{firstName}},\n\nI wanted to reach out...",
    delayDays: 0,
    delayHours: 0,
  },
  {
    type: "email",
    subject: "Following up",
    body: "Hi {{firstName}},\n\nJust wanted to follow up...",
    delayDays: 2,
    delayHours: 0,
  },
  {
    type: "email",
    subject: "Final follow-up",
    body: "Hi {{firstName}},\n\nI'll leave you alone after this...",
    delayDays: 5,
    delayHours: 0,
  },
];

export default function Sequences() {
  const [sequences, setSequences] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    steps: DEFAULT_STEPS,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSequences();
  }, []);

  const fetchSequences = async () => {
    try {
      const res = await fetch("/api/sequences");
      const data = await res.json();
      setSequences(data);
    } catch (error) {
      console.error("Failed to fetch sequences:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/sequences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchSequences();
        setShowForm(false);
        setFormData({ name: "", description: "", steps: DEFAULT_STEPS });
      }
    } catch (error) {
      console.error("Failed to create sequence:", error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this sequence?")) {
      try {
        await fetch(`/api/sequences/${id}`, { method: "DELETE" });
        fetchSequences();
      } catch (error) {
        console.error("Failed to delete sequence:", error);
      }
    }
  };

  const updateStep = (index, field, value) => {
    const newSteps = [...formData.steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setFormData({ ...formData, steps: newSteps });
  };

  const addStep = () => {
    setFormData({
      ...formData,
      steps: [
        ...formData.steps,
        { type: "email", subject: "", body: "", delayDays: 1, delayHours: 0 },
      ],
    });
  };

  const removeStep = (index) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index),
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Email Sequences</h1>
          <p className="text-slate-500">
            Automated multi-step outreach campaigns
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          Create Sequence
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : sequences.length === 0 ? (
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
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
          <p className="text-slate-500 mb-4">No sequences yet</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Your First Sequence
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sequences.map((seq) => (
            <div key={seq.id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{seq.name}</h3>
                  <p className="text-sm text-slate-500">
                    {seq.steps?.length || 0} steps
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    seq.status === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {seq.status}
                </span>
              </div>

              {seq.stats && (
                <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                  <div className="bg-slate-50 rounded p-2">
                    <div className="text-lg font-bold text-primary">
                      {seq.stats.active || 0}
                    </div>
                    <div className="text-xs text-slate-500">Active</div>
                  </div>
                  <div className="bg-slate-50 rounded p-2">
                    <div className="text-lg font-bold text-emerald-500">
                      {seq.stats.completed || 0}
                    </div>
                    <div className="text-xs text-slate-500">Done</div>
                  </div>
                  <div className="bg-slate-50 rounded p-2">
                    <div className="text-lg font-bold text-amber-500">
                      {seq.stats.paused || 0}
                    </div>
                    <div className="text-xs text-slate-500">Paused</div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => handleDelete(seq.id)}
                  className="btn btn-secondary text-sm flex-1"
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
            <h2 className="text-xl font-bold mb-4">Create Email Sequence</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Sequence Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="input"
                  placeholder="e.g., Follow-up Sequence"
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
                  placeholder="Brief description..."
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-slate-700">
                    Steps
                  </label>
                  <button
                    type="button"
                    onClick={addStep}
                    className="text-sm text-primary hover:underline"
                  >
                    + Add Step
                  </button>
                </div>

                <div className="space-y-4 max-h-64 overflow-y-auto">
                  {formData.steps.map((step, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">
                          Step {index + 1}
                        </span>
                        {formData.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStep(index)}
                            className="text-red-500 text-sm"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={step.subject}
                        onChange={(e) =>
                          updateStep(index, "subject", e.target.value)
                        }
                        className="input mb-2"
                        placeholder="Email subject"
                      />
                      <textarea
                        value={step.body}
                        onChange={(e) =>
                          updateStep(index, "body", e.target.value)
                        }
                        className="input text-sm"
                        rows={3}
                        placeholder="Email body..."
                      />
                      <div className="flex gap-2 mt-2">
                        <input
                          type="number"
                          value={step.delayDays}
                          onChange={(e) =>
                            updateStep(
                              index,
                              "delayDays",
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="input w-20"
                          placeholder="Days"
                          min="0"
                        />
                        <span className="text-sm text-slate-500 self-center">
                          days after previous step
                        </span>
                      </div>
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
                  Create Sequence
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
