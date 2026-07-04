"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type LearnerNameFormProps = {
  learnerId: number;
  learnerName: string;
};

export function LearnerNameForm({ learnerId, learnerName }: LearnerNameFormProps) {
  const router = useRouter();
  const [name, setName] = useState(learnerName);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.rpc("rename_learner", {
      p_learner_id: learnerId,
      p_learner_name: name,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Saved");
    startTransition(() => router.refresh());
  }

  return (
    <form className="form-row" onSubmit={onSubmit}>
      <input
        aria-label={`Learner name for ${learnerName}`}
        maxLength={120}
        onChange={(event) => setName(event.target.value)}
        required
        value={name}
      />
      <button disabled={isPending || name.trim().length === 0} type="submit">
        {isPending ? "Saving..." : "Save"}
      </button>
      {message ? <span className={message === "Saved" ? "message" : "message error"}>{message}</span> : null}
    </form>
  );
}
