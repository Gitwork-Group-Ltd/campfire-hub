"use client";

import { useState, useTransition } from "react";
import { Button, Field, Input, StatusBadge, Textarea } from "@/components/hub/ui";
import type { LegalDocument } from "@/lib/legal/documents";
import { publishLegalDocument, saveLegalDocument, unpublishLegalDocument } from "./actions";

function formatUpdated(doc: LegalDocument): string {
  const when = new Date(doc.updatedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return doc.updatedByName ? `Last updated ${when} by ${doc.updatedByName}` : `Last updated ${when}`;
}

function DocEditor({ doc }: { doc: LegalDocument }) {
  const [title, setTitle] = useState(doc.title);
  const [body, setBody] = useState(doc.body);
  const [effective, setEffective] = useState(doc.effectiveDate ?? "");
  const [status, setStatus] = useState(doc.status);
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = title !== doc.title || body !== doc.body || (effective || "") !== (doc.effectiveDate ?? "");

  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>, okText: string) =>
    startTransition(async () => {
      setMessage(null);
      const res = await fn();
      if (res.ok) {
        setMessage({ tone: "ok", text: okText });
      } else {
        setMessage({ tone: "bad", text: res.error });
      }
    });

  return (
    <div className="hub-card legal-doc">
      <div className="legal-doc-head">
        <div className="legal-doc-heading">
          <h2 className="legal-doc-title">{doc.title}</h2>
          <StatusBadge
            label={status === "published" ? "Published" : "Draft"}
            tone={status === "published" ? "ok" : "neutral"}
          />
        </div>
        <span className="legal-doc-updated">{formatUpdated(doc)}</span>
      </div>

      <Field label="Title">
        <Input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
      </Field>

      <Field label="Body" hint="Markdown. Use # for a heading, > for a note, **bold** for emphasis.">
        <Textarea
          value={body}
          rows={16}
          maxLength={50000}
          spellCheck
          onChange={(e) => setBody(e.target.value)}
        />
      </Field>

      <Field label="Effective date" optional>
        <Input type="date" value={effective} onChange={(e) => setEffective(e.target.value)} />
      </Field>

      {message ? (
        <p className={`legal-doc-msg ${message.tone === "ok" ? "is-ok" : "is-bad"}`} role="status">
          {message.text}
        </p>
      ) : null}

      <div className="legal-doc-actions">
        <Button
          variant="solid"
          size="sm"
          disabled={pending || !dirty}
          onClick={() => run(() => saveLegalDocument({ id: doc.id, title, body, effectiveDate: effective }), "Saved.")}
        >
          Save draft
        </Button>
        {status === "published" ? (
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => run(async () => {
              const r = await unpublishLegalDocument(doc.id);
              if (r.ok) setStatus("draft");
              return r;
            }, "Unpublished. It's no longer on the public page.")}
          >
            Unpublish
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            disabled={pending || dirty}
            onClick={() => run(async () => {
              const r = await publishLegalDocument(doc.id);
              if (r.ok) setStatus("published");
              return r;
            }, "Published. It's now on the public page.")}
          >
            Publish
          </Button>
        )}
        {status === "published" ? (
          <Button variant="ghost" size="sm" href={`/legal/${doc.slug}`}>
            View public page
          </Button>
        ) : null}
      </div>
      {status === "draft" && dirty ? (
        <p className="legal-doc-hint">Save your changes before publishing.</p>
      ) : null}
    </div>
  );
}

export function LegalManager({ documents }: { documents: LegalDocument[] }) {
  return (
    <div className="legal-stack">
      {documents.map((doc) => (
        <DocEditor key={doc.id} doc={doc} />
      ))}
    </div>
  );
}
