import type { CandlePart } from "../../types/recipe.types";
import { calculatePartFinishedWeights } from "./calculatePartFinishedWeights";
import {
    calculatePartWaxWeights,
    type CalculatedPartWeight,
    type MaterialDensities,
} from "./calculatePartWaxWeights";

export function calculatePartIngredients(
    parts: CandlePart[],
    totalFinishedWeight: number,
    fragrancePercentage: number,
    hasFragrance: boolean,
    densities: MaterialDensities = {
        fragrance: null,
        dyes: {},
    },
): CalculatedPartWeight[] | null {
    const finishedWeights = calculatePartFinishedWeights(
        parts.map((part) => ({
            part,
            totalFinishedWeight,
        })),
    );

    if (
        !finishedWeights ||
        finishedWeights.length !== parts.length
    ) {
        return null;
    }

    const partInputs = parts.map((part, index) => ({
        part,
        finishedWeight: finishedWeights[index].finishedWeight,
    }));

    return calculatePartWaxWeights(
        partInputs,
        fragrancePercentage,
        hasFragrance,
        densities,
    );
}