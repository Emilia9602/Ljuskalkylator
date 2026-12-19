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
    | { type: "parts-exceed-volume" }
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

    // Delar i procent räknas som andel av ljusets vikt.
    // Delar i gram har en fast vikt och tar en fast volym i behållaren.
    const percentageParts: { percentage: number; density: number }[] = [];
    let fixedWeight = 0;
    let fixedVolume = 0;

    for (const part of size.parts) {
        if (part.unit !== "pct" && part.unit !== "g") {
            return {
                weight: null,
                error: { type: "invalid-part-unit" },
            };
        }

        const amount = parsePositiveNumber(part.amount);

        if (amount === null) {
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

        if (part.unit === "pct") {
            percentageParts.push({
                percentage: amount,
                density: blendResult.density,
            });
        } else {
            fixedWeight += amount;
            fixedVolume += amount / blendResult.density;
        }
    }

    const effectiveVolume =
        containerVolume * (fillPercentage / 100);

    // Volymen som blir kvar till delarna i procent.
    const remainingVolume = effectiveVolume - fixedVolume;

    if (remainingVolume <= DISTRIBUTION_TOLERANCE) {
        return {
            weight: null,
            error: { type: "parts-exceed-volume" },
        };
    }

    let suggestedWeight: number;

    if (percentageParts.length === 0) {
        // Bara delar i gram: ljusets vikt är summan av delarna.
        suggestedWeight = fixedWeight;
    } else {
        // Volym per gram ljus för delarna i procent.
        const percentageVolumePerWeight = percentageParts.reduce(
            (sum, part) =>
                sum + (part.percentage / 100) / part.density,
            0,
        );

        if (
            !Number.isFinite(percentageVolumePerWeight) ||
            percentageVolumePerWeight <= 0
        ) {
            return {
                weight: null,
                error: { type: "invalid-calculation" },
            };
        }

        // Vikten där delarna i procent fyller den volym som blir kvar.
        suggestedWeight = remainingVolume / percentageVolumePerWeight;
    }

    if (
        !Number.isFinite(suggestedWeight) ||
        suggestedWeight <= 0
    ) {
        return {
            weight: null,
            error: { type: "invalid-calculation" },
        };
    }

    // Delarna ska tillsammans bli 100 % av ljuset:
    // procentdelarna plus gramdelarnas andel av vikten.
    const totalPercentage =
        percentageParts.reduce(
            (sum, part) => sum + part.percentage,
            0,
        ) +
        (fixedWeight / suggestedWeight) * 100;

    if (Math.abs(totalPercentage - 100) > 0.01) {
        return {
            weight: null,
            error: { type: "invalid-part-distribution" },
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
/**
 * Ungefärlig vikt för ett fyllt ljus: behållarens volym × fyllnadsgrad ×
 * genomsnittlig densitet för delarnas vaxblandningar. Används som
 * referens för summan i sektion 3 när ingen vikt per ljus är angiven.
 */
export function calculateContainerFillWeight(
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

    const partDensities: number[] = [];

    for (const part of size.parts) {
        const blendResult = calculateWaxBlendDensity(part.wax, densities);

        if (blendResult.error === null) {
            partDensities.push(blendResult.density);
        }
    }

    if (partDensities.length === 0) return null;

    const averageDensity =
        partDensities.reduce((sum, density) => sum + density, 0) /
        partDensities.length;

    const weight =
        containerVolume * (fillPercentage / 100) * averageDensity;

    return Number.isFinite(weight) && weight > 0 ? weight : null;
}