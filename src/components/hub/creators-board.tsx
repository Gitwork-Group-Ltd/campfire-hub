"use client";

import { useMemo, useState } from "react";
import { Button, PersonCard, StatusBadge, EmptyState, initialsOf } from "./ui";
import { BrandFilter, useToast, type ChipOption } from "./ui-client";
import type { Tone } from "@/lib/demo/data";

export type BoardCreator = {
  name: string;
  handle: string;
  brand: string;
  brandLabel: string;
  platform: string;
  followers: string;
  posts: number;
  status: { label: string; tone: Tone };
};

/**
 * The Creators page body: a working brand filter over a grid of creator faces,
 * each clicking through to the content they have made (demo). Client-side
 * because the filter is interactive; the page hands the shaped data down.
 */
export function CreatorsBoard({ creators, brands }: { creators: BoardCreator[]; brands: ChipOption[] }) {
  const toast = useToast();
  const [active, setActive] = useState("all");

  const shown = useMemo(
    () => (active === "all" ? creators : creators.filter((c) => c.brand === active)),
    [active, creators],
  );

  return (
    <div className="hub-section-gap">
      <BrandFilter options={brands} active={active} onChange={setActive} label="Filter creators by brand" />

      {shown.length === 0 ? (
        <EmptyState title="No creators yet" note="No creators are working on content for this brand." />
      ) : (
        <div className="hub-cardgrid">
          {shown.map((c) => (
            <PersonCard
              key={c.handle}
              initials={initialsOf(c.name)}
              name={c.name}
              role={`${c.handle} · ${c.platform}`}
              note={`${c.brandLabel} · ${c.followers} followers · ${c.posts} posts`}
              badge={<StatusBadge label={c.status.label} tone={c.status.tone} />}
              actions={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toast("info", `${c.name} — content is read-only in the demo.`)}
                >
                  View content
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
