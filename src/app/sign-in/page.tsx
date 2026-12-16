import { Suspense } from "react";
import { isDemoLoginEnabled } from "@/lib/auth/demo";
import { DemoLogo } from "./demo-logo";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  const demoEnabled = isDemoLoginEnabled();
  return (
    <main className="page">
      <div className="card stack narrow">
        <DemoLogo enabled={demoEnabled} />
        <h1 className="page-title">Sign in to Campfire Hub</h1>
        <Suspense fallback={null}>
          <SignInForm />
        </Suspense>
      </div>
    </main>
  );
}
