import { Suspense } from "react";
import { CampfireMark } from "@/components/hub/campfire-mark";
import { isDemoLoginEnabled } from "@/lib/auth/demo";
import { DemoLogo } from "./demo-logo";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  const demoEnabled = isDemoLoginEnabled();
  return (
    <main className="signin">
      <div className="signin-glow" aria-hidden="true" />

      <div className="signin-inner">
        <div className="signin-head">
          <CampfireMark className="signin-mark" aria-hidden="true" />
          <DemoLogo enabled={demoEnabled} />
          <p className="signin-tag">
            Approvals, delivery and performance. One place, per client.
          </p>
        </div>

        <div className="signin-card">
          <h1 className="signin-title">Sign in</h1>
          <Suspense fallback={null}>
            <SignInForm />
          </Suspense>
        </div>

        <p className="signin-foot">
          Invite only. No passwords. UK data residency.
        </p>
      </div>
    </main>
  );
}
