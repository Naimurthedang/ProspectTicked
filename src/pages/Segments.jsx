import React, { useState, useEffect } from "react";

export default function Segments() {
  const [segments, setSegments] = useState([]);
  const [fields, setFields] = useState([]);
  const [operators, setOperators] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    rules: [],
    logic: "and",
    color: "#6366f1",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSegments();
    fetchFields();
  }, []);

  const fetchSegments = async () => {
    try {
      const res = await fetch("/api/marketing/segments");
      const data = await res.json();
      setSegments(data);
    } catch (error) {
      console.error("Failed to fetch segments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFields = async () => {
    try {
      const res = await fetch("/api/marketing/segments/fields");
      const data = await res.json();
      setFields(data.fields);
      setOperators(data.operators);
    } catch (error) {
      console.error("Failed to fetch fields:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/marketing/segments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchSegments();
        setShowForm(false);
        setFormData({
          name: "",
          description: "",
          rules: [],
          logic: "and",
          color: "#6366f1",
        });
      }
    } catch (error) {
      console.error("Failed to create segment:", error);
    }
  };

  const addRule = () => {
    setFormData({
      ...formData,
      rules: [
        ...formData.rules,
        { field: "score", operator: "greater_than", value: "" },
      ],
    });
  };

  const updateRule = (index, field, value) => {
    const newRules = [...formData.rules];
    newRules[index] = { ...newRules[index], [field]: value };
    setFormData({ ...formData, rules: newRules });
  };

  const removeRule = (index) => {
    setFormData({
      ...formData,
      rules: formData.rules.filter((_, i) => i !== index),
    });
  };

  const deleteSegment = async (id) => {
    if (confirm("Delete this segment?")) {
      try {
        await fetch(`/api/marketing/segments/${id}`, { method: "DELETE" });
        fetchSegments();
      } catch (error) {
        console.error("Failed to delete:", error);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Segments</h1>
          <p className="text-slate-500">
            Dynamic lead groupings based on rules
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          Create Segment
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : segments.length === 0 ? (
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
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <p className="text-slate-500 mb-4">No segments yet</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Your First Segment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {segments.map((segment) => (
            <div key={segment.id} className="card">
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: segment.color }}
                ></div>
                <div className="flex-1">
                  <h3 className="font-semibold">{segment.name}</h3>
                  <p className="text-sm text-slate-500">
                    {segment.rules?.length || 0} rules
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-3 mb-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">
                    {segment.leadCount}
                  </div>
                  <div className="text-xs text-slate-500">matching leads</div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => deleteSegment(segment.id)}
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
            <h2 className="text-xl font-bold mb-4">Create Segment</h2>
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
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Logic
                </label>
                <select
                  value={formData.logic}
                  onChange={(e) =>
                    setFormData({ ...formData, logic: e.target.value })
                  }
                  className="input w-auto"
                >
                  <option value="and">Match ALL rules</option>
                  <option value="or">Match ANY rule</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-slate-700">
                    Rules
                  </label>
                  <button
                    type="button"
                    onClick={addRule}
                    className="text-sm text-primary hover:underline"
                  >
                    + Add Rule
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {formData.rules.map((rule, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <select
                        value={rule.field}
                        onChange={(e) =>
                          updateRule(index, "field", e.target.value)
                        }
                        className="input flex-1"
                      >
                        {fields.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={rule.operator}
                        onChange={(e) =>
                          updateRule(index, "operator", e.target.value)
                        }
                        className="input flex-1"
                      >
                        {operators.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      {rule.operator !== "is_empty" &&
                        rule.operator !== "is_not_empty" && (
                          <input
                            type="text"
                            value={rule.value}
                            onChange={(e) =>
                              updateRule(index, "value", e.target.value)
                            }
                            className="input w-32"
                            placeholder="Value"
                          />
                        )}
                      <button
                        type="button"
                        onClick={() => removeRule(index)}
                        className="text-red-500"
                      >
                        ×
                      </button>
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
