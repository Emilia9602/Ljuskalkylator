import type { CandlePart } from "../../types/recipe.types";

export interface PartFinishedWeightInput {
    part: CandlePart;
    totalFinishedWeight: number;
}

export interface CalculatedPartFinishedWeight {
    partId: string;
    finishedWeight: number;
    percentage: number;
}

export function calculatePartFinishedWeights(
    parts: PartFinishedWeightInput[],
): CalculatedPartFinishedWeight[] | null {
    if (parts.length === 0) return null;

    const results: CalculatedPartFinishedWeight[] = [];

    for (const { part, totalFinishedWeight } of parts) {
        const amount = Number(part.amount);

        if (
            !Number.isFinite(totalFinishedWeight) ||
            totalFinishedWeight <= 0 ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return null;
        }

        const finishedWeight =
            part.unit === "pct"
                ? (totalFinishedWeight * amount) / 100
                : amount;

        if (
            !Number.isFinite(finishedWeight) ||
            finishedWeight <= 0
        ) {
            return null;
        }

        results.push({
            partId: part.id,
            finishedWeight,
            percentage: (finishedWeight / totalFinishedWeight) * 100,
        });
    }

    return results;
}