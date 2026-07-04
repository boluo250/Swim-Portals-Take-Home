import { LevelSelect } from "@/components/LevelSelect";
import { SignOutButton } from "@/components/SignOutButton";
import { State } from "@/components/State";
import { getCoachPortalData } from "@/lib/data/coach";

export default async function CoachPage() {
  const data = await getCoachPortalData();

  if (data.error) {
    return (
      <main className="shell">
        <State title="Could not load assigned trials" tone="error">
          {data.error}
        </State>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Coach portal</p>
          <h1>{data.coach ? `Coach ${data.coach.coach_name}` : "My trials"}</h1>
          <p className="muted">Assigned trials grouped by date and pool.</p>
        </div>
        <SignOutButton />
      </header>

      <section className="stats-grid" aria-label="Coach status">
        <div className="stat">
          <span className="stat-label">Coach</span>
          <span className="stat-value">{data.coach?.coach_name ?? "Unknown"}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Country</span>
          <span className="stat-value">{data.coach?.country ?? "N/A"}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Groups</span>
          <span className="stat-value">{data.groups.length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Trials</span>
          <span className="stat-value">
            {data.groups.reduce((total, group) => total + group.trials.length, 0)}
          </span>
        </div>
      </section>

      {data.groups.length === 0 ? (
        <State title="No trials assigned">There are no trial rows visible for this coach account.</State>
      ) : (
        <div className="stack">
          {data.groups.map((group) => (
            <section className="panel" key={group.key}>
              <div className="section-head">
                <div>
                  <h2>
                    {group.trialDay}, {group.trialDate}
                  </h2>
                  <p className="muted">
                    {group.poolName}
                    {group.poolAddress ? ` - ${group.poolAddress}` : ""}
                  </p>
                </div>
                <span className="badge">{group.trials.length} trial{group.trials.length === 1 ? "" : "s"}</span>
              </div>

              <div className="trial-list">
                {group.trials.map((trial) => (
                  <article className="trial-row" key={trial.id}>
                    <div>
                      <h3>{trial.learner_name}</h3>
                      <p className="muted">
                        {trial.trial_timeslot} - Age {trial.learner?.learner_age ?? "unknown"}
                      </p>
                      <div className="meta">
                        <span className="badge">{trial.learner?.learner_level ?? "Level pending"}</span>
                      </div>
                    </div>
                    <LevelSelect
                      currentLevel={trial.learner?.learner_level ?? null}
                      learnerId={trial.learner_id}
                    />
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
