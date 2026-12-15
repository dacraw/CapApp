import React from "react";

const rows = Array.from({ length: 5 }, (_, i) => i);

// Fills the card used by both the dashboard and stock page sidebars
export default function SidebarSkeleton() {
  return (
    <div
      className="stock-show-sidebar skeleton-group"
      // the bars have no text to give the card its usual width
      style={{ minWidth: "198px" }}
      aria-hidden="true"
    >
      <div className="skeleton" style={{ width: "50%" }}></div>
      {rows.map((i) => (
        <div key={i} className="skeleton" style={{ height: "2.5em" }}></div>
      ))}
    </div>
  );
}
