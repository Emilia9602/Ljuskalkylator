import type { CandleSize } from "../../types/recipe.types";
import { calculatePartIngredients } from "./calculatePartIngredients";
import type { MaterialDensities } from "./calculatePartWaxWeights";
import type { CalculatedPartWeight } from "./calculatePartWaxWeights";

export interface CalculatedIngredientSummary {
    materialId: string | null;
    amountPerCandle: number | null;
    amountTotal: number | null;
    volumePerCandle: number | null;
    volumeTotal: number | null;
}

interface IngredientRow {
    id: string;
    materialId: string | null;
    amount: number | null;
    volume: number | null;
}

export interface CalculatedCandleSizeIngredients {
    sizeId: string;
    quantity: number;
    finishedWeightPerCandle: number;
    finishedWeightTotal: number;
    parts: CalculatedPartWeight[];
    wax: CalculatedIngredientSummary[];
    fragrance: CalculatedIngredientSummary | null;
    dyes: CalculatedIngredientSummary[];
}

function aggregateIngredients(
    rows: IngredientRow[],
    quantity: number,
): CalculatedIngredientSummary[] {
    const grouped = new Map<
        string,
        {
            materialId: string | null;
            amount: number;
            amountValid: boolean;
            volume: number;
            volumeValid: boolean;
        }
    >();

    for (const row of rows) {
        const key = row.materialId
            ? `material:${row.materialId}`
            : `unassigned:${row.id}`;

        const existing = grouped.get(key);

        if (!existing) {
            grouped.set(key, {
                materialId: row.materialId,
                amount: row.amount ?? 0,
                amountValid: row.amount !== null,
                volume: row.volume ?? 0,
                volumeValid: row.volume !== null,
            });

            continue;
        }

        if (row.amount === null) {
            existing.amountValid = false;
        } else if (existing.amountValid) {
            existing.amount += row.amount;
        }

        if (row.volume === null) {
            existing.volumeValid = false;
        } else if (existing.volumeValid) {
            existing.volume += row.volume;
        }
    }

    return Array.from(grouped.values()).map((item) => {
        const amountPerCandle = item.amountValid
            ? item.amount
            : null;

        const volumePerCandle = item.volumeValid
            ? item.volume
            : null;

        return {
            materialId: item.materialId,
            amountPerCandle,
            amountTotal:
                amountPerCandle === null
                    ? null
                    : amountPerCandle * quantity,
            volumePerCandle,
            volumeTotal:
                volumePerCandle === null
                    ? null
                    : volumePerCandle * quantity,
        };
    });
}

export function calculateCandleSizeIngredients(
    size: CandleSize,
    quantity: number,
    finishedWeightPerCandle: number,
    hasFragrance: boolean,
    densities: MaterialDensities = {
        fragrance: null,
        dyes: {},
    },
    fragranceMaterialId: string | null = null,
): CalculatedCandleSizeIngredients | null {
    if (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(finishedWeightPerCandle) ||
        finishedWeightPerCandle <= 0
    ) {
        return null;
    }

    const parts = calculatePartIngredients(
        size.parts,
        finishedWeightPerCandle,
        Number(size.fragrancePercentage),
        hasFragrance,
        densities,
    );

    if (!parts) return null;

    const waxRows: IngredientRow[] = parts.flatMap((part) =>
        part.waxAmounts.map((wax) => ({
            id: wax.id,
            materialId: wax.materialId,
            amount: wax.amount,
            volume: wax.volume,
        })),
    );

    const dyeRows: IngredientRow[] = parts.flatMap((part) =>
        part.dyeAmounts.map((dye) => ({
            id: dye.id,
            materialId: dye.materialId,
            amount: dye.weight,
            volume: dye.volume,
        })),
    );

    const wax = aggregateIngredients(waxRows, quantity);
    const dyes = aggregateIngredients(dyeRows, quantity);

    let fragrance: CalculatedIngredientSummary | null = null;

    if (hasFragrance) {
        const fragranceWeight = parts.reduce(
            (total, part) => total + part.fragranceWeight,
            0,
        );

        const fragranceVolume = parts.every(
            (part) => part.fragranceVolume !== null,
        )
            ? parts.reduce(
                (total, part) => total + (part.fragranceVolume ?? 0),
                0,
            )
            : null;

        fragrance = aggregateIngredients(
            [
                {
                    id: "fragrance",
                    materialId: fragranceMaterialId,
                    amount: fragranceWeight,
                    volume: fragranceVolume,
                },
            ],
            quantity,
        )[0];
    }

    return {
        sizeId: size.id,
        quantity,
        finishedWeightPerCandle,
        finishedWeightTotal: finishedWeightPerCandle * quantity,
        parts,
        wax,
        fragrance,
        dyes,
    };
}