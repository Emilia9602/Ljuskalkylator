import type { SizesRecipe } from "../../types/recipe.types";
import { calculateCandleSizeIngredients } from "./calculateCandleSizeIngredients";
import type { CalculatedCandleSizeIngredients } from "./calculateCandleSizeIngredients";
import { calculateRecipeIngredients } from "./calculateRecipeIngredients";
import type { CalculatedRecipeIngredients } from "./calculateRecipeIngredients";
import type { MaterialDensities } from "./calculatePartWaxWeights";
import {
    calculateSizeWeights,
    type SizeWeightContainer,
} from "./calculateSizeWeights";

export function calculateFullRecipe(
    recipe: SizesRecipe,
    densities: MaterialDensities = {
        fragrance: null,
        dyes: {},
        waxes: {},
    },
    containers?: readonly SizeWeightContainer[],
): CalculatedRecipeIngredients | null {
    const sizeWeights = containers
        ? calculateSizeWeights(recipe, containers)
        : calculateSizeWeights(recipe);

    if (!sizeWeights) return null;

    const calculatedSizes: CalculatedCandleSizeIngredients[] = [];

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
