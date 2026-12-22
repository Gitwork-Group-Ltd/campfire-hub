"use client";

import { useMemo, useState } from "react";
import { Button, EmptyState, PersonCard, StatusBadge, initialsOf } from "./ui";
import { BrandFilter, useToast, type ChipOption } from "./ui-client";
import type { Tone } from "@/lib/demo/data";

export type BoardPerson = {
  name: string;
  brand: string;
  brandLabel: string;
  role: string;
  access: { label: string; tone: Tone };
  last: string;
};

/**
 * The People page body: a working brand filter over a grid of PersonCards.
 * Lives client-side because the filter is interactive; the page stays a server
 * component and hands the already-shaped data down.
 */
export function PeopleBoard({ people, brands }: { people: BoardPerson[]; brands: ChipOption[] }) {
  const toast = useToast();
  const [active, setActive] = useState("all");

  const shown = useMemo(
    () => (active === "all" ? people : people.filter((p) => p.brand === active)),
    [active, people],
  );

  return (
    <div className="hub-section-gap">
      <BrandFilter options={brands} active={active} onChange={setActive} label="Filter people by brand" />

      {shown.length === 0 ? (
        <EmptyState title="No one here yet" note="No client contacts have a login for this brand." />
      ) : (
        <div className="hub-cardgrid">
          {shown.map((p) => (
            <PersonCard
              key={p.name}
              initials={initialsOf(p.name)}
              name={p.name}
              role={p.role}
              note={`${p.brandLabel} · Last in ${p.last}`}
              badge={<StatusBadge label={p.access.label} tone={p.access.tone} />}
              actions={
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toast("info", `${p.name} — activity is read-only in the demo.`)}
                  >
                    Activity
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toast("info", "Only Campfire leads can change a client's access.")}
                  >
                    Manage access
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
