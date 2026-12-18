import type { CandleSize } from "../../types/recipe.types";
import type { MaterialDensities } from "./calculatePartWaxWeights";

const DISTRIBUTION_TOLERANCE = 0.0001;

type SuggestedWeightError =
    | { type: "missing-container-volume" }
    | { type: "invalid-fill-percentage" }
    | { type: "missing-parts" }
    | { type: "invalid-part-unit" }
    | { type: "invalid-part-amount" }
    | { type: "invalid-wax-ratio" }
    | { type: "missing-wax-material" }
    | { type: "missing-wax-density"; materialIds: string[] }
    | { type: "invalid-part-distribution" }
    | { type: "invalid-calculation" };

export type SuggestedCandleWeightResult =
    | { weight: number; error: null }
    | { weight: null; error: SuggestedWeightError };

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
):
    | { density: number; error: null }
    | { density: null; error: SuggestedWeightError } {
    if (wax.length === 0) {
        return { density: null, error: { type: "invalid-wax-ratio" } };
    }

    const ratios = wax.map((item) => Number(item.ratio));

    if (ratios.some((ratio) => !Number.isFinite(ratio) || ratio < 0)) {
        return {
            density: null,
            error: { type: "invalid-wax-ratio" },
        };
    }

    const totalRatio = ratios.reduce((sum, ratio) => sum + ratio, 0);

    if (Math.abs(totalRatio - 100) > DISTRIBUTION_TOLERANCE) {
        return {
            density: null,
            error: { type: "invalid-wax-ratio" },
        };
    }

    let totalVolumePerWeight = 0;
    const missingDensityIds: string[] = [];

    for (let index = 0; index < wax.length; index += 1) {
        const ratio = ratios[index];

        if (ratio === 0) {
            continue;
        }

        const materialId = wax[index].materialId;

        if (!materialId) {
            return {
                density: null,
                error: { type: "missing-wax-material" },
            };
        }

        const density = densities.waxes?.[materialId];

        if (
            density === null ||
            density === undefined ||
            !Number.isFinite(density) ||
            density <= 0
        ) {
            missingDensityIds.push(materialId);
            continue;
        }

        totalVolumePerWeight += (ratio / 100) / density;
    }

    if (missingDensityIds.length > 0) {
        return {
            density: null,
            error: {
                type: "missing-wax-density",
                materialIds: [...new Set(missingDensityIds)],
            },
        };
    }

    if (
        !Number.isFinite(totalVolumePerWeight) ||
        totalVolumePerWeight <= 0
    ) {
        return {
            density: null,
            error: { type: "invalid-calculation" },
        };
    }

    return {
        density: 1 / totalVolumePerWeight,
        error: null,
    };
}

export function calculateSuggestedCandleWeightDetailed(
    size: CandleSize,
    densities: MaterialDensities,
    containerVolume: number | null,
): SuggestedCandleWeightResult {
    if (
        containerVolume === null ||
        !Number.isFinite(containerVolume) ||
        containerVolume <= 0
    ) {
        return {
            weight: null,
            error: { type: "missing-container-volume" },
        };
    }

    const fillPercentage = parsePositiveNumber(size.fillPercentage);

    if (fillPercentage === null || fillPercentage > 100) {
        return {
            weight: null,
            error: { type: "invalid-fill-percentage" },
        };
    }

    if (size.parts.length === 0) {
        return {
            weight: null,
            error: { type: "missing-parts" },
        };
    }

    const parts: { percentage: number; density: number }[] = [];

    for (const part of size.parts) {
        if (part.unit !== "pct") {
            return {
                weight: null,
                error: { type: "invalid-part-unit" },
            };
        }

        const percentage = parsePositiveNumber(part.amount);

        if (percentage === null) {
            return {
                weight: null,
                error: { type: "invalid-part-amount" },
            };
        }

        const blendResult = calculateWaxBlendDensity(
            part.wax,
            densities,
        );

        if (blendResult.error !== null) {
            return {
                weight: null,
                error: blendResult.error,
            };
        }

        parts.push({
            percentage,
            density: blendResult.density,
        });
    }

    const totalPercentage = parts.reduce(
        (sum, part) => sum + part.percentage,
        0,
    );

    if (
        Math.abs(totalPercentage - 100) >
        DISTRIBUTION_TOLERANCE
    ) {
        return {
            weight: null,
            error: { type: "invalid-part-distribution" },
        };
    }

    const combinedVolumePerWeight = parts.reduce(
        (sum, part) =>
            sum + (part.percentage / 100) / part.density,
        0,
    );

    if (
        !Number.isFinite(combinedVolumePerWeight) ||
        combinedVolumePerWeight <= 0
    ) {
        return {
            weight: null,
            error: { type: "invalid-calculation" },
        };
    }

    const combinedDensity = 1 / combinedVolumePerWeight;
    const effectiveVolume =
        containerVolume * (fillPercentage / 100);

    const suggestedWeight =
        effectiveVolume * combinedDensity;

    if (
        !Number.isFinite(suggestedWeight) ||
        suggestedWeight <= 0
    ) {
        return {
            weight: null,
            error: { type: "invalid-calculation" },
        };
    }

    return {
        weight: suggestedWeight,
        error: null,
    };
}

/**
 * Behålls för befintliga anrop som bara behöver själva viktförslaget.
 */
export function calculateSuggestedCandleWeight(
    size: CandleSize,
    densities: MaterialDensities,
    containerVolume: number | null,
): number | null {
    return calculateSuggestedCandleWeightDetailed(
        size,
        densities,
        containerVolume,
    ).weight;
}
