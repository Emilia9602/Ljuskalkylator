import type { SizesRecipe } from "../../types/recipe.types";

export function getCalculatorRecipeSummary(recipe: SizesRecipe) {
    const totalCandles = recipe.sizes.reduce(
        (total, size) => total + (Number(size.quantity) || 0),
        0,
    );

    const sizesSummary = `${recipe.sizes.length} ${recipe.sizes.length === 1 ? "storlek" : "storlekar"
        } · ${totalCandles} ljus`;

    const sizesComplete = recipe.sizes.every((size) => {
        const quantity = Number(size.quantity);
        const fill = Number(size.fillPercentage);

        return (
            quantity > 0 &&
            Boolean(size.containerId) &&
            fill >= 1 &&
            fill <= 100
        );
    });

    const wickStats = recipe.sizes.reduce(
        (total, size) => {
            const wicks = size.wicks ?? [];

            const validWicks = wicks.filter(
                (wick) =>
                    Boolean(wick.materialId) &&
                    wick.quantity.trim() !== "" &&
                    Number.isInteger(Number(wick.quantity)) &&
                    Number(wick.quantity) >= 1,
            );

            const emptyRows = wicks.filter(
                (wick) =>
                    !wick.materialId && !wick.quantity.trim(),
            );

            const incompleteRows =
                wicks.length - validWicks.length - emptyRows.length;

            const sizeComplete =
                validWicks.length > 0 &&
                emptyRows.length === 0 &&
                incompleteRows === 0;

            const sizeTotal = validWicks.reduce(
                (sum, wick) =>
                    sum +
                    Number(wick.quantity) *
                    (Number(size.quantity) || 0),
                0,
            );

            return {
                entered: total.entered + sizeTotal,
                allComplete: total.allComplete && sizeComplete,
                hasWicks: total.hasWicks || validWicks.length > 0,
            };
        },
        {
            entered: 0,
            allComplete: recipe.sizes.length > 0,
            hasWicks: false,
        },
    );

    const wicksSummary = wickStats.allComplete
        ? `${wickStats.entered} vekar för ${totalCandles} ljus`
        : wickStats.hasWicks
            ? `${wickStats.entered} angivna vekar – receptet är inte komplett`
            : "Inga vekar angivna än";

    const pricingComplete = recipe.sizes.every((size) => {
        const pricing = size.pricing;

        if (!pricing) return false;

        const methodValue = Number(
            pricing.method === "markup"
                ? pricing.markup
                : pricing.margin,
        );

        const vat = Number(pricing.vat);
        const customPrice = pricing.customPrice.trim();

        const methodIsValid =
            pricing.method === "markup"
                ? methodValue >= 0
                : methodValue >= 0 && methodValue < 100;

        const vatIsValid = pricing.vat.trim() !== "" && vat >= 0;

        const customPriceIsValid =
            customPrice === "" ||
            (Number(customPrice) > 0 &&
                Number.isFinite(Number(customPrice)));

        return methodIsValid && vatIsValid && customPriceIsValid;
    });

    return {
        totalCandles,
        sizesSummary,
        sizesComplete,
        wickStats,
        wicksSummary,
        pricingComplete,
    };
}
