import type { ReactNode } from "react";

import { Footer } from "./Footer";
import { Header } from "./Header";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="no-print sr-only z-50 rounded bg-sun px-4 py-2 font-semibold text-sun-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}

/** Standard header block for content pages (learn, coverage, privacy, terms, support). */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-line/70 bg-surface dark:border-line">
      <div className="container-page py-12 sm:py-16">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="mt-4 max-w-3xl text-4xl text-balance sm:text-[3.1rem]">{title}</h1>
        {lead && <p className="section-sub">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
