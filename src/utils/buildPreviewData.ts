
import type { SizesRecipe } from "../types/recipe.types";
import type { PreviewData } from "../types/preview";
import type { CalculatedRecipeIngredients } from "./calculations/calculateRecipeIngredients";
import {
    calculateSizeWeights,
    type SizeWeightContainer,
} from "./calculations/calculateSizeWeights";

function formatAmount(value: number | null | undefined): string {
    if (
        value === null ||
        value === undefined ||
        !Number.isFinite(value)
    ) {
        return "–";
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    });
}

export function buildPreviewData(
    recipe: SizesRecipe,
    calculatedRecipe: CalculatedRecipeIngredients | null,
    containers: readonly SizeWeightContainer[],
): PreviewData {
    const totalCandles = recipe.sizes.reduce(
        (total, size) => total + (Number(size.quantity) || 0),
        0,
    );

    const calculatedSizeWeights = calculateSizeWeights(
        recipe,
        containers,
    );

    const calculatedTotalWeight = calculatedSizeWeights
        ? calculatedSizeWeights.reduce(
            (total, size) => total + size.finishedWeightTotal,
            0,
        )
        : null;

    const sizes = recipe.sizes.map((size) => {
        const calculatedSize = calculatedSizeWeights?.find(
            (result) => result.sizeId === size.id,
        );

        const quantity = calculatedSize?.quantity ?? null;
        const weightPerCandle =
            calculatedSize?.finishedWeightPerCandle ?? null;
        const finishedWeightTotal =
            calculatedSize?.finishedWeightTotal ?? null;

        const meta = calculatedSize
            ? `${formatAmount(quantity)} st · ${formatAmount(weightPerCandle)} g per ljus · ${formatAmount(finishedWeightTotal)} g totalt`
            : `${size.quantity || "–"} st · – g per ljus`;

        return {
            name: size.name || "Namnlös storlek",
            meta,
            costPer: "–",
            suggestion: "–",
            custom: null,
            leftPer: "–",
            incomplete: false,
        };
    });

    return {
        candleCount: totalCandles > 0 ? String(totalCandles) : "–",
        totalWeight:
            calculatedTotalWeight !== null
                ? `${formatAmount(calculatedTotalWeight)} g`
                : "–",
        totalCost: "–",
        totalCostIncomplete: false,
        sizes,
        status: [
            {
                label: "Materialmängder",
                text: calculatedRecipe ? "Beräknade" : "Ej beräknade",
                color: "#6B625A",
            },
            {
                label: "Materialkostnader",
                text: "Ofullständiga",
                color: "#9B6257",
            },
            {
                label: "Volymberäkning",
                text: "Ofullständig",
                color: "#9B6257",
            },
        ],
        missing: [],
        notes: [],
        fabText:
            calculatedTotalWeight !== null
                ? `${formatAmount(calculatedTotalWeight)} g totalt`
                : "– totalt",
    };
}
