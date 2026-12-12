import type { SizesRecipe } from "../types/recipe.types";
import type { PreviewData } from "../types/preview";
import type { CalculatedRecipeIngredients } from "./calculations/calculateRecipeIngredients";
import type {
    RecipeCost,
    SizeCost,
} from "./calculations/calculateCosts";
import { calculatePricing } from "./calculations/calculatePricing";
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

function formatCurrency(value: number | null | undefined): string {
    if (
        value === null ||
        value === undefined ||
        !Number.isFinite(value)
    ) {
        return "–";
    }

    return new Intl.NumberFormat("sv-SE", {
        style: "currency",
        currency: "SEK",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatPricePair(
    inclVat: number | null,
    exclVat: number | null,
): string {
    if (inclVat !== null && exclVat !== null) {
        return `${formatCurrency(inclVat)} inkl. · ${formatCurrency(exclVat)} exkl. moms`;
    }

    if (inclVat !== null) {
        return `${formatCurrency(inclVat)} inkl. moms`;
    }

    if (exclVat !== null) {
        return `${formatCurrency(exclVat)} exkl. moms`;
    }

    return "Kan inte beräknas än";
}

function hasKnownSizeCost(sizeCost: SizeCost): boolean {
    return sizeCost.materials.some(
        (material) => material.costPerCandle !== null,
    );
}

function buildSizeCostDisplay(
    sizeCost: SizeCost | null,
    recipeSize: SizesRecipe["sizes"][number],
) {
    if (!sizeCost) {
        return {
            costPer: "–",
            suggestion: "Kan inte beräknas än",
            custom: null,
            leftPer: "Kan inte beräknas än",
            incomplete: false,
        };
    }

    const pricingResult = calculatePricing(
        recipeSize.pricing,
        sizeCost,
    );

    const incomplete = pricingResult.status === "incomplete";
    const hasKnownCost = hasKnownSizeCost(sizeCost);

    const costPer =
        sizeCost.status === "complete" &&
            sizeCost.costPerCandle !== null
            ? formatCurrency(sizeCost.costPerCandle)
            : hasKnownCost
                ? formatCurrency(sizeCost.knownCostPerCandle)
                : "–";

    const suggestion =
        pricingResult.recommendedPriceInclVat !== null
            ? formatCurrency(pricingResult.recommendedPriceInclVat)
            : "Kan inte beräknas än";

    let custom: string | null = null;

    if (pricingResult.usesCustomPrice) {
        custom = formatPricePair(
            pricingResult.sellingPriceInclVat,
            pricingResult.sellingPriceExclVat,
        );
    }

    const remainingAmount = incomplete
        ? pricingResult.knownRemainingAmount
        : pricingResult.remainingAmount;

    const leftPer =
        remainingAmount !== null
            ? formatCurrency(remainingAmount)
            : "Kan inte beräknas än";

    return {
        costPer,
        suggestion,
        custom,
        leftPer,
        incomplete,
    };
}

function isVolumeCalculationComplete(
    calculatedRecipe: CalculatedRecipeIngredients | null,
): boolean {
    if (!calculatedRecipe) return false;

    const allIngredients = [
        ...calculatedRecipe.wax,
        ...calculatedRecipe.dyes,
        ...(calculatedRecipe.fragrance
            ? [calculatedRecipe.fragrance]
            : []),
    ];

    return (
        allIngredients.length > 0 &&
        allIngredients.every(
            (ingredient) =>
                ingredient.volumeTotal !== null &&
                Number.isFinite(ingredient.volumeTotal),
        )
    );
}

export function buildPreviewData(
    recipe: SizesRecipe,
    calculatedRecipe: CalculatedRecipeIngredients | null,
    containers: readonly SizeWeightContainer[],
    recipeCosts: RecipeCost | null,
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

        const sizeCost =
            recipeCosts?.sizes.find(
                (result) => result.sizeId === size.id,
            ) ?? null;

        const quantity = calculatedSize?.quantity ?? null;
        const weightPerCandle =
            calculatedSize?.finishedWeightPerCandle ?? null;
        const finishedWeightTotal =
            calculatedSize?.finishedWeightTotal ?? null;

        const meta = calculatedSize
            ? `${formatAmount(quantity)} st · ${formatAmount(weightPerCandle)} g per ljus · ${formatAmount(finishedWeightTotal)} g totalt`
            : `${size.quantity || "–"} st · – g per ljus`;

        const costDisplay = buildSizeCostDisplay(
            sizeCost,
            size,
        );

        return {
            name: size.name || "Namnlös storlek",
            meta,
            ...costDisplay,
        };
    });

    const hasKnownRecipeCost =
        recipeCosts?.materials.some(
            (material) => material.costTotal !== null,
        ) ?? false;

    const totalCost =
        recipeCosts?.status === "complete" &&
            recipeCosts.costTotal !== null
            ? formatCurrency(recipeCosts.costTotal)
            : recipeCosts?.status === "incomplete" &&
                hasKnownRecipeCost
                ? `Minst ${formatCurrency(recipeCosts.knownCostTotal)}`
                : "–";

    return {
        candleCount: totalCandles > 0 ? String(totalCandles) : "–",
        totalWeight:
            calculatedTotalWeight !== null
                ? `${formatAmount(calculatedTotalWeight)} g`
                : "–",
        totalCost,
        totalCostIncomplete: recipeCosts?.status === "incomplete",
        sizes,
        status: [
            {
                label: "Materialmängder",
                text: calculatedRecipe ? "Beräknade" : "Ej beräknade",
                color: "#6B625A",
            },
            {
                label: "Materialkostnader",
                text:
                    recipeCosts?.status === "complete"
                        ? "Beräknade"
                        : "Ofullständiga",
                color:
                    recipeCosts?.status === "complete"
                        ? "#3F5434"
                        : "#9B6257",
            },
            {
                label: "Volymberäkning",
                text: isVolumeCalculationComplete(calculatedRecipe)
                    ? "Beräknad"
                    : "Ofullständig",
                color: isVolumeCalculationComplete(calculatedRecipe)
                    ? "#3F5434"
                    : "#9B6257",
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
