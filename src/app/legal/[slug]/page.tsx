import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getPublishedLegalDocument } from "@/lib/legal/documents";

/** Inline: turn **bold** into <strong>. Text only, so it is injection-safe. */
function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

/** A small, safe Markdown subset: headings, blockquotes, paragraphs, bold. */
function renderBody(src: string): ReactNode[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) {
      out.push(<p key={out.length}>{inline(para.join(" "))}</p>);
      para = [];
    }
  };
  for (const line of lines) {
    const t = line.trim();
    if (!t) {
      flush();
    } else if (t.startsWith("### ")) {
      flush();
      out.push(<h3 key={out.length}>{inline(t.slice(4))}</h3>);
    } else if (t.startsWith("## ")) {
      flush();
      out.push(<h2 key={out.length}>{inline(t.slice(3))}</h2>);
    } else if (t.startsWith("# ")) {
      flush();
      out.push(<h1 key={out.length}>{inline(t.slice(2))}</h1>);
    } else if (t.startsWith("> ")) {
      flush();
      out.push(<blockquote key={out.length}>{inline(t.slice(2))}</blockquote>);
    } else {
      para.push(t);
    }
  }
  flush();
  return out;
}

async function Document({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = await getPublishedLegalDocument(slug);

  if (!doc) {
    return (
      <div className="legal-public-empty">
        <h1>Not available</h1>
        <p>This document hasn&apos;t been published yet. Please check back later.</p>
        <Link href="/" className="hub-btn-ghost hub-btn-sm">
          Back to Campfire Hub
        </Link>
      </div>
    );
  }

  return (
    <>
      <header className="legal-public-masthead">
        <Link href="/" className="legal-public-brand">
          <span className="legal-public-wordmark">Campfire</span> Hub
        </Link>
        {doc.effectiveDate ? (
          <p className="legal-public-meta">
            Effective{" "}
            {new Date(doc.effectiveDate).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        ) : null}
      </header>
      <article className="legal-public-body">{renderBody(doc.body)}</article>
    </>
  );
}

export default function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="hub">
      <main className="legal-public">
        <Suspense fallback={<p className="legal-public-meta">Loading…</p>}>
          <Document params={params} />
        </Suspense>
      </main>
    </div>
  );
}
