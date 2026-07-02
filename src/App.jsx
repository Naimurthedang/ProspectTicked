import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Research from "./pages/Research";
import Settings from "./pages/Settings";
import Sequences from "./pages/Sequences";
import Automations from "./pages/Automations";
import Campaigns from "./pages/Campaigns";
import Templates from "./pages/Templates";
import Segments from "./pages/Segments";
import Events from "./pages/Events";
import Deals from "./pages/Deals";
import Tasks from "./pages/Tasks";
import Scheduling from "./pages/Scheduling";
import Knowledge from "./pages/Knowledge";
import ContentStudio from "./pages/ContentStudio";
import Blog from "./pages/Blog";
import Reports from "./pages/Reports";
import CrewAI from "./pages/CrewAI";
import Communications from "./pages/Communications";
import { useStats } from "./hooks/useLeads";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const { stats, loadStats } = useStats();

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, [loadStats]);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard setActivePage={setActivePage} />;
      case "leads":
        return <Leads />;
      case "sequences":
        return <Sequences />;
      case "automations":
        return <Automations />;
      case "campaigns":
        return <Campaigns />;
      case "templates":
        return <Templates />;
      case "segments":
        return <Segments />;
      case "events":
        return <Events />;
      case "deals":
        return <Deals />;
      case "tasks":
        return <Tasks />;
      case "scheduling":
        return <Scheduling />;
      case "knowledge":
        return <Knowledge />;
      case "content":
        return <ContentStudio />;
      case "blog":
        return <Blog />;
      case "reports":
        return <Reports />;
      case "crewai":
        return <CrewAI />;
      case "communications":
        return <Communications />;
      case "research":
        return <Research />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="flex">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        stats={stats}
      />
      <main className="main-content flex-1 bg-slate-50">{renderPage()}</main>
    </div>
  );
}
