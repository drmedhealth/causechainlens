import { Coffee, ExternalLink, HandHeart, Heart, ShieldAlert, Star, Wallet } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { CopyButton } from "@/components/ui/CopyButton";
import { SITE } from "@/lib/config/site";
import { SUPPORT, supportLinks, type SupportLink } from "@/lib/support";
import { qrSvg } from "@/lib/support/qr";

export const metadata: Metadata = {
  title: "Support the project",
  description:
    "CauseChainLens is free and open source. Donations help with hosting and development: GitHub Sponsors, Ko-fi, Buy Me a Coffee, Bitcoin and Ethereum.",
  alternates: { canonical: "/support" },
};

const ICONS: Record<SupportLink["id"], typeof Heart> = {
  githubSponsors: Heart,
  kofi: Coffee,
  buyMeACoffee: Coffee,
};

const TONES: Record<SupportLink["id"], string> = {
  githubSponsors: "btn-pop",
  kofi: "btn-sun",
  buyMeACoffee: "btn-primary",
};

async function Address({ name, value, note }: { name: string; value: string; note: string }) {
  // Rendered at build time: the QR code is static SVG, no network or script.
  const svg = await qrSvg(value);
  return (
    <div className="card flex flex-col gap-5 p-5 sm:flex-row">
      <div
        role="img"
        aria-label={`QR code for the ${name} address`}
        className="size-40 shrink-0 overflow-hidden rounded-2xl bg-[#ffffff] p-1 [&_svg]:size-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div className="min-w-0 space-y-2">
        <h3 className="flex items-center gap-2 text-lg">
          <Wallet aria-hidden className="size-5 text-primary" />
          {name}
        </h3>
        <p className="font-mono text-sm break-all text-ink" translate="no">
          {value}
        </p>
        <p className="text-sm text-muted">{note}</p>
        <CopyButton value={value} label={`${name} address`} />
      </div>
    </div>
  );
}

export default function SupportPage() {
  const links = supportLinks();
  const domain = new URL(SITE.url).host;
  return (
    <PageShell>
      <PageHeader
        eyebrow="Support"
        title={<>Keep CauseChainLens free</>}
        lead="CauseChainLens is free and open source. The checker needs no account and no key; the optional AI explanation uses your own key, so there is nothing to buy or unlock. If it helps your work, a donation helps pay for hosting and keeps the rules up to date. Thank you."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          {links.map((link) => {
            const Icon = ICONS[link.id];
            return (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className={`${TONES[link.id]} max-w-full btn-lg whitespace-normal`}
              >
                <Icon aria-hidden className="size-5" />
                {link.label}
                <ExternalLink aria-hidden className="size-4" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            );
          })}
        </div>
      </PageHeader>

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="crypto-title" className="space-y-4">
          <h2 id="crypto-title" className="text-2xl">
            Crypto
          </h2>
          <p
            role="note"
            className="flex items-start gap-2 rounded-2xl border border-warn/40 bg-warn-soft p-4 text-sm text-ink"
          >
            <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-warn" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              Only send to the addresses shown on the official site ({domain}) or the official
              GitHub repository ({SITE.repoUrl.replace("https://", "")}). Forks may change them.
            </span>
          </p>
          <Address
            name="Bitcoin (BTC)"
            value={SUPPORT.btc}
            note="Native SegWit (bc1) address. Send Bitcoin only."
          />
          <Address
            name="Ethereum (ETH)"
            value={SUPPORT.eth}
            note="Send on Ethereum mainnet only. Tokens sent on other networks may be lost."
          />
        </section>

        <section aria-labelledby="help-title" className="card h-fit p-6">
          <h2 id="help-title" className="text-2xl">
            Other ways to help
          </h2>
          <ul className="mt-4 space-y-3 text-[15px]">
            <li>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-semibold"
              >
                <Star aria-hidden className="size-4 fill-sun text-sun" /> Star the repository
              </a>{" "}
              so others can find it.
            </li>
            <li>
              <a href={SITE.newIssueUrl} target="_blank" rel="noreferrer" className="font-semibold">
                Report a bug or suggest a feature
              </a>
              .
            </li>
            <li>
              Report a rule that is out of date or wrongly cited using the Rules correction issue
              form.
            </li>
            <li>
              Share CauseChainLens with a colleague who certifies deaths or teaches certification.
            </li>
          </ul>
          <p className="mt-6 flex items-center gap-2 border-t border-line/20 pt-4 text-sm text-muted">
            <HandHeart aria-hidden className="size-4 text-pop" /> Developed by {SITE.developer}.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
