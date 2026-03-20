type EmptyStateProps = {
  title: string;
  description: string;
  eyebrow?: string;
};

export function EmptyState({ title, description, eyebrow = "Nothing to review yet" }: EmptyStateProps) {
  return (
    <div className="rounded-[30px] border border-dashed border-ink/16 bg-panel/80 px-8 py-12 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-steel">{eyebrow}</p>
      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-steel">{description}</p>
    </div>
  );
}
