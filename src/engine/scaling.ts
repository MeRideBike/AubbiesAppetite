import type { IdeaIngredientLine } from '../contracts/index.ts';

export interface ScaledIngredientLine extends IdeaIngredientLine {
  formattedQuantity: string;
}

const KITCHEN_FRACTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 0.125, label: '1/8' },
  { value: 0.25, label: '1/4' },
  { value: 1 / 3, label: '1/3' },
  { value: 0.375, label: '3/8' },
  { value: 0.5, label: '1/2' },
  { value: 0.625, label: '5/8' },
  { value: 2 / 3, label: '2/3' },
  { value: 0.75, label: '3/4' },
  { value: 0.875, label: '7/8' },
];

const FRACTION_TOLERANCE = 0.025;

export function formatKitchenQuantity(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '0';
  }

  let whole = Math.floor(value);
  let remainder = value - whole;

  if (remainder < FRACTION_TOLERANCE) {
    return String(whole);
  }
  if (1 - remainder < FRACTION_TOLERANCE) {
    whole += 1;
    return String(whole);
  }

  for (const frac of KITCHEN_FRACTIONS) {
    if (Math.abs(remainder - frac.value) <= FRACTION_TOLERANCE) {
      return whole > 0 ? `${whole} ${frac.label}` : frac.label;
    }
  }

  // Fallback to clean rounded decimal without trailing zeroes
  const rounded = Number(value.toFixed(2));
  if (rounded === Math.floor(rounded)) {
    return String(rounded);
  }
  remainder = rounded - Math.floor(rounded);
  if (remainder === 0) {
    return String(Math.floor(rounded));
  }
  return String(rounded);
}

export function scaleIngredientLine(
  line: IdeaIngredientLine,
  multiplier: number,
): ScaledIngredientLine {
  if (line.isToTaste) {
    return {
      ...line,
      quantity: 0,
      formattedQuantity: line.unit.toLowerCase().includes('to taste')
        ? line.unit
        : 'to taste',
    };
  }

  const safeMultiplier =
    Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
  const scaledQuantity = Number((line.quantity * safeMultiplier).toFixed(4));

  return {
    ...line,
    quantity: scaledQuantity,
    formattedQuantity: formatKitchenQuantity(scaledQuantity),
  };
}
