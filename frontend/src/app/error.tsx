'use client';

import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Container, EmptyState } from '@/components/ui';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Container className="py-20">
      <EmptyState
        title="Something went wrong on this page"
        description={error.message || 'An unexpected error occurred while rendering.'}
        action={
          <>
            <Button leadingIcon={<RotateCcw size={15} />} onClick={reset}>
              Try again
            </Button>
            <Button href="/" variant="secondary">
              Back to home
            </Button>
          </>
        }
      />
    </Container>
  );
}
