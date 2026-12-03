import type { PartWax } from "../../types/recipe.types";

export interface CalculatedWaxAmount {
    id: string;
    materialId: string | null;
    ratio: number | null;
    amount: number | null;
}

export function calculateWaxAmounts(
    wax: PartWax[],
    totalWaxWeight: number,
): CalculatedWaxAmount[] {
    return wax.map((row) => {
        const parsedRatio = row.ratio.trim()
            ? Number(row.ratio)
            : null;

        const isValidWeight =
            Number.isFinite(totalWaxWeight) &&
            totalWaxWeight > 0;

        const isValidRatio =
            parsedRatio !== null &&
            Number.isFinite(parsedRatio) &&
            parsedRatio >= 0;

        const ratio = isValidRatio ? parsedRatio : null;

        return {
            id: row.id,
            materialId: row.materialId,
            ratio,
            amount:
                isValidWeight && isValidRatio
                    ? (totalWaxWeight * parsedRatio) / 100
                    : null,
        };
    });
}