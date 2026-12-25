import Link from "next/link";
import { brand } from "@koavo/shared";

const links: readonly { href: string; label: string }[] = [
  { href: "/skills", label: "Skills" },
  { href: "/today", label: "Today" },
  { href: "/progress", label: "Progress" },
  { href: "/work", label: "Work with me" },
  { href: "/learn-anything", label: "Learn anything" },
  { href: "/results", label: "Results" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-paper-edge bg-paper">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3"
      >
        <Link href="/" className="font-semibold tracking-tight">
          {brand.name}
        </Link>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
