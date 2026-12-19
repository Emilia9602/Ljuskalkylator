import { describe, expect, it } from "vitest";
import {
    calculateRecipeIngredients,
} from "../calculateRecipeIngredients";
import type {
    CalculatedCandleSizeIngredients,
} from "../calculateCandleSizeIngredients";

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
    describe("giltiga sammanställningar", () => {
        it("behåller de beräknade storlekarna i resultatet", () => {
            const size = createSize();

            const result = calculateRecipeIngredients([size]);

            expect(result?.sizes).toEqual([size]);
        });

        it("sammanställer samma vaxtyp från flera storlekar", () => {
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

        it("håller olika vaxtyper separerade", () => {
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

        it("sammanställer doftolja från flera storlekar", () => {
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

        it("sammanställer samma färgämne från flera storlekar", () => {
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

        it("håller olika färgämnen separerade", () => {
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

        it("sammanställer doftolja utan tilldelat material från flera storlekar", () => {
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
    });

    describe("saknade värden och densiteter", () => {
        it("returnerar null när det saknas storlekar", () => {
            expect(calculateRecipeIngredients([])).toBeNull();
        });

        it("returnerar null volym för vax när en storlek saknar densitet", () => {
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

        it("returnerar null volym för doftolja när en storlek saknar densitet", () => {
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

        it("returnerar null volym för färgämne när en storlek saknar densitet", () => {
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

        it("returnerar null total mängd vax men sammanställer volym när en mängd saknas", () => {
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

        it("returnerar null total mängd doftolja men sammanställer volym när en mängd saknas", () => {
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

        it("returnerar null total mängd färgämne men sammanställer volym när en mängd saknas", () => {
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

        it("returnerar null för doftolja när ingen storlek har doftolja", () => {
            const size = createSize({
                fragrance: null,
            });

            const result = calculateRecipeIngredients([size]);

            expect(result?.fragrance).toBeNull();
        });
    });

    describe("material utan tilldelning", () => {
        it("håller vax utan tilldelat material från olika storlekar separerade", () => {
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
    });
});