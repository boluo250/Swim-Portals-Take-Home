import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="login-wrap">
      <section className="login-shell">
        <aside className="login-aside">
          <div>
            <p className="eyebrow">Swim Portals</p>
            <h1>Trial portals</h1>
            <p>Parent and coach access for arranged swim trials.</p>
          </div>

          <div className="login-mini-grid">
            <div className="login-mini">
              <strong>Parents</strong>
              <span>Family account</span>
            </div>
            <div className="login-mini">
              <strong>Coaches</strong>
              <span>Coach account</span>
            </div>
          </div>
        </aside>

        <section className="login-panel">
          <div>
            <p className="eyebrow">Secure access</p>
            <h2>Sign in</h2>
            <p className="muted">Use a confirmed take-home test account.</p>
            <Suspense fallback={<p className="message">Loading form...</p>}>
              <LoginForm />
            </Suspense>
          </div>
        </section>
      </section>
    </main>
  );
}
