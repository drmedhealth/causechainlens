import Link from "next/link";

import { PageShell } from "@/components/layout/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="container-page flex flex-col items-center py-24 text-center sm:py-32">
        <p className="smallcaps text-primary">Error 404</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">Page not found</h1>
        <p className="mt-4 max-w-md text-muted">
          This page isn&apos;t here. It may have moved, or the link may have a typo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Go to the home page
          </Link>
          <Link href="/worksheet" className="btn-outline">
            Open the worksheet
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
