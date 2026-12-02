import type { SizesRecipe } from "../../types/recipe.types";
import { calculateSizeWeights } from "./calculateSizeWeights";
import { calculateCandleSizeIngredients } from "./calculateCandleSizeIngredients";
import { calculateRecipeIngredients } from "./calculateRecipeIngredients";
import type { MaterialDensities } from "./calculatePartWaxWeights";

export function calculateFullRecipe(
    recipe: SizesRecipe,
    densities: MaterialDensities = {
        fragrance: null,
        dyes: {},
        waxes: {},
    },
) {
    const sizeWeights = calculateSizeWeights(recipe);

    if (!sizeWeights) return null;

    const calculatedSizes = [];

    for (const sizeWeight of sizeWeights) {
        const size = recipe.sizes.find(
            (item) => item.id === sizeWeight.sizeId,
        );

        if (!size) return null;

        const calculatedSize = calculateCandleSizeIngredients(
            size,
            sizeWeight.quantity,
            sizeWeight.finishedWeightPerCandle,
            recipe.hasFragrance,
            densities,
            recipe.fragranceMaterialId,
        );

        if (!calculatedSize) return null;

        calculatedSizes.push(calculatedSize);
    }

    return calculateRecipeIngredients(calculatedSizes);
}