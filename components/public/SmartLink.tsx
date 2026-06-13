import Link from "next/link";
import { ReactNode } from "react";

// Renders an internal Next <Link> for app paths and a plain <a> for external
// (http/mailto) or new-tab links.
export function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const external = /^(https?:|mailto:)/.test(href);
  if (external) {
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  );
}
