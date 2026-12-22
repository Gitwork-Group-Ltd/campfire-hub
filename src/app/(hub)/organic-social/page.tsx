import { Suspense } from "react";
import { PageSkeleton,
  BrandBar,
  Button,
  FilterChips,
  HeroHeader,
  StatusBadge,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import {
  BRANDS,
  CALENDAR_MONTH,
  CALENDAR_YEAR,
  POSTS,
  brandName,
} from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

async function Section() {
  await requirePage("/organic-social");

  const needsApproval = POSTS.filter((p) => p.status.label === "Needs approval").length;
  const scheduled = POSTS.filter((p) => p.status.tone === "neutral").length;
  const published = POSTS.filter((p) => p.status.tone === "accent").length;

  // Build the month grid. getDay() is 0=Sun..6=Sat; shift to a Mon-first week.
  const first = new Date(CALENDAR_YEAR, CALENDAR_MONTH, 1);
  const daysInMonth = new Date(CALENDAR_YEAR, CALENDAR_MONTH + 1, 0).getDate();
  const leadBlanks = (first.getDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array(leadBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const today = 17; // demo "today" in the fixed month
  const postsOn = (day: number) => POSTS.filter((p) => p.day === day);

  return (
    <div className="hub-section-gap">
      <HeroHeader
        eyebrow="Organic social · FY27"
        title="Organic social"
        actions={<Button variant="solid" size="sm">Schedule post</Button>}
      />

      <p className="hub-note">
        The content calendar across every brand: what&apos;s scheduled, what&apos;s
        drafted, and what&apos;s waiting on a client.
      </p>

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <FilterChips
        items={[
          { label: "All", count: POSTS.length, active: true },
          { label: "Needs approval", count: needsApproval },
          { label: "Scheduled", count: scheduled },
          { label: "Published", count: published },
        ]}
      />

      <div className="hub-cal">
        <div className="hub-cal-head">
          <h2 className="hub-cal-month">
            {MONTH_NAMES[CALENDAR_MONTH]} {CALENDAR_YEAR}
          </h2>
          <span className="hub-cell-sub">{POSTS.length} posts</span>
        </div>

        <div className="hub-cal-grid">
          {WEEKDAYS.map((w) => (
            <div key={w} className="hub-cal-weekday">{w}</div>
          ))}

          {cells.map((day, i) => (
            <div
              key={i}
              className={
                "hub-cal-cell" +
                (day === null ? " is-empty" : "") +
                (day === today ? " is-today" : "")
              }
            >
              {day !== null && (
                <>
                  <span className="hub-cal-date">{day}</span>
                  <div className="hub-cal-posts">
                    {postsOn(day).map((p, j) => (
                      <div key={j} className="hub-cal-post">
                        <span className={"hub-cal-post-bar tone-fill-" + p.status.tone} />
                        <span className="hub-cal-post-time">{p.time}</span>
                        <span className="hub-cal-post-cap">{p.caption}</span>
                        <span className="hub-cal-post-meta">
                          {brandName(p.brand)} · {p.platform}
                        </span>
                        {/* Hover preview (OS04): a quick look at the post. The
                            thumbnail is decorative demo art; the real app shows
                            the asset. All text here is already in the cell. */}
                        <div className="hub-cal-preview" aria-hidden="true">
                          <div
                            className={"hub-cal-thumb plat-" + p.platform.toLowerCase()}
                          >
                            <span className="hub-cal-thumb-plat">{p.platform}</span>
                          </div>
                          <div className="hub-cal-preview-body">
                            <span className="hub-cal-preview-cap">{p.caption}</span>
                            <span className="hub-cal-preview-meta">
                              {brandName(p.brand)} · {p.time}
                            </span>
                            <StatusBadge label={p.status.label} tone={p.status.tone} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="hub-cal-legend">
        <StatusBadge label="Published" tone="accent" />
        <StatusBadge label="Approved" tone="ok" />
        <StatusBadge label="Needs approval" tone="warn" />
        <StatusBadge label="Scheduled / draft" tone="neutral" />
      </div>
    </div>
  );
}

