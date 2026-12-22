"use client";

import { useMemo, useState } from "react";
import { EmptyState, StatusBadge } from "./ui";
import { BrandFilter } from "./ui-client";
import { brandName, type Post } from "@/lib/demo/data";
import { facetPosts, monthCells } from "@/lib/demo/calendar";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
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
  const [brand, setBrand] = useState("all");
  const [channel, setChannel] = useState("all");

  // Faceted filters: each chip's count reflects the other filter's selection, so
  // the numbers always match what picking it would show. Logic and tests live in
  // @/lib/demo/calendar.
  const { shown, brands, channels } = useMemo(
    () => facetPosts(posts, brand, channel),
    [posts, brand, channel],
  );
  const cells = useMemo(() => monthCells(year, month), [year, month]);

  const postsOn = (day: number) => shown.filter((p) => p.day === day);

  const scope = [brand === "all" ? null : brandName(brand), channel === "all" ? null : channel]
    .filter(Boolean)
    .join(" · ");

  // Phones get a chronological agenda instead of a seven-column grid, which does
  // not scan on a small screen. Same filtered posts, in date order.
  const agenda = [...shown].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
  const countLabel = `${shown.length} ${shown.length === 1 ? "post" : "posts"}${scope ? ` · ${scope}` : ""}`;

  return (
    <>
      <BrandFilter options={brands} active={brand} onChange={setBrand} label="Filter the calendar by brand" />
      <BrandFilter options={channels} active={channel} onChange={setChannel} label="Filter the calendar by channel" />

      <div className="hub-cal">
        <div className="hub-cal-head">
          <h2 className="hub-cal-month">
            {MONTH_NAMES[month]} {year}
          </h2>
          <span className="hub-cell-sub">{countLabel}</span>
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
                        {/* The coloured bar carries the status by sight; name it for
                            screen readers so it is not colour-alone. */}
                        <span className="hub-sr-only">{p.status.label}</span>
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

      <div className="hub-cal-agenda">
        <div className="hub-cal-agenda-head">
          <span className="hub-cal-agenda-title">
            {MONTH_NAMES[month]} {year}
          </span>
          <span className="hub-cell-sub">{countLabel}</span>
        </div>
        {agenda.length === 0 ? (
          <EmptyState title="No posts" note="Nothing matches this filter yet." />
        ) : (
          agenda.map((p, i) => (
            <div key={i} className="hub-agenda-item">
              <div className="hub-agenda-when">
                <span className="hub-agenda-day">
                  {SHORT_DAYS[new Date(year, month, p.day).getDay()]} {p.day}
                </span>
                <span className="hub-agenda-time">{p.time}</span>
              </div>
              <div className="hub-agenda-main">
                <span className="hub-agenda-cap">{p.caption}</span>
                <span className="hub-cal-post-meta">
                  {brandName(p.brand)} · {p.platform}
                </span>
              </div>
              <StatusBadge label={p.status.label} tone={p.status.tone} />
            </div>
          ))
        )}
      </div>
    </>
  );
}
