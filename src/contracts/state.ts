import { z } from 'zod';
import { AllergenIdSchema, DietaryFlagSchema } from './catalog.ts';

const INGREDIENT_ID_REGEX = /^[a-z0-9_]{2,40}$/;
const IDEA_ID_REGEX = /^[a-z0-9-]{3,64}$/;
const CHECKED_KEY_REGEX = /^(ing|step):[0-9]{1,3}$/;

export const UserLocalStateSchema = z.strictObject({
  schemaVersion: z.literal(1),
  pantryStapleIds: z.array(z.string().regex(INGREDIENT_ID_REGEX)).max(100),
  excludedAllergens: z.array(AllergenIdSchema).max(9),
  requiredDiets: z.array(DietaryFlagSchema).max(2),
  savedIdeaIds: z.array(z.string().regex(IDEA_ID_REGEX)).max(200),
  rescuedIdeaIds: z.array(z.string().regex(IDEA_ID_REGEX)).max(500),
  dismissedIdeaIds: z.array(z.string().regex(IDEA_ID_REGEX)).max(200),
  checkedStepsByIdea: z.record(
    z.string().regex(IDEA_ID_REGEX),
    z.array(z.string().regex(CHECKED_KEY_REGEX)).max(50),
  ),
  updatedAt: z.string(),
});

export type UserLocalState = z.infer<typeof UserLocalStateSchema>;
