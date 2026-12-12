import { Compass } from 'lucide-react';
import { Button, Container, EmptyState } from '@/components/ui';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Container className="py-20">
      <EmptyState
        icon={<Compass size={22} />}
        title="This furrow leads nowhere"
        description="The page you were looking for doesn't exist or has moved."
        action={
          <>
            <Button href="/">Back to home</Button>
            <Button href="/studio" variant="secondary">
              Open the Studio
            </Button>
          </>
        }
      />
    </Container>
  );
}
