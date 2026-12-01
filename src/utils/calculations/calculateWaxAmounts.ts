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
        const ratio = row.ratio.trim()
            ? Number(row.ratio)
            : null;

        const isValidWeight =
            Number.isFinite(totalWaxWeight) &&
            totalWaxWeight > 0;

        const isValidRatio =
            ratio !== null &&
            Number.isFinite(ratio) &&
            ratio >= 0;

        return {
            id: row.id,
            materialId: row.materialId,
            ratio,
            amount:
                isValidWeight && isValidRatio
                    ? (totalWaxWeight * ratio) / 100
                    : null,
        };
    });
}