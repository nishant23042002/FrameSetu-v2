import type { ReactNode } from "react";

export function FoundationNotice({ title, children, className = "min-h-dvh" }: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <main className={`mx-auto flex max-w-2xl flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <div className="mt-4 max-w-md text-base leading-7">{children}</div>
    </main>
  );
}
