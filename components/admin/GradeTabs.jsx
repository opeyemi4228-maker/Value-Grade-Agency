"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

export const GRADE_TABS = [
  ["kyc", "KYC"],
  ["ai", "Grade AI"],
  ["content", "Content review"],
  ["notifications", "Notifications"],
  ["branding", "Email branding"],
  ["settings", "Settings"],
  ["team", "Team"],
];

export default function GradeTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Grade sections" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto border-b border-line px-1">
      {GRADE_TABS.map(([slug, label]) => {
        const href = `/admin/grade/${slug}`;
        const active = pathname.startsWith(href);
        return (
          <Link key={slug} href={href} aria-current={active ? "page" : undefined}
            className={clsx("-mb-px shrink-0 border-b-2 px-3 py-2.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors", active ? "border-forest text-forest" : "border-transparent text-forest/50 hover:text-forest")}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
