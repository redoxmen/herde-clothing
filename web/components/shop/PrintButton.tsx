"use client";

export default function PrintButton() {
  return (
    <button type="button" className="add no-print" onClick={() => window.print()} style={{ width: "auto" }}>
      Print invoice
    </button>
  );
}
