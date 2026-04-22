import React from "react";
import { useLocation } from "react-router-dom";

export default function PlaceholderPage() {
  const location = useLocation();
  const title = location.pathname
    .replace("/", "")
    .replace("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl bg-white/80 dark:bg-white/5 p-8 text-center backdrop-blur-xl">
      <div className="mb-4 rounded-full bg-white border-slate-100 dark:bg-white/10 p-4">
        <svg
          className="h-8 w-8 text-slate-800 dark:text-white/50"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      </div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
        {title || "Coming Soon"}
      </h2>
      <p className="max-w-md text-slate-800 dark:text-white/60">
        This feature is currently under development. Please check back later for updates.
      </p>
    </div>
  );
}
