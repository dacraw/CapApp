import React from "react";

// Small inline spinner that takes on the surrounding text's color and size.
// Pass `label` when no visible text says what is happening.
export default function Spinner({ label }) {
  return (
    <span className="spinner" role={label ? "status" : undefined}>
      {label && <span className="visually-hidden">{label}</span>}
    </span>
  );
}
