import Link from "next/link";
import { brand } from "@koavo/shared";

const links: readonly { href: string; label: string }[] = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/results", label: "Results" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
  { href: "/signin", label: "Sign in" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-paper-edge bg-paper-sunk">
      <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-ink-soft">
        <p className="font-medium text-ink">
          {brand.name}, said koh AH voh. {brand.tagline}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="underline-offset-4 hover:text-ink hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-ink-faint">
          {brand.name} watches and talks. It cannot click, type or change anything on your computer.
        </p>
      </div>
    </footer>
  );
}
