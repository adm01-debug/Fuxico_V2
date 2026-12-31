// =============================================================================
// FUXICO - Toast & Notification System Tests
// Validates sonner config and visual variants
// =============================================================================

import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const sonnerContent = fs.readFileSync(
  path.resolve(__dirname, '../../components/ui/sonner.tsx'),
  'utf-8'
);

describe('Sonner Component', () => {
  it('should use bottom-right position', () => {
    expect(sonnerContent).toContain('position="bottom-right"');
  });

  it('should enable richColors', () => {
    expect(sonnerContent).toContain('richColors');
  });

  it('should enable closeButton', () => {
    expect(sonnerContent).toContain('closeButton');
  });

  it('should not expand by default', () => {
    expect(sonnerContent).toContain('expand={false}');
  });

  it('should use theme from context', () => {
    expect(sonnerContent).toContain('useTheme');
    expect(sonnerContent).toContain('theme=');
  });

  it('should style success toasts with the success token', () => {
    expect(sonnerContent).toContain('border-success/30');
    expect(sonnerContent).toContain('bg-success/10');
  });

  it('should style error toasts with destructive', () => {
    expect(sonnerContent).toContain('destructive');
  });

  it('should style warning toasts with the warning token', () => {
    expect(sonnerContent).toContain('border-warning/30');
    expect(sonnerContent).toContain('bg-warning/10');
  });

  it('should style info toasts with the info token', () => {
    expect(sonnerContent).toContain('border-info/30');
  });

  it('should use rounded-lg for toast shape', () => {
    expect(sonnerContent).toContain('rounded-lg');
  });

  it('should use rounded-lg for buttons', () => {
    expect(sonnerContent).toContain('rounded-lg');
  });

  it('should apply shadow-lg', () => {
    expect(sonnerContent).toContain('shadow-lg');
  });

  it('should use semantic bg-background token', () => {
    expect(sonnerContent).toContain('bg-background');
  });

  it('should use semantic text-foreground token', () => {
    expect(sonnerContent).toContain('text-foreground');
  });

  it('should use semantic border-border token', () => {
    expect(sonnerContent).toContain('border-border');
  });

  it('should export toast function', () => {
    expect(sonnerContent).toContain('export { Toaster, toast }');
  });
});
