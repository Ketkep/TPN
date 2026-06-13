"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface Item {
  href: string;
  label: string;
}

// Navigation items are filtered server-side by ability before being passed in.
export default function Sidebar({
  groups,
}: {
  groups: { title?: string; items: Item[] }[];
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <nav className="admin-nav">
      {groups.map((group, gi) => (
        <div key={gi}>
          {group.title && <div className="nav-group">{group.title}</div>}
          {group.items.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? "active" : ""}>
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
