import type { SizesRecipe } from "../../types/recipe.types";
import { mockContainers } from "../../data/mockMaterials";

export interface CalculatedSizeWeight {
    sizeId: string;
    quantity: number;
    finishedWeightPerCandle: number;
    finishedWeightTotal: number;
    isManual: boolean;
}

interface PreparedSize {
    sizeId: string;
    quantity: number;
    manualWeight: number | null;
    effectiveVolume: number | null;
}

function parsePositiveNumber(value: string): number | null {
    if (!value.trim()) return null;

    const number = Number(value);

    return Number.isFinite(number) && number > 0
        ? number
        : null;
}

export function calculateSizeWeights(
    recipe: SizesRecipe,
): CalculatedSizeWeight[] | null {
    if (recipe.sizes.length === 0) return null;

    const preparedSizes: PreparedSize[] = [];

    for (const size of recipe.sizes) {
        const quantity = parsePositiveNumber(size.quantity);

        if (quantity === null) return null;

        const manualWeight = size.manualWeightTotalMode?.trim()
            ? parsePositiveNumber(size.manualWeightTotalMode)
            : null;

        if (
            size.manualWeightTotalMode?.trim() &&
            manualWeight === null
        ) {
            return null;
        }

        const container = mockContainers.find(
            (item) => item.id === size.containerId,
        );

        const containerVolume = container?.volume ?? null;
        const fillPercentage = Number(size.fillPercentage);

        const effectiveVolume =
            containerVolume !== null &&
                Number.isFinite(fillPercentage) &&
                fillPercentage > 0 &&
                fillPercentage <= 100
                ? containerVolume * (fillPercentage / 100)
                : null;

        preparedSizes.push({
            sizeId: size.id,
            quantity,
            manualWeight,
            effectiveVolume,
        });
    }

    if (recipe.calculationMode === "perCandle") {
        return preparedSizes.map((size) => {
            const originalSize = recipe.sizes.find(
                (item) => item.id === size.sizeId,
            );

            if (!originalSize) return null;

            const weight = parsePositiveNumber(
                originalSize.weightPerCandle,
            );

            if (weight === null) return null;

            return {
                sizeId: size.sizeId,
                quantity: size.quantity,
                finishedWeightPerCandle: weight,
                finishedWeightTotal: weight * size.quantity,
                isManual: true,
            };
        }).some((size) => size === null)
            ? null
            : preparedSizes.map((size) => {
                const originalSize = recipe.sizes.find(
                    (item) => item.id === size.sizeId,
                )!;

                const weight = parsePositiveNumber(
                    originalSize.weightPerCandle,
                )!;

                return {
                    sizeId: size.sizeId,
                    quantity: size.quantity,
                    finishedWeightPerCandle: weight,
                    finishedWeightTotal: weight * size.quantity,
                    isManual: true,
                };
            });
    }

    const totalMass = parsePositiveNumber(recipe.totalMass);

    if (totalMass === null) return null;

    const manualSizes = preparedSizes.filter(
        (size) => size.manualWeight !== null,
    );

    const automaticSizes = preparedSizes.filter(
        (size) => size.manualWeight === null,
    );

    const manualTotal = manualSizes.reduce(
        (total, size) =>
            total + size.manualWeight! * size.quantity,
        0,
    );

    if (manualTotal > totalMass) return null;

    if (
        automaticSizes.length === 0 &&
        Math.abs(manualTotal - totalMass) > 0.000001
    ) {
        return null;
    }

    const remainingMass = totalMass - manualTotal;

    const totalEffectiveVolume = automaticSizes.reduce(
        (total, size) => {
            if (size.effectiveVolume === null) return total;

            return total + size.effectiveVolume * size.quantity;
        },
        0,
    );

    if (automaticSizes.length > 0 && totalEffectiveVolume <= 0) {
        return null;
    }

    if (
        automaticSizes.some(
            (size) => size.effectiveVolume === null,
        )
    ) {
        return null;
    }

    return preparedSizes.map((size) => {
        if (size.manualWeight !== null) {
            return {
                sizeId: size.sizeId,
                quantity: size.quantity,
                finishedWeightPerCandle: size.manualWeight,
                finishedWeightTotal:
                    size.manualWeight * size.quantity,
                isManual: true,
            };
        }

        const sizeTotalVolume =
            size.effectiveVolume! * size.quantity;

        const sizeTotalWeight =
            remainingMass *
            (sizeTotalVolume / totalEffectiveVolume);

        const weightPerCandle =
            sizeTotalWeight / size.quantity;

        return {
            sizeId: size.sizeId,
            quantity: size.quantity,
            finishedWeightPerCandle: weightPerCandle,
            finishedWeightTotal: sizeTotalWeight,
            isManual: false,
        };
    });
}