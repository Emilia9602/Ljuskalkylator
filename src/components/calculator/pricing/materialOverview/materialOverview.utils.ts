import type { SizesRecipe, CandleSize } from "../../../../types/recipe.types";
import type {
    CalculatedRecipeIngredients,
    CalculatedRecipeIngredientSummary,
} from "../../../../utils/calculations/calculateRecipeIngredients";
import type {
    CalculatedCandleSizeIngredients,
    CalculatedIngredientSummary,
} from "../../../../utils/calculations/calculateCandleSizeIngredients";
import type { MaterialGroupKey } from "../../../../utils/collectMaterials";
import type { RecipeCost } from "../../../../utils/calculations/calculateCosts";
import type { DisplayAmount } from "./materialOverview.types";

export function formatAmount(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "–";
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    });
}

export function formatCurrency(value: number): string {
    return `${new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)}\u00A0kr`;
}

export function getMaterialCostDisplay(
    recipeCosts: RecipeCost | null,
    materialId: string,
): string {
    if (!recipeCosts) return "–";

    const materialCosts = recipeCosts.sizes.flatMap((size) =>
        size.materials.filter(
            (material) => material.materialId === materialId,
        ),
    );

    if (materialCosts.length === 0) return "–";

    const knownCost = materialCosts.reduce(
        (total, material) => total + (material.costTotal ?? 0),
        0,
    );

    const isComplete = materialCosts.every(
        (material) => material.status === "complete",
    );

    if (isComplete) {
        return formatCurrency(knownCost);
    }

    return knownCost > 0
        ? `Minst ${formatCurrency(knownCost)}`
        : "Ofullständig";
}

export function isMaterialUsedInSize(
    groupKey: MaterialGroupKey,
    materialId: string,
    size: CandleSize,
    recipe: SizesRecipe,
): boolean {
    switch (groupKey) {
        case "wax":
            return size.parts.some((part) =>
                part.wax.some((wax) => wax.materialId === materialId),
            );

        case "dye":
            return size.parts.some((part) =>
                part.dyes.some((dye) => dye.materialId === materialId),
            );

        case "fragrance":
            return (
                recipe.hasFragrance &&
                recipe.fragranceMaterialId === materialId
            );

        case "wick":
            return size.wicks.some(
                (wick) => wick.materialId === materialId,
            );

        case "container":
            return size.containerId === materialId;

        default:
            return false;
    }
}

export function getMaterialUsageLabel(
    groupKey: MaterialGroupKey,
    materialId: string,
    size: CandleSize,
): string {
    if (groupKey === "wax" || groupKey === "dye") {
        const partNames = size.parts
            .filter((part) =>
                groupKey === "wax"
                    ? part.wax.some((wax) => wax.materialId === materialId)
                    : part.dyes.some((dye) => dye.materialId === materialId),
            )
            .map((part) => part.name);

        return `${size.name} · ${partNames.join(", ")}`;
    }

    return size.name;
}

export function getSizeSummary(
    groupKey: MaterialGroupKey,
    sizeResult: CalculatedCandleSizeIngredients | undefined,
    materialId: string,
): CalculatedIngredientSummary | null {
    if (!sizeResult) return null;

    switch (groupKey) {
        case "wax":
            return (
                sizeResult.wax.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "dye":
            return (
                sizeResult.dyes.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "fragrance":
            return sizeResult.fragrance?.materialId === materialId
                ? sizeResult.fragrance
                : null;

        default:
            return null;
    }
}

export function getTotalSummary(
    groupKey: MaterialGroupKey,
    calculatedRecipe: CalculatedRecipeIngredients | null,
    materialId: string,
): CalculatedRecipeIngredientSummary | null {
    if (!calculatedRecipe) return null;

    switch (groupKey) {
        case "wax":
            return (
                calculatedRecipe.wax.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "dye":
            return (
                calculatedRecipe.dyes.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "fragrance":
            return calculatedRecipe.fragrance?.materialId === materialId
                ? calculatedRecipe.fragrance
                : null;

        default:
            return null;
    }
}

export function getDisplayAmount(
    groupKey: MaterialGroupKey,
    amount: number | null | undefined,
    volume: number | null | undefined,
    density?: number | null,
): DisplayAmount {
    if (groupKey === "wax") {
        return {
            value: `${formatAmount(amount)} g`,
            extra: null,
        };
    }

    if (groupKey === "fragrance" || groupKey === "dye") {
        if (amount === null || amount === undefined) {
            return {
                value: "–",
                extra: null,
            };
        }

        const hasVolume = volume !== null && volume !== undefined;
        const missingDensity = density === null || density === undefined;

        return {
            value: hasVolume
                ? `${formatAmount(volume)} ml`
                : "ml ej tillgänglig",
            extra: `${formatAmount(amount)} g`,
            hint: !hasVolume && missingDensity
                ? "Densitet saknas i materialregistret."
                : null,
        };
    }

    return {
        value: "–",
        extra: null,
    };
}

export function getSizeCount(
    groupKey: MaterialGroupKey,
    size: CandleSize,
    materialId: string,
): number | null {
    if (groupKey === "container") {
        return size.containerId === materialId ? 1 : null;
    }

    if (groupKey === "wick") {
        const matchingWicks = size.wicks.filter(
            (wick) => wick.materialId === materialId,
        );

        if (matchingWicks.length === 0) return null;

        let total = 0;

        for (const wick of matchingWicks) {
            if (wick.quantity.trim() === "") return null;

            const quantity = Number(wick.quantity);

            if (!Number.isFinite(quantity)) return null;

            total += quantity;
        }

        return total;
    }

    return null;
}

export function getTotalCount(
    groupKey: MaterialGroupKey,
    sizes: CandleSize[],
    materialId: string,
): number | null {
    let total = 0;
    let hasValue = false;

    for (const size of sizes) {
        const countPerCandle = getSizeCount(
            groupKey,
            size,
            materialId,
        );

        if (countPerCandle === null) continue;

        if (size.quantity.trim() === "") return null;

        const candleQuantity = Number(size.quantity);

        if (!Number.isFinite(candleQuantity)) return null;

        total += countPerCandle * candleQuantity;
        hasValue = true;
    }

    return hasValue ? total : null;
}