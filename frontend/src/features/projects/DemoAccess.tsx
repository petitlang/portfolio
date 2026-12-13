import { Lock } from "lucide-react";

/** The lock drawn on a link to a demo that sits behind a sign-in. */
export function AccessLock({ className = "size-3.5" }: { className?: string }) {
  return <Lock aria-hidden data-testid="access-lock" className={className} />;
}

/** Under the link to a demo behind a sign-in: how to ask for access. */
export function AccessNote({
  email,
  children,
}: {
  email: string;
  children: string;
}) {
  return (
    <p className="mt-2 text-xs leading-relaxed text-muted">
      <a
        href={`mailto:${email}`}
        className="text-muted underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
      >
        {children}
      </a>
    </p>
  );
}
