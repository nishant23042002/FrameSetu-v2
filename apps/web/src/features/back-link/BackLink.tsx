import Link from "next/link";
import type { ComponentProps } from "react";
import { ArrowLeftIcon } from "../header/icons";
import "./back-link.css";

/**
 * The one "back" link for inner pages. Give it the page's parent as `href` and name that page inside it, so it works
 * for someone who opened a shared link and has no history. Make it the first thing in the page's `main`.
 */
export function BackLink({ children, ...props }: Omit<ComponentProps<typeof Link>, "className">) {
  return (
    <Link {...props} className="back-link">
      <span aria-hidden="true"><ArrowLeftIcon /></span>
      {children}
    </Link>
  );
}
