import { cn } from '@/lib/cn';

export function Container({ className, size = 'lg', ...rest }: React.HTMLAttributes<HTMLDivElement> & { size?: 'md' | 'lg' | 'xl' }) {
  const max = { md: 'max-w-3xl', lg: 'max-w-6xl', xl: 'max-w-7xl' }[size];
  return <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', max, className)} {...rest} />;
}
