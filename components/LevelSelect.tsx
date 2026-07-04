"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const levels = ["Water Familiarisation", "Beginner", "Intermediate", "Advanced", "Squad Ready"];

type LevelSelectProps = {
  learnerId: number;
  currentLevel: string | null;
};

export function LevelSelect({ learnerId, currentLevel }: LevelSelectProps) {
  const router = useRouter();
  const [level, setLevel] = useState(currentLevel ?? "Beginner");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  async function saveLevel() {
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.rpc("set_learner_level", {
      p_learner_id: learnerId,
      p_learner_level: level,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Saved");
    startTransition(() => router.refresh());
  }

  return (
    <div className="form-row">
      <select
        aria-label="Learner level"
        onChange={(event) => setLevel(event.target.value)}
        value={level}
      >
        {levels.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <button disabled={isPending} onClick={saveLevel} type="button">
        {isPending ? "Saving..." : "Set level"}
      </button>
      {message ? <span className={message === "Saved" ? "message" : "message error"}>{message}</span> : null}
    </div>
  );
}
