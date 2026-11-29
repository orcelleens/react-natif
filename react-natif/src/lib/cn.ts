/**
 * Class name utility for combining tailwind classes
 * Similar to clsx/classnames but optimized for NativeWind
 */

type ClassValue = string | number | boolean | undefined | null | ClassValue[] | Record<string, boolean | undefined | null>;

export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;

    if (typeof input === 'string' || typeof input === 'number') {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      classes.push(cn(...input));
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key);
      }
    }
  }

  return classes.join(' ');
}

/**
 * Variant utility for creating component variants
 */
export function createVariants<T extends Record<string, Record<string, string>>>(
  base: string,
  variants: T
) {
  type VariantKeys = keyof T;
  type VariantValues<K extends VariantKeys> = keyof T[K];

  return function getVariantClasses<
    K extends VariantKeys,
    V extends VariantValues<K>
  >(variant: K, value: V): string {
    return cn(base, variants[variant]?.[value]);
  };
}

/**
 * Responsive utility for NativeWind
 */
export function responsive(classes: Record<string, string>): string {
  const parts: string[] = [];

  if (classes.base) parts.push(classes.base);
  if (classes.sm) parts.push(`sm:${classes.sm}`);
  if (classes.md) parts.push(`md:${classes.md}`);
  if (classes.lg) parts.push(`lg:${classes.lg}`);
  if (classes.xl) parts.push(`xl:${classes.xl}`);
  if (classes['2xl']) parts.push(`2xl:${classes['2xl']}`);

  return parts.join(' ');
}

/**
 * Theme-aware color utility
 */
export function themeColor(
  color: string,
  opacity?: number
): string {
  if (opacity !== undefined) {
    return `${color}/${Math.round(opacity * 100)}`;
  }
  return color;
}