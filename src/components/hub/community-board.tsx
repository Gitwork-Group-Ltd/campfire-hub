"use client";

import { useMemo, useState } from "react";
import { DataTable, EmptyState, Stack, StatusBadge, Tag, rowCells } from "./ui";
import { BrandFilter } from "./ui-client";
import { brandName, type CommunityFlag } from "@/lib/demo/data";
import { filterByStatus, statusChips } from "@/lib/demo/status-filter";

/**
 * The community flags table with a working status filter, so a user can jump to
 * what is waiting on a client without scrolling the lot. Same filter pattern as
 * Work and Campaigns; the page stays a server component and hands the flags down.
 */
export function CommunityBoard({ flags }: { flags: CommunityFlag[] }) {
  const [active, setActive] = useState("all");

  const shown = useMemo(() => filterByStatus(flags, active), [active, flags]);
  const options = useMemo(() => statusChips(flags, "All"), [flags]);

  return (
    <Stack gap="snug">
      <BrandFilter options={options} active={active} onChange={setActive} label="Filter flags by status" />

      {shown.length === 0 ? (
        <EmptyState title="Nothing here" note="No flags match this filter right now." />
      ) : (
        <DataTable
          columns={["Issue", "Brand", "Channel", "Category", "Raised", "Owner", "Status"]}
          rows={shown.map((f) =>
            rowCells(
              <span className="hub-cell-strong">{f.title}</span>,
              brandName(f.brand),
              <span className="hub-cell-sub">{f.channel}</span>,
              <Tag>{f.category}</Tag>,
              <span className="hub-cell-sub">{f.raised}</span>,
              f.owner,
              <StatusBadge label={f.status.label} tone={f.status.tone} />,
            ),
          )}
        />
      )}
    </Stack>
  );
}
