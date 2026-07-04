"use client";

import { State } from "@/components/State";

export default function ErrorPage() {
  return (
    <main className="shell">
      <State title="Coach portal unavailable" tone="error">
        We could not load your assigned trials. Please refresh or sign in again.
      </State>
    </main>
  );
}
