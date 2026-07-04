import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CoachTrial = {
  id: number;
  learner_id: number;
  learner_name: string;
  trial_date: string;
  trial_day: string;
  trial_timeslot: string;
  pool: { id: number; pool_name: string; address: string | null } | null;
  learner: { id: number; learner_level: string | null; learner_age: number } | null;
};

export type CoachTrialGroup = {
  key: string;
  trialDate: string;
  trialDay: string;
  poolName: string;
  poolAddress: string | null;
  trials: CoachTrial[];
};

export type CoachPortalData = {
  coach: { id: number; coach_name: string; country: string } | null;
  groups: CoachTrialGroup[];
  error: string | null;
};

export async function getCoachPortalData(): Promise<CoachPortalData> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("portal_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return emptyWithError(profileError.message);
  }

  if (profile?.role !== "coach") {
    redirect(profile?.role === "parent" ? "/parent" : "/login");
  }

  const [coachResult, trialsResult] = await Promise.all([
    supabase.from("coaches").select("id,coach_name,country").maybeSingle(),
    supabase
      .from("trials")
      .select(
        "id,learner_id,learner_name,trial_date,trial_day,trial_timeslot,pool:pools(id,pool_name,address),learner:learners(id,learner_level,learner_age)",
      )
      .order("trial_date", { ascending: true })
      .order("trial_timeslot", { ascending: true }),
  ]);

  const error = coachResult.error ?? trialsResult.error;

  if (error) {
    return emptyWithError(error.message);
  }

  return {
    coach: coachResult.data,
    groups: groupTrials((trialsResult.data ?? []) as unknown as CoachTrial[]),
    error: null,
  };
}

function groupTrials(trials: CoachTrial[]): CoachTrialGroup[] {
  const groups = new Map<string, CoachTrialGroup>();

  for (const trial of trials) {
    const poolName = trial.pool?.pool_name ?? "Unassigned pool";
    const key = `${trial.trial_date}-${poolName}`;

    if (!groups.has(key)) {
      groups.set(key, {
        key,
        trialDate: trial.trial_date,
        trialDay: trial.trial_day,
        poolName,
        poolAddress: trial.pool?.address ?? null,
        trials: [],
      });
    }

    groups.get(key)?.trials.push(trial);
  }

  return Array.from(groups.values());
}

function emptyWithError(error: string): CoachPortalData {
  return {
    coach: null,
    groups: [],
    error,
  };
}
