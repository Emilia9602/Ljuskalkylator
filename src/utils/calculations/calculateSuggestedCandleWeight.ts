
import type { CandleSize } from "../../types/recipe.types";
import type { MaterialDensities } from "./calculatePartWaxWeights";

function parsePositiveNumber(value: string): number | null {
    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed <= 0) {
        return null;
    }

    return parsed;
}

function calculateWaxBlendDensity(
    wax: CandleSize["parts"][number]["wax"],
    densities: MaterialDensities,
): number | null {
    if (wax.length === 0) {
        return null;
    }

    const ratios = wax.map((item) => Number(item.ratio));

    if (
        ratios.some((ratio) => !Number.isFinite(ratio) || ratio < 0)
    ) {
        return null;
    }

    const totalRatio = ratios.reduce((sum, ratio) => sum + ratio, 0);

    if (totalRatio !== 100) {
        return null;
    }

    let totalVolumePerWeight = 0;

    for (let index = 0; index < wax.length; index += 1) {
        const ratio = ratios[index];

        if (ratio === 0) {
            continue;
        }

        const materialId = wax[index].materialId;

        if (!materialId) {
            return null;
        }

        const density = densities.waxes?.[materialId];

        if (
            density === null ||
            density === undefined ||
            !Number.isFinite(density) ||
            density <= 0
        ) {
            return null;
        }

        totalVolumePerWeight += (ratio / 100) / density;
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
    containerVolume: number | null,
): number | null {
    if (
        containerVolume === null ||
        !Number.isFinite(containerVolume) ||
        containerVolume <= 0
    ) {
        return null;
    }

    const fillPercentage = parsePositiveNumber(size.fillPercentage);

    if (fillPercentage === null || fillPercentage > 100) {
        return null;
    }

    if (size.parts.length === 0) {
        return null;
    }

    const parts = size.parts.map((part) => {
        if (part.unit !== "pct") {
            return null;
        }

        const percentage = parsePositiveNumber(part.amount);

        if (percentage === null) {
            return null;
        }

        const density = calculateWaxBlendDensity(part.wax, densities);

        if (density === null) {
            return null;
        }

        return {
            percentage,
            density,
        };
    });

    if (parts.some((part) => part === null)) {
        return null;
    }

    const totalPercentage = parts.reduce(
        (sum, part) => sum + (part?.percentage ?? 0),
        0,
    );

    if (totalPercentage !== 100) {
        return null;
    }

    const combinedVolumePerWeight = parts.reduce(
        (sum, part) =>
            sum + (part!.percentage / 100) / part!.density,
        0,
    );

    if (
        !Number.isFinite(combinedVolumePerWeight) ||
        combinedVolumePerWeight <= 0
    ) {
        return null;
    }

    const combinedDensity = 1 / combinedVolumePerWeight;
    const effectiveVolume = containerVolume * (fillPercentage / 100);
    const suggestedWeight = effectiveVolume * combinedDensity;

    if (!Number.isFinite(suggestedWeight) || suggestedWeight <= 0) {
        return null;
    }

    return suggestedWeight;
}
