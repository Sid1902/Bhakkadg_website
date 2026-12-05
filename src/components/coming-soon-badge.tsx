/** Small "Coming soon" pill shown next to a flavour name. */
export function ComingSoonBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full bg-primary/20 px-2 py-0.5 align-middle text-[10px] font-bold tracking-wider text-brand-navy uppercase ${className}`}
    >
      Coming soon
    </span>
  );
}
