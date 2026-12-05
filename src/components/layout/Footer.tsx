import { Heart, Star } from "lucide-react";
import Link from "next/link";

import { LogoMark } from "@/components/brand/Logo";
import { AFFILIATION_NOTICE, CLINICIAN_NOTICE, SITE } from "@/lib/config/site";

import { GithubMark } from "./GithubMark";

const external = { target: "_blank", rel: "noreferrer" } as const;

export function Footer() {
  return (
    <footer className="no-print relative mt-24 overflow-hidden bg-navy-deep text-on-navy">
      <div className="container-page relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <span className="font-display text-xl font-semibold">
              CauseChain<span className="text-sun">Lens</span>
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-on-navy/75">
            A cause-of-death worksheet checker for physicians, medical examiners, coroners and
            residents. Designed to collect no decedent identifiers; AI requests go only to the
            provider you choose with your own key.
          </p>
          <p className="mt-4 max-w-md rounded border border-on-navy/20 px-4 py-3 text-sm text-on-navy/85">
            {CLINICIAN_NOTICE}
          </p>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-on-navy/70">
            {AFFILIATION_NOTICE}
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            <li>
              <a
                href={SITE.repoUrl}
                {...external}
                className="inline-flex items-center gap-2 text-on-navy/85 no-underline hover:text-sun"
              >
                <GithubMark /> GitHub
              </a>
            </li>
            <li>
              <a
                href={SITE.repoUrl}
                {...external}
                className="inline-flex items-center gap-2 text-on-navy/85 no-underline hover:text-sun"
              >
                <Star aria-hidden className="size-4" /> Star on GitHub
              </a>
            </li>
            <li>
              <a
                href={SITE.newIssueUrl}
                {...external}
                className="text-on-navy/85 no-underline hover:text-sun"
              >
                Report an issue
              </a>
            </li>
            <li>
              <Link href="/privacy" className="text-on-navy/85 no-underline hover:text-sun">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-on-navy/85 no-underline hover:text-sun">
                Terms
              </Link>
            </li>
            <li>
              <Link
                href="/support"
                className="inline-flex items-center gap-2 text-on-navy/85 no-underline hover:text-sun"
              >
                <Heart aria-hidden className="size-4" /> Support
              </Link>
            </li>
            <li>
              <Link href="/coverage" className="text-on-navy/85 no-underline hover:text-sun">
                Coverage and sources
              </Link>
            </li>
            <li>
              <Link href="/learn" className="text-on-navy/85 no-underline hover:text-sun">
                Learn the principles
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="relative border-t border-on-navy/10">
        <p className="container-page py-5 text-sm text-on-navy/70">
          Developed by <span className="font-semibold text-on-navy">{SITE.developer}</span> · Open
          source · MIT
        </p>
      </div>
    </footer>
  );
}
