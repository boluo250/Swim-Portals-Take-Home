import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ParentPortalData = {
  family: {
    id: number;
    family_name: string;
    country: string;
    location_qualification: string;
    age_qualification: string;
    enquiry_status: string;
    pipeline_status: string;
  } | null;
  learners: Array<{
    id: number;
    learner_name: string;
    learner_age: number;
    learner_level: string | null;
    trial_status: string;
    location_qualification: string;
  }>;
  trials: Array<{
    id: number;
    learner_id: number;
    learner_name: string;
    trial_date: string;
    trial_day: string;
    trial_timeslot: string;
    pool: { pool_name: string; address: string | null } | null;
    coach: { coach_name: string } | null;
  }>;
  error: string | null;
};

export async function getParentPortalData(): Promise<ParentPortalData> {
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

  if (profile?.role !== "parent") {
    redirect(profile?.role === "coach" ? "/coach" : "/login");
  }

  const [familyResult, learnersResult, trialsResult] = await Promise.all([
    supabase
      .from("families")
      .select(
        "id,family_name,country,location_qualification,age_qualification,enquiry_status,pipeline_status",
      )
      .maybeSingle(),
    supabase
      .from("learners")
      .select("id,learner_name,learner_age,learner_level,trial_status,location_qualification")
      .order("learner_name", { ascending: true }),
    supabase
      .from("trials")
      .select(
        "id,learner_id,learner_name,trial_date,trial_day,trial_timeslot,pool:pools(pool_name,address),coach:coaches(coach_name)",
      )
      .order("trial_date", { ascending: true })
      .order("trial_timeslot", { ascending: true }),
  ]);

  const error = familyResult.error ?? learnersResult.error ?? trialsResult.error;

  if (error) {
    return emptyWithError(error.message);
  }

  return {
    family: familyResult.data,
    learners: learnersResult.data ?? [],
    trials: (trialsResult.data ?? []) as unknown as ParentPortalData["trials"],
    error: null,
  };
}

function emptyWithError(error: string): ParentPortalData {
  return {
    family: null,
    learners: [],
    trials: [],
    error,
  };
}
