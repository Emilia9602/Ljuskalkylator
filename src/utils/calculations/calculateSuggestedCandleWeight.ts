import type { CandleSize } from "../../types/recipe.types";
import { mockMaterials } from "../../data/mockMaterials";
import type { MaterialDensities } from "./calculatePartWaxWeights";

function parsePositiveNumber(value: string): number | null {
    if (!value.trim()) return null;

    const number = Number(value);

    return Number.isFinite(number) && number > 0
        ? number
        : null;
}

function calculateWaxBlendDensity(
    wax: CandleSize["parts"][number]["wax"],
    densities: MaterialDensities,
): number | null {
    if (wax.length === 0) return null;

    const waxRatios = wax.map((item) => {
        const ratio = Number(item.ratio);

        if (
            !Number.isFinite(ratio) ||
            ratio < 0
        ) {
            return null;
        }

        return {
            materialId: item.materialId,
            ratio,
        };
    });

    if (waxRatios.some((item) => item === null)) {
        return null;
    }

    const validRatios = waxRatios.filter(
        (item): item is NonNullable<typeof item> => item !== null,
    );

    const totalRatio = validRatios.reduce(
        (total, item) => total + item.ratio,
        0,
    );

    if (Math.abs(totalRatio - 100) > 0.0001) {
        return null;
    }

    let totalVolumePerWeight = 0;

    for (const item of validRatios) {
        if (item.ratio === 0) continue;

        if (!item.materialId) return null;

        const density = densities.waxes?.[item.materialId];

        if (
            density === null ||
            density === undefined ||
            !Number.isFinite(density) ||
            density <= 0
        ) {
            return null;
        }

        totalVolumePerWeight +=
            (item.ratio / 100) / density;
    }

    if (
        !Number.isFinite(totalVolumePerWeight) ||
        totalVolumePerWeight <= 0
    ) {
        return null;
    }

    return 1 / totalVolumePerWeight;
}

export function calculateSuggestedCandleWeight(
    size: CandleSize,
    densities: MaterialDensities,
): number | null {
    const container = mockMaterials.find(
        (item) =>
            item.id === size.containerId &&
            item.type === "container",
    );

    const containerVolume = container?.container_volume ?? null;
    const fillPercentage = Number(size.fillPercentage);

    if (
        containerVolume === null ||
        !Number.isFinite(containerVolume) ||
        containerVolume <= 0 ||
        !Number.isFinite(fillPercentage) ||
        fillPercentage <= 0 ||
        fillPercentage > 100
    ) {
        return null;
    }

    if (size.parts.length === 0) return null;

    const parts = size.parts.map((part) => {
        if (part.unit !== "pct") return null;

        const amount = parsePositiveNumber(part.amount);

        if (amount === null) return null;

        const density = calculateWaxBlendDensity(
            part.wax,
            densities,
        );

        if (density === null) return null;

        return {
            percentage: amount,
            density,
        };
    });

    if (parts.some((part) => part === null)) {
        return null;
    }

    const validParts = parts.filter(
        (part): part is NonNullable<typeof part> => part !== null,
    );

    const totalPercentage = validParts.reduce(
        (total, part) => total + part.percentage,
        0,
    );

    if (Math.abs(totalPercentage - 100) > 0.0001) {
        return null;
    }

    const totalVolumePerWeight = validParts.reduce(
        (total, part) =>
            total + (part.percentage / 100) / part.density,
        0,
    );

    if (
        !Number.isFinite(totalVolumePerWeight) ||
        totalVolumePerWeight <= 0
    ) {
        return null;
    }

    const combinedDensity = 1 / totalVolumePerWeight;

    const effectiveVolume =
        containerVolume * (fillPercentage / 100);

    const suggestedWeight = effectiveVolume * combinedDensity;

    return Number.isFinite(suggestedWeight) && suggestedWeight > 0
        ? suggestedWeight
        : null;
}