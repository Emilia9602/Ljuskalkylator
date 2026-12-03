import type {
    CalculatedCandleSizeIngredients,
    CalculatedIngredientSummary,
} from "./calculateCandleSizeIngredients";

export interface CalculatedRecipeIngredientSummary {
    materialId: string | null;
    amountTotal: number | null;
    volumeTotal: number | null;
}

export interface CalculatedRecipeIngredients {
    sizes: CalculatedCandleSizeIngredients[];
    wax: CalculatedRecipeIngredientSummary[];
    fragrance: CalculatedRecipeIngredientSummary | null;
    dyes: CalculatedRecipeIngredientSummary[];
}

interface IngredientRow {
    sizeId: string;
    index: number;
    ingredient: CalculatedIngredientSummary;
}

function aggregateRecipeIngredients(
    rows: IngredientRow[],
): CalculatedRecipeIngredientSummary[] {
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
        const { ingredient } = row;

        const key = ingredient.materialId
            ? `material:${ingredient.materialId}`
            : `unassigned:${row.sizeId}:${row.index}`;

        const existing = grouped.get(key);

        if (!existing) {
            grouped.set(key, {
                materialId: ingredient.materialId,
                amount: ingredient.amountTotal ?? 0,
                amountValid: ingredient.amountTotal !== null,
                volume: ingredient.volumeTotal ?? 0,
                volumeValid: ingredient.volumeTotal !== null,
            });

            continue;
        }

        if (ingredient.amountTotal === null) {
            existing.amountValid = false;
        } else if (existing.amountValid) {
            existing.amount += ingredient.amountTotal;
        }

        if (ingredient.volumeTotal === null) {
            existing.volumeValid = false;
        } else if (existing.volumeValid) {
            existing.volume += ingredient.volumeTotal;
        }
    }

    return Array.from(grouped.values()).map((item) => ({
        materialId: item.materialId,
        amountTotal: item.amountValid ? item.amount : null,
        volumeTotal: item.volumeValid ? item.volume : null,
    }));
}

export function calculateRecipeIngredients(
    sizes: CalculatedCandleSizeIngredients[],
): CalculatedRecipeIngredients | null {
    if (sizes.length === 0) return null;

    const waxRows: IngredientRow[] = sizes.flatMap((size) =>
        size.wax.map((ingredient, index) => ({
            sizeId: size.sizeId,
            index,
            ingredient,
        })),
    );

    const dyeRows: IngredientRow[] = sizes.flatMap((size) =>
        size.dyes.map((ingredient, index) => ({
            sizeId: size.sizeId,
            index,
            ingredient,
        })),
    );

    const fragranceRows: IngredientRow[] = sizes.flatMap((size) =>
        size.fragrance
            ? [
                {
                    sizeId: "recipe-fragrance",
                    index: 0,
                    ingredient: size.fragrance,
                },
            ]
            : [],
    );

    const wax = aggregateRecipeIngredients(waxRows);
    const dyes = aggregateRecipeIngredients(dyeRows);

    const fragrance = fragranceRows.length > 0
        ? aggregateRecipeIngredients(fragranceRows)[0]
        : null;

    return {
        sizes,
        wax,
        fragrance,
        dyes,
    };
}