import { LearnerNameForm } from "@/components/LearnerNameForm";
import { SignOutButton } from "@/components/SignOutButton";
import { State } from "@/components/State";
import { getParentPortalData } from "@/lib/data/parent";

export default async function ParentPage() {
  const data = await getParentPortalData();

  if (data.error) {
    return (
      <main className="shell">
        <State title="Could not load family data" tone="error">
          {data.error}
        </State>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Parent portal</p>
          <h1>{data.family?.family_name ?? "Your family"}</h1>
          <p className="muted">
            Learners, qualification status, and arranged trials scoped to this family.
          </p>
        </div>
        <SignOutButton />
      </header>

      {data.family ? (
        <section className="stats-grid" aria-label="Family status">
          <div className="stat">
            <span className="stat-label">Country</span>
            <span className="stat-value">{data.family.country}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Location</span>
            <span className="stat-value">{data.family.location_qualification}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Age check</span>
            <span className="stat-value">{data.family.age_qualification}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Pipeline</span>
            <span className="stat-value">{data.family.pipeline_status}</span>
          </div>
        </section>
      ) : null}

      <section className="panel">
        <div className="section-head">
          <div>
            <h2>Learners</h2>
            <p className="muted">{data.learners.length} visible learner{data.learners.length === 1 ? "" : "s"}</p>
          </div>
        </div>
        {data.learners.length === 0 ? (
          <State title="No learners yet">There are no learners visible for this family account.</State>
        ) : (
          <div className="grid">
            {data.learners.map((learner) => (
              <article className="card learner-card" key={learner.id}>
                <h3>{learner.learner_name}</h3>
                <p className="muted">Age {learner.learner_age}</p>
                <div className="meta">
                  <span className="badge">{learner.learner_level ?? "Level pending"}</span>
                  <span className="badge">{learner.location_qualification}</span>
                  <span className="badge warn">{learner.trial_status}</span>
                </div>
                <LearnerNameForm learnerId={learner.id} learnerName={learner.learner_name} />
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <h2>Arranged trials</h2>
            <p className="muted">{data.trials.length} scheduled trial{data.trials.length === 1 ? "" : "s"}</p>
          </div>
        </div>
        {data.trials.length === 0 ? (
          <State title="No arranged trials">No trial rows are visible for this family account.</State>
        ) : (
          <div className="trial-list">
            {data.trials.map((trial) => (
              <article className="trial-item" key={trial.id}>
                <div>
                  <h3>{trial.learner_name}</h3>
                  <p className="muted">
                    {trial.trial_day}, {trial.trial_date} at {trial.trial_timeslot}
                  </p>
                </div>
                <div className="trial-side">
                  <span className="badge">{trial.pool?.pool_name ?? "Pool pending"}</span>
                  <span className="badge accent">Coach {trial.coach?.coach_name ?? "pending"}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
