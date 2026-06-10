import { cn } from '@/lib/utils';

describe('cn utility', () => {
  it('should merge tailwind classes', () => {
    const result = cn('px-2 py-1', 'px-4');
    expect(result).toBe('py-1 px-4');
  });

  it('should handle conditional classes via clsx', () => {
    const result = cn('base', false && 'hidden', 'extra');
    expect(result).toBe('base extra');
  });

  it('should return empty string for no inputs', () => {
    expect(cn()).toBe('');
  });

  it('should handle undefined and null gracefully', () => {
    expect(cn('a', undefined, null, 'b')).toBe('a b');
  });

  it('should handle array inputs', () => {
    expect(cn(['a', 'b'])).toBe('a b');
  });
});
