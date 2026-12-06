
import type { CandlePart } from "../../types/recipe.types";
import {
    calculateWaxAmounts,
    type CalculatedWaxAmount,
} from "./calculateWaxAmounts";
import {
    convertGramsToMilliliters,
    convertMillilitersToGrams,
} from "./convertWeight";

export interface PartCalculationInput {
    part: CandlePart;
    finishedWeight: number;
}

export interface MaterialDensities {
    fragrance: number | null;
    dyes: Record<string, number | null>;
    waxes?: Record<string, number | null>;
}

export interface CalculatedDyeAmount {
    id: string;
    materialId: string | null;
    weight: number;
    volume: number | null;
}

export interface CalculatedPartWeight {
    partId: string;
    finishedWeight: number;
    waxWeight: number;
    waxAmounts: (CalculatedWaxAmount & {
        volume: number | null;
    })[];
    fragranceWeight: number;
    fragranceVolume: number | null;
    dyeWeight: number;
    dyeAmounts: CalculatedDyeAmount[];
}

interface PreparedDye {
    id: string;
    materialId: string | null;
    mode: "g" | "pct";
    value: number;
    density: number | null;
}

interface PreparedPart {
    partId: string;
    wax: CandlePart["wax"];
    finishedWeight: number;
    dyes: PreparedDye[];
    fixedDyeWeight: number;
    percentageDyeRate: number;
    fragranceMode: "g" | "pct" | "auto";
    fragranceValue: number;
}

interface FragranceCalculation {
    totalFragranceWeight: number;
    totalAutoWeight: number;
    percentageFragranceRate: number;
    fixedFragranceWeight: number;
}

function parseAmount(value: string): number | null {
    if (!value.trim()) return null;

    const amount = Number(value);

    return Number.isFinite(amount) && amount >= 0
        ? amount
        : null;
}

function isValidDensity(density: number | null): density is number {
    return (
        density !== null &&
        Number.isFinite(density) &&
        density > 0
    );
}

function preparePart(
    part: CandlePart,
    finishedWeight: number,
    hasFragrance: boolean,
    densities: MaterialDensities,
): PreparedPart | null {
    if (
        !Number.isFinite(finishedWeight) ||
        finishedWeight <= 0
    ) {
        return null;
    }

    let fixedDyeWeight = 0;
    let percentageDyeRate = 0;

    const preparedDyes: PreparedDye[] = [];

    for (const dye of part.dyes) {
        const amount = parseAmount(dye.amount);

        if (amount === null) return null;

        const density = dye.materialId
            ? densities.dyes[dye.materialId] ?? null
            : null;

        if (dye.unit === "pct") {
            percentageDyeRate += amount / 100;

            preparedDyes.push({
                id: dye.id,
                materialId: dye.materialId,
                mode: "pct",
                value: amount,
                density,
            });
        } else if (dye.unit === "g") {
            fixedDyeWeight += amount;

            preparedDyes.push({
                id: dye.id,
                materialId: dye.materialId,
                mode: "g",
                value: amount,
                density,
            });
        } else {
            if (!isValidDensity(density)) return null;

            const weight = convertMillilitersToGrams(
                amount,
                density,
            );

            if (weight === null) return null;

            fixedDyeWeight += weight;

            preparedDyes.push({
                id: dye.id,
                materialId: dye.materialId,
                mode: "g",
                value: weight,
                density,
            });
        }
    }

    const inputFragranceMode = part.fragranceMode;

    let fragranceMode: PreparedPart["fragranceMode"] =
        inputFragranceMode === "ml"
            ? "g"
            : inputFragranceMode;

    let fragranceValue = 0;

    if (hasFragrance && fragranceMode !== "auto") {
        const amount = parseAmount(part.fragranceValue);

        if (amount === null) return null;

        if (inputFragranceMode === "ml") {
            if (!isValidDensity(densities.fragrance)) {
                return null;
            }

            const weight = convertMillilitersToGrams(
                amount,
                densities.fragrance,
            );

            if (weight === null) return null;

            fragranceValue = weight;
            fragranceMode = "g";
        } else {
            fragranceValue = amount;
        }
    }

    if (!hasFragrance) {
        fragranceMode = "auto";
    }

    return {
        partId: part.id,
        wax: part.wax,
        finishedWeight,
        dyes: preparedDyes,
        fixedDyeWeight,
        percentageDyeRate,
        fragranceMode,
        fragranceValue,
    };
}

function prepareParts(
    parts: PartCalculationInput[],
    hasFragrance: boolean,
    densities: MaterialDensities,
): PreparedPart[] | null {
    const preparedParts: PreparedPart[] = [];

    for (const { part, finishedWeight } of parts) {
        const preparedPart = preparePart(
            part,
            finishedWeight,
            hasFragrance,
            densities,
        );

        if (!preparedPart) return null;

        preparedParts.push(preparedPart);
    }

    return preparedParts;
}

function calculateTotalWaxWeight(
    preparedParts: PreparedPart[],
    fragranceRate: number,
): {
    totalWaxWeight: number;
    fragranceCalculation: FragranceCalculation;
} | null {
    const totalAutoWeight = preparedParts
        .filter((part) => part.fragranceMode === "auto")
        .reduce((sum, part) => sum + part.finishedWeight, 0);

    const fixedFragranceWeight = preparedParts
        .filter((part) => part.fragranceMode === "g")
        .reduce((sum, part) => sum + part.fragranceValue, 0);

    const percentageFragranceRate = preparedParts
        .filter((part) => part.fragranceMode === "pct")
        .reduce((sum, part) => sum + part.fragranceValue / 100, 0);

    let numerator = 0;
    let denominator = 1;

    for (const part of preparedParts) {
        let fragranceCoefficient = 0;
        let fragranceOffset = 0;

        if (part.fragranceMode === "g") {
            fragranceOffset = part.fragranceValue;
        } else if (part.fragranceMode === "pct") {
            fragranceCoefficient = part.fragranceValue / 100;
        } else if (totalAutoWeight > 0) {
            const share = part.finishedWeight / totalAutoWeight;

            fragranceCoefficient =
                share * (1 - percentageFragranceRate);

            fragranceOffset = -share * fixedFragranceWeight;
        }

        const dyeDivisor = 1 + part.percentageDyeRate;

        numerator +=
            (part.finishedWeight -
                part.fixedDyeWeight -
                fragranceOffset) /
            dyeDivisor;

        denominator +=
            (fragranceRate * fragranceCoefficient) /
            dyeDivisor;
    }

    const totalWaxWeight = numerator / denominator;

    if (!Number.isFinite(totalWaxWeight) || totalWaxWeight <= 0) {
        return null;
    }

    return {
        totalWaxWeight,
        fragranceCalculation: {
            totalFragranceWeight: totalWaxWeight * fragranceRate,
            totalAutoWeight,
            percentageFragranceRate,
            fixedFragranceWeight,
        },
    };
}

function calculateFragranceWeight(
    part: PreparedPart,
    calculation: FragranceCalculation,
    hasFragrance: boolean,
): number {
    if (!hasFragrance) return 0;

    if (part.fragranceMode === "g") {
        return part.fragranceValue;
    }

    if (part.fragranceMode === "pct") {
        return (
            calculation.totalFragranceWeight *
            (part.fragranceValue / 100)
        );
    }

    if (calculation.totalAutoWeight > 0) {
        const share =
            part.finishedWeight / calculation.totalAutoWeight;

        return (
            share *
            (calculation.totalFragranceWeight *
                (1 - calculation.percentageFragranceRate) -
                calculation.fixedFragranceWeight)
        );
    }

    return 0;
}

function calculatePartResult(
    part: PreparedPart,
    fragranceCalculation: FragranceCalculation,
    hasFragrance: boolean,
    densities: MaterialDensities,
): CalculatedPartWeight {
    const fragranceWeight = calculateFragranceWeight(
        part,
        fragranceCalculation,
        hasFragrance,
    );

    const waxWeight =
        (part.finishedWeight -
            fragranceWeight -
            part.fixedDyeWeight) /
        (1 + part.percentageDyeRate);

    const dyeAmounts: CalculatedDyeAmount[] = part.dyes.map(
        (dye) => {
            const weight =
                dye.mode === "pct"
                    ? (waxWeight * dye.value) / 100
                    : dye.value;

            return {
                id: dye.id,
                materialId: dye.materialId,
                weight,
                volume: isValidDensity(dye.density)
                    ? convertGramsToMilliliters(
                        weight,
                        dye.density,
                    )
                    : null,
            };
        },
    );

    const dyeWeight = dyeAmounts.reduce(
        (sum, dye) => sum + dye.weight,
        0,
    );

    const waxAmounts = calculateWaxAmounts(
        part.wax,
        waxWeight,
    ).map((wax) => {
        const density = wax.materialId
            ? densities.waxes?.[wax.materialId] ?? null
            : null;

        return {
            ...wax,
            volume:
                wax.amount !== null && isValidDensity(density)
                    ? convertGramsToMilliliters(
                        wax.amount,
                        density,
                    )
                    : null,
        };
    });

    return {
        partId: part.partId,
        finishedWeight: part.finishedWeight,
        waxWeight,
        waxAmounts,
        fragranceWeight,
        fragranceVolume:
            isValidDensity(densities.fragrance)
                ? convertGramsToMilliliters(
                    fragranceWeight,
                    densities.fragrance,
                )
                : null,
        dyeWeight,
        dyeAmounts,
    };
}

function validateResults(
    results: CalculatedPartWeight[],
): boolean {
    return !results.some(
        (part) =>
            !Number.isFinite(part.waxWeight) ||
            part.waxWeight <= 0 ||
            !Number.isFinite(part.fragranceWeight) ||
            part.fragranceWeight < 0 ||
            !Number.isFinite(part.dyeWeight) ||
            part.dyeWeight < 0 ||
            part.dyeAmounts.some(
                (dye) =>
                    !Number.isFinite(dye.weight) ||
                    dye.weight < 0,
            ),
    );
}

export function calculatePartWaxWeights(
    parts: PartCalculationInput[],
    fragrancePercentage: number,
    hasFragrance: boolean,
    densities: MaterialDensities = {
        fragrance: null,
        dyes: {},
    },
): CalculatedPartWeight[] | null {
    if (parts.length === 0) return null;

    if (
        hasFragrance &&
        (
            !Number.isFinite(fragrancePercentage) ||
            fragrancePercentage < 0
        )
    ) {
        return null;
    }

    const fragranceRate = hasFragrance
        ? fragrancePercentage / 100
        : 0;

    const preparedParts = prepareParts(
        parts,
        hasFragrance,
        densities,
    );

    if (!preparedParts) return null;

    const calculation = calculateTotalWaxWeight(
        preparedParts,
        fragranceRate,
    );

    if (!calculation) return null;

    const results = preparedParts.map((part) =>
        calculatePartResult(
            part,
            calculation.fragranceCalculation,
            hasFragrance,
            densities,
        ),
    );

    if (!validateResults(results)) return null;

    return results;
}