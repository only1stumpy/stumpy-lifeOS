const PALETTE_SIZE = 12;
/** CSS variables, defined for both themes in src/components/ui/theme-dark.css. More categories than colours reuse them in turn. */
export const SLICE_COLORS: readonly string[] = Array.from({ length: PALETTE_SIZE }, (_, index) => `var(--slice-${index})`);

export type SpendingSlice = { name: string; amountMinor: number; color: string; share: number };

/** Every category of the month as a slice, the biggest first; nothing is folded into «Прочее» (the legend names each one). */
export function buildSlices(categories: { name: string; amountMinor: number }[]): SpendingSlice[] {
  const sorted = [...categories].filter((item) => item.amountMinor > 0).sort((a, b) => b.amountMinor - a.amountMinor);
  const total = sorted.reduce((sum, item) => sum + item.amountMinor, 0);
  if (total <= 0) return [];
  return sorted.map((item, index) => ({ ...item, color: SLICE_COLORS[index % SLICE_COLORS.length], share: item.amountMinor / total }));
}
