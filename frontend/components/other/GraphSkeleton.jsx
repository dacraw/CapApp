import React from "react";

// Same layout as GraphComponent: name, price, change, 200px chart, timeframe
export default function GraphSkeleton({ label }) {
  return (
    <section className="stock-graph skeleton-group" role="status">
      <span className="visually-hidden">{label}</span>
      <div className="skeleton" style={{ width: "45%", height: "2em" }}></div>
      <div className="skeleton" style={{ width: "30%", height: "2em" }}></div>
      <div
        className="skeleton"
        style={{ width: "25%", marginBottom: "50px" }}
      ></div>
      <div className="skeleton" style={{ height: "200px" }}></div>
      <div className="skeleton" style={{ width: "2em" }}></div>
    </section>
  );
}
