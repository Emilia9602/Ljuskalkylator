import { describe, expect, it } from "vitest";
import {
    calculateRecipeIngredients,
} from "./calculateRecipeIngredients";
import type {
    CalculatedCandleSizeIngredients,
} from "./calculateCandleSizeIngredients";

function createSize(
    overrides: Partial<CalculatedCandleSizeIngredients> = {},
): CalculatedCandleSizeIngredients {
    return {
        sizeId: "size-1",
        quantity: 10,
        finishedWeightPerCandle: 200,
        finishedWeightTotal: 2000,
        parts: [],
        wax: [
            {
                materialId: "soy",
                amountPerCandle: 100,
                amountTotal: 1000,
                volumePerCandle: 120,
                volumeTotal: 1200,
            },
        ],
        fragrance: {
            materialId: "fragrance-1",
            amountPerCandle: 8,
            amountTotal: 80,
            volumePerCandle: 10,
            volumeTotal: 100,
        },
        dyes: [
            {
                materialId: "dye-1",
                amountPerCandle: 1,
                amountTotal: 10,
                volumePerCandle: 0.8,
                volumeTotal: 8,
            },
        ],
        ...overrides,
    };
}

describe("calculateRecipeIngredients", () => {
    it("returns null when there are no sizes", () => {
        expect(calculateRecipeIngredients([])).toBeNull();
    });

    it("keeps the calculated sizes in the result", () => {
        const size = createSize();

        const result = calculateRecipeIngredients([size]);

        expect(result?.sizes).toEqual([size]);
    });

    it("aggregates the same wax material across sizes", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            wax: [
                {
                    materialId: "soy",
                    amountPerCandle: 50,
                    amountTotal: 500,
                    volumePerCandle: 60,
                    volumeTotal: 600,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.wax).toEqual([
            {
                materialId: "soy",
                amountTotal: 1500,
                volumeTotal: 1800,
            },
        ]);
    });

    it("keeps different wax materials separate", () => {
        const size = createSize({
            wax: [
                {
                    materialId: "soy",
                    amountPerCandle: 100,
                    amountTotal: 1000,
                    volumePerCandle: 120,
                    volumeTotal: 1200,
                },
                {
                    materialId: "paraffin",
                    amountPerCandle: 50,
                    amountTotal: 500,
                    volumePerCandle: 55,
                    volumeTotal: 550,
                },
            ],
        });

        const result = calculateRecipeIngredients([size]);

        expect(result?.wax).toEqual([
            {
                materialId: "soy",
                amountTotal: 1000,
                volumeTotal: 1200,
            },
            {
                materialId: "paraffin",
                amountTotal: 500,
                volumeTotal: 550,
            },
        ]);
    });

    it("aggregates fragrance across sizes", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            fragrance: {
                materialId: "fragrance-1",
                amountPerCandle: 4,
                amountTotal: 40,
                volumePerCandle: 5,
                volumeTotal: 50,
            },
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.fragrance).toEqual({
            materialId: "fragrance-1",
            amountTotal: 120,
            volumeTotal: 150,
        });
    });

    it("aggregates the same dye across sizes", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            dyes: [
                {
                    materialId: "dye-1",
                    amountPerCandle: 2,
                    amountTotal: 20,
                    volumePerCandle: 1.6,
                    volumeTotal: 16,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.dyes).toEqual([
            {
                materialId: "dye-1",
                amountTotal: 30,
                volumeTotal: 24,
            },
        ]);
    });

    it("keeps different dyes separate", () => {
        const size = createSize({
            dyes: [
                {
                    materialId: "dye-1",
                    amountPerCandle: 1,
                    amountTotal: 10,
                    volumePerCandle: 0.8,
                    volumeTotal: 8,
                },
                {
                    materialId: "dye-2",
                    amountPerCandle: 2,
                    amountTotal: 20,
                    volumePerCandle: 1.5,
                    volumeTotal: 15,
                },
            ],
        });

        const result = calculateRecipeIngredients([size]);

        expect(result?.dyes).toHaveLength(2);
    });

    it("returns null volume if a size has unknown density", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            wax: [
                {
                    materialId: "soy",
                    amountPerCandle: 50,
                    amountTotal: 500,
                    volumePerCandle: null,
                    volumeTotal: null,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.wax).toEqual([
            {
                materialId: "soy",
                amountTotal: 1500,
                volumeTotal: null,
            },
        ]);
    });

    it("returns null fragrance volume if a size has unknown density", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            fragrance: {
                materialId: "fragrance-1",
                amountPerCandle: 4,
                amountTotal: 40,
                volumePerCandle: null,
                volumeTotal: null,
            },
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.fragrance).toEqual({
            materialId: "fragrance-1",
            amountTotal: 120,
            volumeTotal: null,
        });
    });

    it("returns null dye volume if a size has unknown density", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            dyes: [
                {
                    materialId: "dye-1",
                    amountPerCandle: 2,
                    amountTotal: 20,
                    volumePerCandle: null,
                    volumeTotal: null,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.dyes).toEqual([
            {
                materialId: "dye-1",
                amountTotal: 30,
                volumeTotal: null,
            },
        ]);
    });

    it("returns null total amount but still aggregates volume when an amount is missing", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            wax: [
                {
                    materialId: "soy",
                    amountPerCandle: null,
                    amountTotal: null,
                    volumePerCandle: 60,
                    volumeTotal: 600,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.wax).toEqual([
            {
                materialId: "soy",
                amountTotal: null,
                volumeTotal: 1800,
            },
        ]);
    });

    it("returns null total fragrance amount but still aggregates volume when an amount is missing", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            fragrance: {
                materialId: "fragrance-1",
                amountPerCandle: null,
                amountTotal: null,
                volumePerCandle: 5,
                volumeTotal: 50,
            },
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.fragrance).toEqual({
            materialId: "fragrance-1",
            amountTotal: null,
            volumeTotal: 150,
        });
    });

    it("returns null total dye amount but still aggregates volume when an amount is missing", () => {
        const size1 = createSize();

        const size2 = createSize({
            sizeId: "size-2",
            dyes: [
                {
                    materialId: "dye-1",
                    amountPerCandle: null,
                    amountTotal: null,
                    volumePerCandle: 1.6,
                    volumeTotal: 16,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.dyes).toEqual([
            {
                materialId: "dye-1",
                amountTotal: null,
                volumeTotal: 24,
            },
        ]);
    });

    it("aggregates unassigned fragrance across sizes", () => {
        const size1 = createSize({
            fragrance: {
                materialId: null,
                amountPerCandle: 8,
                amountTotal: 80,
                volumePerCandle: 10,
                volumeTotal: 100,
            },
        });

        const size2 = createSize({
            sizeId: "size-2",
            fragrance: {
                materialId: null,
                amountPerCandle: 4,
                amountTotal: 40,
                volumePerCandle: 5,
                volumeTotal: 50,
            },
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.fragrance).toEqual({
            materialId: null,
            amountTotal: 120,
            volumeTotal: 150,
        });
    });

    it("keeps unassigned materials from different sizes separate", () => {
        const size1 = createSize({
            wax: [
                {
                    materialId: null,
                    amountPerCandle: 100,
                    amountTotal: 1000,
                    volumePerCandle: null,
                    volumeTotal: null,
                },
            ],
        });

        const size2 = createSize({
            sizeId: "size-2",
            wax: [
                {
                    materialId: null,
                    amountPerCandle: 50,
                    amountTotal: 500,
                    volumePerCandle: null,
                    volumeTotal: null,
                },
            ],
        });

        const result = calculateRecipeIngredients([
            size1,
            size2,
        ]);

        expect(result?.wax).toHaveLength(2);
    });

    it("returns null fragrance when no size has fragrance", () => {
        const size = createSize({
            fragrance: null,
        });

        const result = calculateRecipeIngredients([size]);

        expect(result?.fragrance).toBeNull();
    });
});