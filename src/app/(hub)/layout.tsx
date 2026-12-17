import { Suspense } from "react";
import { ChromeServer, DemoBanner } from "@/components/hub/chrome-server";
import { Footer } from "@/components/hub/ui";
import { ToastProvider } from "@/components/hub/ui-client";

/**
 * The persistent hub frame. This layout is NOT re-rendered when the page
 * changes, so the sidebar stays put and navigation is a soft client transition
 * (no full-page reload). The layout itself must not read auth; only its
 * Suspense children do (cacheComponents makes reading the session dynamic).
 */
export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="hub">
        <Suspense fallback={<aside className="hub-sidebar" aria-hidden="true" />}>
          <ChromeServer />
        </Suspense>
        <div className="hub-content">
          <Suspense fallback={null}>
            <DemoBanner />
          </Suspense>
          <main className="hub-main">{children}</main>
          <Footer />
        </div>
      </div>
    </ToastProvider>
  );
}
