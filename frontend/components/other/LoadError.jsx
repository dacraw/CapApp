import React from "react";

export default function LoadError({ message, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>{message}</p>
      <button className="generic" type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
