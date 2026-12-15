import React from "react";

const columns = Array.from({ length: 5 }, (_, i) => i);

export default function WatchlistRowSkeleton() {
  return (
    <tr aria-hidden="true">
      {columns.map((i) => (
        <td key={i}>
          <span className="skeleton" style={{ width: "70%" }}></span>
        </td>
      ))}
    </tr>
  );
}
