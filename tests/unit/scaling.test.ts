import { describe, expect, it } from 'vitest';
import type { IdeaIngredientLine } from '../../src/contracts';
import { formatKitchenQuantity, scaleIngredientLine } from '../../src/engine';

describe('Layer 1: Batch Scaling & Kitchen Fraction Formatting (BR-05)', () => {
  it.each([
    [0.25, '1/4'],
    [1 / 6, '1/6'],
    [0.33, '1/3'],
    [0.5, '1/2'],
    [0.67, '2/3'],
    [0.75, '3/4'],
    [5 / 6, '5/6'],
    [1, '1'],
    [1.5, '1 1/2'],
    [2.25, '2 1/4'],
  ])('formats %s as kitchen fraction "%s"', (value, expected) => {
    expect(formatKitchenQuantity(value)).toBe(expected);
  });

  it('scales 1/3 cup at 0.5x to "1/6 cup" and pluralizes/singularizes countable units', () => {
    const base: IdeaIngredientLine = {
      ingredientId: 'cream',
      displayName: 'Cream',
      quantity: 1 / 3,
      unit: 'cup',
      role: 'hero_leftover',
      allergens: ['dairy'],
      dietaryFlags: ['vegetarian'],
    };

    const halfThird = scaleIngredientLine(base, 0.5);
    expect(halfThird.formattedQuantity).toBe('1/6');
    expect(halfThird.unit).toBe('cup');

    const garlicClove: IdeaIngredientLine = {
      ingredientId: 'garlic',
      displayName: 'Garlic',
      quantity: 1,
      unit: 'clove',
      role: 'extra_addition',
      allergens: [],
      dietaryFlags: ['vegetarian', 'vegan'],
    };
    expect(scaleIngredientLine(garlicClove, 2).formattedQuantity).toBe('2');
    expect(scaleIngredientLine(garlicClove, 2).unit).toBe('cloves');
    expect(scaleIngredientLine(garlicClove, 1).unit).toBe('clove');

    const twoCups: IdeaIngredientLine = { ...base, quantity: 2, unit: 'cups' };
    expect(scaleIngredientLine(twoCups, 0.5).formattedQuantity).toBe('1');
    expect(scaleIngredientLine(twoCups, 0.5).unit).toBe('cup');
    expect(scaleIngredientLine(twoCups, 1).unit).toBe('cups');

    for (const unit of ['tbsp', 'tsp', 'oz', 'large']) {
      expect(scaleIngredientLine({ ...base, quantity: 1, unit }, 2).unit).toBe(unit);
    }
  });

  it('scales numeric ingredient lines proportionally for 0.5x, 1x, and 2x', () => {
    const line: IdeaIngredientLine = {
      ingredientId: 'miso',
      displayName: 'White miso paste',
      quantity: 2,
      unit: 'tbsp',
      role: 'hero_leftover',
      allergens: ['soy'],
      dietaryFlags: ['vegetarian', 'vegan'],
    };

    const half = scaleIngredientLine(line, 0.5);
    expect(half.quantity).toBe(1);
    expect(half.formattedQuantity).toBe('1');

    const single = scaleIngredientLine(line, 1);
    expect(single.quantity).toBe(2);
    expect(single.formattedQuantity).toBe('2');

    const doubled = scaleIngredientLine(line, 2);
    expect(doubled.quantity).toBe(4);
    expect(doubled.formattedQuantity).toBe('4');
  });

  it('formats 0.5x of 1 cup and 1/2 cup into clean kitchen fractions', () => {
    const oneCup: IdeaIngredientLine = {
      ingredientId: 'ricotta',
      displayName: 'Ricotta cheese',
      quantity: 1,
      unit: 'cup',
      role: 'hero_leftover',
      allergens: ['dairy'],
      dietaryFlags: ['vegetarian'],
    };
    expect(scaleIngredientLine(oneCup, 0.5).formattedQuantity).toBe('1/2');

    const halfCup: IdeaIngredientLine = {
      ...oneCup,
      quantity: 0.5,
    };
    expect(scaleIngredientLine(halfCup, 0.5).formattedQuantity).toBe('1/4');
  });

  it('leaves isToTaste lines unscaled across 0.5x, 1x, and 2x', () => {
    const saltLine: IdeaIngredientLine = {
      ingredientId: 'salt',
      displayName: 'Kosher salt',
      quantity: 0,
      unit: 'to taste',
      isToTaste: true,
      role: 'pantry_basic',
      allergens: [],
      dietaryFlags: ['vegetarian', 'vegan'],
    };

    for (const multiplier of [0.5, 1, 2] as const) {
      const scaled = scaleIngredientLine(saltLine, multiplier);
      expect(scaled.quantity).toBe(0);
      expect(scaled.formattedQuantity.toLowerCase()).toContain('to taste');
    }
  });
});
