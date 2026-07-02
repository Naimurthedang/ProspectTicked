import React from "react";

const tierStyles = {
  hot: {
    bg: "bg-emerald-500",
    text: "text-emerald-700",
    border: "border-emerald-500",
  },
  warm: {
    bg: "bg-amber-500",
    text: "text-amber-700",
    border: "border-amber-500",
  },
  cool: { bg: "bg-blue-500", text: "text-blue-700", border: "border-blue-500" },
  cold: {
    bg: "bg-slate-500",
    text: "text-slate-700",
    border: "border-slate-500",
  },
};

export function ScoreBadge({ score, tier }) {
  const style = tierStyles[tier?.tier] || tierStyles.cold;
  return (
    <span
      className={`${style.bg} text-white px-3 py-1 rounded-full text-sm font-semibold`}
    >
      {score}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    new: "bg-slate-100 text-slate-700",
    contacted: "bg-blue-100 text-blue-700",
    qualified: "bg-emerald-100 text-emerald-700",
    unqualified: "bg-red-100 text-red-700",
    converted: "bg-purple-100 text-purple-700",
  };
  return (
    <span
      className={`${styles[status] || styles.new} px-2 py-1 rounded text-xs font-medium capitalize`}
    >
      {status}
    </span>
  );
}

export function ScoreGauge({ score, tier }) {
  const style = tierStyles[tier?.tier] || tierStyles.cold;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="score-gauge flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="score-gauge-circle"
          stroke="#e2e8f0"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="score-gauge-circle"
          stroke={tier?.color || "#6366f1"}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 0.5s ease-in-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`score-gauge-text ${style.text}`}>{score}</span>
      </div>
    </div>
  );
}

export function Tag({ label }) {
  return <span className="tag">{label}</span>;
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

export function EmptyState({ message, action }) {
  return (
    <div className="text-center py-12">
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
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
        />
      </svg>
      <p className="text-slate-500 mb-4">{message}</p>
      {action}
    </div>
  );
}
