import React from "react";
import Spinner from "./Spinner";

// A button that, while `pending`, is disabled and shows a spinner with `pendingText`
export default function PendingButton({
  pending,
  pendingText,
  disabled,
  children,
  ...buttonProps
}) {
  return (
    <button
      {...buttonProps}
      disabled={!!(pending || disabled)}
      aria-busy={!!pending}
    >
      {pending ? (
        <span key="pending" className="pending-label">
          <Spinner /> {pendingText}
        </span>
      ) : (
        <span key="idle">{children}</span>
      )}
    </button>
  );
}
