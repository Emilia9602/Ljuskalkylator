import type { SizesRecipe } from "../../types/recipe.types";
import { mockMaterials } from "../../data/mockMaterials";

export interface CalculatedSizeWeight {
    sizeId: string;
    quantity: number;
    finishedWeightPerCandle: number;
    finishedWeightTotal: number;
    isManual: boolean;
}

// Bara de fält som beräkningen behöver.
// Gör det möjligt att använda både mockmaterial och databasmaterial.
export interface SizeWeightContainer {
    id: string;
    volume: number | null;
}

const mockSizeWeightContainers: SizeWeightContainer[] = mockMaterials
    .filter((material) => material.type === "container")
    .map((material) => ({
        id: material.id,
        volume: material.container_volume,
    }));

interface PreparedSize {
    sizeId: string;
    quantity: number;
    weightPerCandle: number | null;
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
    containers: readonly SizeWeightContainer[] = mockSizeWeightContainers,
): CalculatedSizeWeight[] | null {
    if (recipe.sizes.length === 0) return null;

    const preparedSizes: PreparedSize[] = [];

    for (const size of recipe.sizes) {
        const quantity = parsePositiveNumber(size.quantity);

        if (quantity === null) return null;

        const weightPerCandle =
            recipe.calculationMode === "perCandle"
                ? parsePositiveNumber(size.weightPerCandle)
                : null;

        if (
            recipe.calculationMode === "perCandle" &&
            weightPerCandle === null
        ) {
            return null;
        }

        const manualWeight = size.manualWeightTotalMode?.trim()
            ? parsePositiveNumber(size.manualWeightTotalMode)
            : null;

        if (
            size.manualWeightTotalMode?.trim() &&
            manualWeight === null
        ) {
            return null;
        }

        const container = containers.find(
            (item) => item.id === size.containerId,
        );

        const containerVolume = container?.volume ?? null;
        const fillPercentage = Number(size.fillPercentage);

        const effectiveVolume =
            containerVolume !== null &&
                Number.isFinite(containerVolume) &&
                containerVolume > 0 &&
                Number.isFinite(fillPercentage) &&
                fillPercentage > 0 &&
                fillPercentage <= 100
                ? containerVolume * (fillPercentage / 100)
                : null;

        preparedSizes.push({
            sizeId: size.id,
            quantity,
            weightPerCandle,
            manualWeight,
            effectiveVolume,
        });
    }

    if (recipe.calculationMode === "perCandle") {
        const results: CalculatedSizeWeight[] = [];

        for (const size of preparedSizes) {
            if (size.weightPerCandle === null) return null;

            const finishedWeightTotal =
                size.weightPerCandle * size.quantity;

            if (!Number.isFinite(finishedWeightTotal)) {
                return null;
            }

            results.push({
                sizeId: size.sizeId,
                quantity: size.quantity,
                finishedWeightPerCandle: size.weightPerCandle,
                finishedWeightTotal,
                isManual: true,
            });
        }

        return results;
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

    if (!Number.isFinite(manualTotal)) return null;

    if (
        automaticSizes.length === 0 &&
        Math.abs(manualTotal - totalMass) > 0.0001
    ) {
        return null;
    }

    if (automaticSizes.length > 0 && manualTotal >= totalMass) {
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

    if (
        automaticSizes.length > 0 &&
        (
            !Number.isFinite(totalEffectiveVolume) ||
            totalEffectiveVolume <= 0
        )
    ) {
        return null;
    }

    if (
        automaticSizes.some(
            (size) => size.effectiveVolume === null,
        )
    ) {
        return null;
    }

    const results: CalculatedSizeWeight[] = [];

    for (const size of preparedSizes) {
        if (size.manualWeight !== null) {
            const finishedWeightTotal =
                size.manualWeight * size.quantity;

            if (!Number.isFinite(finishedWeightTotal)) {
                return null;
            }

            results.push({
                sizeId: size.sizeId,
                quantity: size.quantity,
                finishedWeightPerCandle: size.manualWeight,
                finishedWeightTotal,
                isManual: true,
            });

            continue;
        }

        const sizeTotalVolume =
            size.effectiveVolume! * size.quantity;

        const sizeTotalWeight =
            remainingMass *
            (sizeTotalVolume / totalEffectiveVolume);

        const weightPerCandle =
            sizeTotalWeight / size.quantity;

        if (
            !Number.isFinite(sizeTotalWeight) ||
            sizeTotalWeight <= 0 ||
            !Number.isFinite(weightPerCandle) ||
            weightPerCandle <= 0
        ) {
            return null;
        }

        results.push({
            sizeId: size.sizeId,
            quantity: size.quantity,
            finishedWeightPerCandle: weightPerCandle,
            finishedWeightTotal: sizeTotalWeight,
            isManual: false,
        });
    }

    return results;
}