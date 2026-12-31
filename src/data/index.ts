import { CatalogV1Schema, type CatalogV1 } from '../contracts/index.ts';
import { FOODKEEPER_GUIDANCE, FOODKEEPER_REVISION } from './foodkeeper.ts';
import { IDEAS } from './ideas.ts';
import {
  INGREDIENT_BY_ID,
  INGREDIENTS,
  NICHE_ORPHAN_INGREDIENTS,
} from './ingredients.ts';

export const CATALOG_V1: CatalogV1 = CatalogV1Schema.parse({
  version: 'catalog.v1',
  foodKeeperRevision: FOODKEEPER_REVISION,
  ingredients: INGREDIENTS,
  ideas: IDEAS,
});

export {
  FOODKEEPER_GUIDANCE,
  FOODKEEPER_REVISION,
  IDEAS,
  INGREDIENT_BY_ID,
  INGREDIENTS,
  NICHE_ORPHAN_INGREDIENTS,
};
