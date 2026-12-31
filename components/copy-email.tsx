"use client";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");
  return (
    <button
      className="button"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setLabel("Email copied");
        } catch {
          setLabel("Couldn't copy. Select it instead.");
        }
        setTimeout(() => setLabel("Copy email"), 2200);
      }}
    >
      {label}
    </button>
  );
}
