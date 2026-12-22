"use client";

import { ExternalLink, Pencil } from "lucide-react";
import { useState } from "react";
import { Button, StatusBadge, initialsOf } from "./ui";
import { useToast } from "./ui-client";
import type { Tool } from "@/lib/demo/data";

/** The tool's favicon as a small logo, with a monogram fallback if it won't load. */
function ToolLogo({ name, site }: { name: string; site?: string }) {
  const [failed, setFailed] = useState(false);
  if (site && !failed) {
    return (
      <span className="hub-tool-logo">
        {/* External favicon, not a bundled asset, so a plain img rather than next/image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://icons.duckduckgo.com/ip3/${site}.ico`}
          alt=""
          width={24}
          height={24}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }
  return (
    <span className="hub-tool-logo hub-tool-logo-mono" aria-hidden="true">
      {initialsOf(name).slice(0, 1)}
    </span>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  const toast = useToast();
  const live = tool.status.label === "Live";
  const openUrl = tool.url ?? (tool.site ? `https://${tool.site}` : undefined);

  return (
    <div className="hub-card hub-tool">
      <div className="hub-tool-head">
        <ToolLogo name={tool.name} site={tool.site} />
        <div className="hub-rowmeta">
          <p className="hub-cell-strong">{tool.name}</p>
          <p className="hub-subline">
            {tool.category} · {tool.scope}
          </p>
        </div>
        <div className="hub-person-badge">
          <StatusBadge label={tool.status.label} tone={tool.status.tone} />
        </div>
      </div>

      {tool.blurb ? <p className="hub-subline">{tool.blurb}</p> : null}
      <p className="hub-tool-signin">Sign in: {tool.signIn}</p>

      <div className="hub-card-actions">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => toast("info", `Editing “${tool.name}” is admin-only in the demo.`)}
        >
          <Pencil size={13} strokeWidth={1.8} aria-hidden="true" /> Edit
        </Button>
        <Button
          size="sm"
          variant="ghost"
          href={openUrl}
          external
          disabled={!openUrl || !live}
        >
          Open <ExternalLink size={13} strokeWidth={1.8} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/** The Tools page body: every tool as a card with its logo, status and actions. */
export function ToolsGrid({ tools }: { tools: Tool[] }) {
  return (
    <div className="hub-cardgrid">
      {tools.map((t) => (
        <ToolCard key={t.name} tool={t} />
      ))}
    </div>
  );
}
