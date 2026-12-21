import Link from "next/link";
import { Suspense } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { getAuthState, requirePage } from "@/lib/auth/guard";
import { navFor } from "@/lib/auth/nav";

export default function HomePage() {
  return (
    <main className="page">
      <Suspense fallback={<p>Loading…</p>}>
        <Home />
      </Suspense>
    </main>
  );
}

async function Home() {
  const access = await requirePage("/");
  const nav = navFor(await getAuthState());

  return (
    <div className="stack">
      <h1 className="page-title">Hello{access.fullName ? `, ${access.fullName}` : ""}</h1>
      <p className="caption">
        Signed in as {access.email} ({access.role.replace("_", " ")})
      </p>
      <nav aria-label="Main" className="card">
        <ul className="list">
          {nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div>
        <SignOutButton />
      </div>
    </div>
  );
}
