import React, { useState, useEffect } from "react";

export default function Communications() {
  const [contacts, setContacts] = useState([]);
  const [threads, setThreads] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState("inbox");
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedThread, setSelectedThread] = useState(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
  });
  const [messageContent, setMessageContent] = useState("");

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const [contactsRes, threadsRes, statsRes] = await Promise.all([
        fetch("/api/comms/contacts"),
        fetch("/api/comms/threads"),
        fetch("/api/comms/stats"),
      ]);
      const contactsData = await contactsRes.json();
      const threadsData = await threadsRes.json();
      const statsData = await statsRes.json();
      setContacts(contactsData || []);
      setThreads(threadsData || []);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContact = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/comms/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchData();
        setShowContactForm(false);
        setFormData({
          name: "",
          email: "",
          phone: "",
          company: "",
          jobTitle: "",
        });
      }
    } catch (error) {
      console.error("Failed to create contact:", error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedContact && !selectedThread) return;

    try {
      if (selectedThread) {
        await fetch(`/api/comms/threads/${selectedThread.id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            direction: "sent",
            type: "email",
            content: messageContent,
            status: "sent",
          }),
        });
      } else if (selectedContact) {
        const threadRes = await fetch("/api/comms/threads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "email",
            contactId: selectedContact.id,
            contactName: selectedContact.name,
            contactEmail: selectedContact.email,
            subject: "Re: Introduction",
          }),
        });
        const thread = await threadRes.json();
        await fetch(`/api/comms/threads/${thread.id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            direction: "sent",
            type: "email",
            content: messageContent,
            status: "sent",
          }),
        });
      }
      setMessageContent("");
      fetchData();
    } catch (error) {
      console.error("Failed to send:", error);
    }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="p-6 h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Communications</h1>
          <p className="text-slate-500">Unified client communication center</p>
        </div>
        <button
          onClick={() => setShowContactForm(true)}
          className="btn btn-primary"
        >
          Add Contact
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-6 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-slate-900">
              {stats.contacts?.total || 0}
            </div>
            <div className="text-sm text-slate-500">Contacts</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.threads?.total || 0}
            </div>
            <div className="text-sm text-slate-500">Threads</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-emerald-600">
              {stats.calls?.total || 0}
            </div>
            <div className="text-sm text-slate-500">Calls</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-purple-600">
              {stats.deals?.active || 0}
            </div>
            <div className="text-sm text-slate-500">Active Deals</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-amber-500">
              ${((stats.deals?.pipeline || 0) / 1000).toFixed(0)}k
            </div>
            <div className="text-sm text-slate-500">Pipeline</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-emerald-500">
              ${((stats.deals?.wonValue || 0) / 1000).toFixed(0)}k
            </div>
            <div className="text-sm text-slate-500">Won</div>
          </div>
        </div>
      )}

      <div className="flex gap-6 h-[calc(100vh-320px)]">
        <div className="w-1/3 bg-white rounded-lg shadow flex flex-col">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("inbox")}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === "inbox" ? "text-primary border-b-2 border-primary" : "text-slate-500"}`}
            >
              Inbox
            </button>
            <button
              onClick={() => setActiveTab("contacts")}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === "contacts" ? "text-primary border-b-2 border-primary" : "text-slate-500"}`}
            >
              Contacts
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {activeTab === "inbox" && (
              <div className="divide-y">
                {threads.map((thread) => (
                  <button
                    key={thread.id}
                    onClick={() => {
                      setSelectedThread(thread);
                      setSelectedContact(null);
                    }}
                    className={`w-full p-4 text-left hover:bg-slate-50 ${selectedThread?.id === thread.id ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="font-medium text-slate-900 truncate">
                        {thread.contactName || "Unknown"}
                      </div>
                      <div className="text-xs text-slate-400">
                        {formatDate(thread.updatedAt)}
                      </div>
                    </div>
                    <div className="text-sm text-slate-500 truncate mt-1">
                      {thread.subject || "No subject"}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {thread.messages?.length || 0} messages
                    </div>
                  </button>
                ))}
                {threads.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    No conversations yet
                  </div>
                )}
              </div>
            )}

            {activeTab === "contacts" && (
              <div className="divide-y">
                {contacts.map((contact) => (
                  <button
                    key={contact.id}
                    onClick={() => {
                      setSelectedContact(contact);
                      setSelectedThread(null);
                    }}
                    className={`w-full p-4 text-left hover:bg-slate-50 ${selectedContact?.id === contact.id ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                        {contact.name?.charAt(0) || "?"}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">
                          {contact.name}
                        </div>
                        <div className="text-sm text-slate-500">
                          {contact.company || contact.email}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
                {contacts.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    No contacts yet
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-white rounded-lg shadow flex flex-col">
          {selectedThread || selectedContact ? (
            <>
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">
                      {selectedThread?.contactName || selectedContact?.name}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {selectedThread?.contactEmail || selectedContact?.email}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-secondary text-sm">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      Call
                    </button>
                    <button className="btn btn-secondary text-sm">
                      <svg
                        className="w-4 h-4 mr-1"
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
                      Schedule
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedThread?.messages?.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.direction === "sent" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-md p-3 rounded-lg ${msg.direction === "sent" ? "bg-primary text-white" : "bg-slate-100"}`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${msg.direction === "sent" ? "text-white/70" : "text-slate-400"}`}
                      >
                        {formatDate(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
                {(!selectedThread?.messages ||
                  selectedThread.messages.length === 0) && (
                  <div className="text-center text-slate-500 py-8">
                    No messages yet
                  </div>
                )}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Type a message..."
                    className="input flex-1"
                  />
                  <button type="submit" className="btn btn-primary">
                    Send
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              Select a conversation or contact to start messaging
            </div>
          )}
        </div>
      </div>

      {showContactForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowContactForm(false)}
        >
          <div className="modal max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Add Contact</h2>
            <form onSubmit={handleCreateContact} className="space-y-4">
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
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Company
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) =>
                    setFormData({ ...formData, company: e.target.value })
                  }
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, jobTitle: e.target.value })
                  }
                  className="input"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowContactForm(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Add Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
