import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "../header/icons";
import { Footer } from "../footer/Footer";
import { Header } from "../header/Header";
import { SearchProvider } from "../header/SearchProvider";
import "./entry.css";

type Action = { label: string; href: string };

type Props = {
  title: ReactNode;
  lead: string;
  /** What someone can still do today, the most useful first. */
  actions: readonly [Action, ...Action[]];
  children?: ReactNode;
};

/**
 * The page behind a doorway that is not open yet. It asks for nothing: no fields, no account, no details.
 * The private pages behind sign-in stay closed until there is access control to protect them.
 */
export function NotOpenYet({ title, lead, actions, children }: Props) {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="entry-page">
          <div className="entry-card">
            <h1>{title}</h1>
            <p className="entry-lead">{lead}</p>
            {children}
            <div className="entry-actions">
              {actions.map(({ label, href }) => (
                <Link key={href} href={href} prefetch={false}>
                  {label} <ArrowRightIcon width={17} height={17} />
                </Link>
              ))}
            </div>
          </div>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
