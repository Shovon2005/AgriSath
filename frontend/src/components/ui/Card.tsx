import { cn } from '@/lib/cn';

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, interactive, ...rest }: DivProps & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-card border border-line bg-card shadow-card',
        interactive && 'transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift',
        className,
      )}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...rest }: DivProps) {
  return <div className={cn('flex items-start justify-between gap-4 px-5 pt-5', className)} {...rest} />;
}

export function CardTitle({ className, as: Tag = 'h2', ...rest }: React.HTMLAttributes<HTMLHeadingElement> & { as?: 'h2' | 'h3' | 'h4' }) {
  return <Tag className={cn('font-display text-lg leading-snug', className)} {...rest} />;
}

export function CardDescription({ className, ...rest }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-1 text-sm text-muted', className)} {...rest} />;
}

export function CardBody({ className, ...rest }: DivProps) {
  return <div className={cn('px-5 py-5', className)} {...rest} />;
}

export function CardFooter({ className, ...rest }: DivProps) {
  return <div className={cn('flex items-center gap-3 border-t border-line px-5 py-3 text-sm text-muted', className)} {...rest} />;
}
