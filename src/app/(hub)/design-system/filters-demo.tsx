"use client";

import { useState } from "react";
import { BrandFilter } from "@/components/hub/ui-client";

/**
 * A live BrandFilter for the reference page: the design-system page is otherwise
 * server-rendered, so this small client island lets the chips actually toggle.
 */
export function FiltersDemo() {
  const [active, setActive] = useState("all");
  return (
    <BrandFilter
      label="Example filter"
      active={active}
      onChange={setActive}
      options={[
        { value: "all", label: "All", count: 12 },
        { value: "live", label: "Live", count: 7 },
        { value: "review", label: "In review", count: 3 },
        { value: "delivered", label: "Delivered", count: 2 },
      ]}
    />
  );
}
