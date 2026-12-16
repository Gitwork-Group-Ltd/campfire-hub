import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

// Public on purpose: people without a profile are sent here and must be able to see it.
export default function NoAccessPage() {
  return (
    <main className="page">
      <div className="stack">
        <h1 className="page-title">You don&apos;t have access to this page</h1>
        <p className="body-large">
          If you think you should, ask your Campfire account manager to check your access.
        </p>
        <div>
          <Link href="/" className="btn btn-primary">
            Go to home
          </Link>
        </div>
        <div>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
