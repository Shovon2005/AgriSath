export { cn } from './cn';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function titleCase(text: string): string {
  return text.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
