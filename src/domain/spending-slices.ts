/** CSS variables, defined for both themes in src/components/ui/theme-dark.css. */
export const SLICE_COLORS = ["var(--slice-0)", "var(--slice-1)", "var(--slice-2)", "var(--slice-3)", "var(--slice-4)", "var(--slice-5)"] as const;
const MAX_SLICES = 5;

export type SpendingSlice = { name: string; amountMinor: number; color: string; share: number };

/** Biggest categories as slices; the rest of the month is one «Прочее» slice (only when it would hide two or more). */
export function buildSlices(categories: { name: string; amountMinor: number }[]): SpendingSlice[] {
  const sorted = [...categories].filter((item) => item.amountMinor > 0).sort((a, b) => b.amountMinor - a.amountMinor);
  const total = sorted.reduce((sum, item) => sum + item.amountMinor, 0);
  if (total <= 0) return [];
  const head = sorted.length > MAX_SLICES + 1 ? sorted.slice(0, MAX_SLICES) : sorted;
  const tail = sorted.slice(head.length);
  const rows = tail.length ? [...head, { name: "Прочее", amountMinor: tail.reduce((sum, item) => sum + item.amountMinor, 0) }] : head;
  return rows.map((item, index) => ({ ...item, color: SLICE_COLORS[index] ?? SLICE_COLORS[SLICE_COLORS.length - 1], share: item.amountMinor / total }));
}
