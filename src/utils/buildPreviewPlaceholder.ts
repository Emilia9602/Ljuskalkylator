import type { SizesRecipe } from "../types/recipe.types";
import type { PreviewData } from "../types/preview";

export function buildPreviewPlaceholder(
    recipe: SizesRecipe,
): PreviewData {
    const totalCandles = recipe.sizes.reduce(
        (total, size) => total + (Number(size.quantity) || 0),
        0,
    );

    const sizes = recipe.sizes.map((size) => {
        const quantity = size.quantity || "–";

        const weight =
            recipe.calculationMode === "perCandle"
                ? size.weightPerCandle
                : size.manualWeightTotalMode;

        return {
            name: size.name || "Namnlös storlek",
            meta: `${quantity} st · ${weight || "–"} g per ljus`,
            costPer: "–",
            suggestion: "–",
            custom: null,
            leftPer: "–",
            incomplete: false,
        };
    });

    return {
        candleCount: totalCandles > 0 ? String(totalCandles) : "–",
        totalWeight: "–",
        totalCost: "–",
        totalCostIncomplete: false,
        sizes,
        status: [
            {
                label: "Materialmängder",
                text: "Ej beräknade",
                color: "#9B6257",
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
        fabText: "– totalt",
    };
}