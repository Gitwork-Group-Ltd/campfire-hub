"use client";

import { useMemo, useState } from "react";
import { StatusBadge } from "./ui";
import { BrandFilter, type ChipOption } from "./ui-client";
import { brandName, type Post } from "@/lib/demo/data";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * The organic-social content calendar with a working channel filter. Wella asked
 * to split the calendar per channel rather than see every post at once (OS04).
 * The month grid is built here so the whole thing re-renders when the channel
 * changes. The page stays a server component and hands the posts down.
 */
export function SocialCalendar({
  posts,
  year,
  month,
  today,
}: {
  posts: Post[];
  year: number;
  month: number;
  today: number;
}) {
  const [channel, setChannel] = useState("all");

  // One chip per channel actually used this month, plus "All".
  const channels: ChipOption[] = useMemo(() => {
    const names = [...new Set(posts.map((p) => p.platform))];
    return [
      { value: "all", label: "All channels", count: posts.length },
      ...names.map((name) => ({
        value: name,
        label: name,
        count: posts.filter((p) => p.platform === name).length,
      })),
    ];
  }, [posts]);

  const shown = useMemo(
    () => (channel === "all" ? posts : posts.filter((p) => p.platform === channel)),
    [channel, posts],
  );

  // Build the month grid. getDay() is 0=Sun..6=Sat; shift to a Mon-first week.
  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadBlanks = (first.getDay() + 6) % 7;
    const out: (number | null)[] = [
      ...Array(leadBlanks).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [year, month]);

  const postsOn = (day: number) => shown.filter((p) => p.day === day);

  return (
    <>
      <BrandFilter options={channels} active={channel} onChange={setChannel} label="Filter the calendar by channel" />

      <div className="hub-cal">
        <div className="hub-cal-head">
          <h2 className="hub-cal-month">
            {MONTH_NAMES[month]} {year}
          </h2>
          <span className="hub-cell-sub">
            {shown.length} {shown.length === 1 ? "post" : "posts"}
            {channel === "all" ? "" : ` · ${channel}`}
          </span>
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
                        {/* Hover preview: a quick look at the post. The thumbnail
                            is decorative demo art; the real app shows the asset.
                            All text here is already in the cell. */}
                        <div className="hub-cal-preview" aria-hidden="true">
                          <div className={"hub-cal-thumb plat-" + p.platform.toLowerCase()}>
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
    </>
  );
}
