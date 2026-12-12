import { Container, SkeletonCard } from '@/components/ui';

export default function Loading() {
  return (
    <Container className="space-y-6 py-16">
      <SkeletonCard lines={2} />
      <div className="grid gap-4 md:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </Container>
  );
}
