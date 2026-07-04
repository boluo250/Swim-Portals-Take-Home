import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";

loadDotEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const canRun = Boolean(url && anonKey);

function loadDotEnvLocal() {
  if (!fs.existsSync(".env.local")) {
    return;
  }

  const lines = fs.readFileSync(".env.local", "utf8").split(/\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separator = trimmed.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const key = trimmed.slice(0, separator);
    const value = trimmed.slice(separator + 1).replace(/^['"]|['"]$/g, "");
    process.env[key] ??= value;
  }
}

function client() {
  assert.ok(url, "NEXT_PUBLIC_SUPABASE_URL is required");
  assert.ok(anonKey, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required");
  return createClient(url, anonKey);
}

async function signIn(email) {
  const supabase = client();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: "swimtest123",
  });
  assert.equal(error, null);
  return supabase;
}

test(
  "parent accounts only see their own family rows",
  { skip: !canRun },
  async () => {
    const tan = await signIn("parent.tan@example.com");
    const lim = await signIn("parent.lim@example.com");

    const { data: tanFamilies, error: tanFamilyError } = await tan
      .from("families")
      .select("id,family_name")
      .order("id");
    const { data: limFamilies, error: limFamilyError } = await lim
      .from("families")
      .select("id,family_name")
      .order("id");

    assert.equal(tanFamilyError, null);
    assert.equal(limFamilyError, null);
    assert.deepEqual(tanFamilies?.map((family) => family.id), [1]);
    assert.deepEqual(limFamilies?.map((family) => family.id), [2]);

    const { data: tanLearners } = await tan.from("learners").select("id,family_id").order("id");
    const { data: limLearners } = await lim.from("learners").select("id,family_id").order("id");

    assert.deepEqual(tanLearners?.map((learner) => learner.family_id), [1, 1]);
    assert.deepEqual(limLearners?.map((learner) => learner.family_id), [2]);
  },
);

test(
  "coach accounts only see assigned trials",
  { skip: !canRun },
  async () => {
    const don = await signIn("coach.don@example.com");
    const ben = await signIn("coach.ben@example.com");

    const { data: donTrials, error: donError } = await don
      .from("trials")
      .select("id,coach_id")
      .order("id");
    const { data: benTrials, error: benError } = await ben
      .from("trials")
      .select("id,coach_id")
      .order("id");

    assert.equal(donError, null);
    assert.equal(benError, null);
    assert.deepEqual(donTrials?.map((trial) => trial.coach_id), [1, 1]);
    assert.deepEqual(benTrials?.map((trial) => trial.coach_id), [2]);

    const { data: coachFamilies, error: familyError } = await don.from("families").select("id");
    assert.equal(familyError, null);
    assert.deepEqual(coachFamilies, []);

    const { data: coachContacts, error: contactsError } = await don.from("contacts").select("id");
    assert.equal(contactsError, null);
    assert.deepEqual(coachContacts, []);
  },
);

test(
  "rename_learner updates learners and denormalized trial names",
  { skip: !canRun },
  async () => {
    const tan = await signIn("parent.tan@example.com");

    const { error: renameError } = await tan.rpc("rename_learner", {
      p_learner_id: 1,
      p_learner_name: "Emma Tan Updated",
    });
    assert.equal(renameError, null);

    const { data: learner } = await tan
      .from("learners")
      .select("learner_name")
      .eq("id", 1)
      .single();
    const { data: trial } = await tan
      .from("trials")
      .select("learner_name")
      .eq("learner_id", 1)
      .single();

    assert.equal(learner?.learner_name, "Emma Tan Updated");
    assert.equal(trial?.learner_name, "Emma Tan Updated");

    const { error: crossFamilyRenameError } = await tan.rpc("rename_learner", {
      p_learner_id: 3,
      p_learner_name: "Should Not Work",
    });
    assert.ok(crossFamilyRenameError);

    await tan.rpc("rename_learner", {
      p_learner_id: 1,
      p_learner_name: "Emma Tan",
    });
  },
);

test(
  "RPC write boundaries reject the wrong role or assignment",
  { skip: !canRun },
  async () => {
    const parent = await signIn("parent.tan@example.com");
    const coach = await signIn("coach.don@example.com");

    const { error: parentLevelError } = await parent.rpc("set_learner_level", {
      p_learner_id: 1,
      p_learner_level: "Advanced",
    });
    assert.ok(parentLevelError);

    const { error: coachRenameError } = await coach.rpc("rename_learner", {
      p_learner_id: 1,
      p_learner_name: "Not Allowed",
    });
    assert.ok(coachRenameError);

    const { error: wrongAssignmentError } = await coach.rpc("set_learner_level", {
      p_learner_id: 3,
      p_learner_level: "Advanced",
    });
    assert.ok(wrongAssignmentError);

    const { error: ownAssignmentError } = await coach.rpc("set_learner_level", {
      p_learner_id: 1,
      p_learner_level: "Beginner",
    });
    assert.equal(ownAssignmentError, null);
  },
);
