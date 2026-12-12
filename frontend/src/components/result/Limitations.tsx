import { Callout } from '@/components/ui';

export function Limitations({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <Callout kind="caveat" title="Read before acting on this result">
      <ul className="list-disc space-y-1 pl-4">
        {items.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </Callout>
  );
}
