
import { describe, expect, it } from "vitest";
import { calculateSizeWeights } from "../calculateSizeWeights";
import type {
    CandleSize,
    SizesRecipe,
} from "../../../types/recipe.types";

const containers = [
    { id: "glasburk-120", volume: 120 },
    { id: "glasburk-200", volume: 200 },
];

function createSize(
    overrides: Partial<CandleSize> = {},
): CandleSize {
    return {
        id: "size-1",
        name: "Litet ljus",
        quantity: "1",
        containerId: "glasburk-120",
        fillPercentage: "100",
        weightPerCandle: "100",
        manualWeightTotalMode: null,
        fragrancePercentage: "8",
        parts: [],
        wicks: [],
        pricing: {
            method: "markup",
            markup: "50",
            margin: "30",
            vat: "25",
            customPrice: "",
            customBasis: "inclVat",
        },
        ...overrides,
    };
}

function createRecipe(
    overrides: Partial<SizesRecipe> = {},
): SizesRecipe {
    return {
        calculationMode: "totalMass",
        totalMass: "300",
        sizes: [createSize()],
        hasFragrance: false,
        fragranceMaterialId: null,
        ...overrides,
    };
}

describe("calculateSizeWeights", () => {
    describe("grundberäkningar", () => {
        it("beräknar vikten i läget per ljus", () => {
            const recipe = createRecipe({
                calculationMode: "perCandle",
                sizes: [
                    createSize({
                        quantity: "5",
                        weightPerCandle: "200",
                    }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toEqual([
                {
                    sizeId: "size-1",
                    quantity: 5,
                    finishedWeightPerCandle: 200,
                    finishedWeightTotal: 1000,
                    isManual: true,
                },
            ]);
        });

        it("fördelar totalvikten utifrån behållarnas volym", () => {
            const recipe = createRecipe({
                totalMass: "300",
                sizes: [
                    createSize({
                        id: "large",
                        containerId: "glasburk-200",
                    }),
                    createSize({
                        id: "small",
                        containerId: "glasburk-120",
                    }),
                ],
            });

            const result = calculateSizeWeights(recipe, containers);

            expect(result).toEqual([
                {
                    sizeId: "large",
                    quantity: 1,
                    finishedWeightPerCandle: 187.5,
                    finishedWeightTotal: 187.5,
                    isManual: false,
                },
                {
                    sizeId: "small",
                    quantity: 1,
                    finishedWeightPerCandle: 112.5,
                    finishedWeightTotal: 112.5,
                    isManual: false,
                },
            ]);
        });

        it("tar hänsyn till behållarnas fyllnadsprocent", () => {
            const recipe = createRecipe({
                totalMass: "300",
                sizes: [
                    createSize({
                        id: "large",
                        containerId: "glasburk-200",
                        fillPercentage: "50",
                    }),
                    createSize({
                        id: "small",
                        containerId: "glasburk-120",
                        fillPercentage: "100",
                    }),
                ],
            });

            const result = calculateSizeWeights(recipe, containers);

            expect(result?.[0].finishedWeightTotal).toBeCloseTo(136.363636);
            expect(result?.[1].finishedWeightTotal).toBeCloseTo(163.636364);
        });

        it("tar hänsyn till antalet ljus av varje storlek", () => {
            const recipe = createRecipe({
                totalMass: "500",
                sizes: [
                    createSize({
                        id: "large",
                        quantity: "2",
                        containerId: "glasburk-200",
                    }),
                    createSize({
                        id: "small",
                        quantity: "1",
                        containerId: "glasburk-120",
                    }),
                ],
            });

            const result = calculateSizeWeights(recipe, containers);

            expect(result?.[0].finishedWeightTotal).toBeCloseTo(384.615385);
            expect(result?.[0].finishedWeightPerCandle).toBeCloseTo(192.307692);
            expect(result?.[1].finishedWeightTotal).toBeCloseTo(115.384615);
            expect(result?.[1].finishedWeightPerCandle).toBeCloseTo(115.384615);
        });
    });

    describe("manuellt angivna vikter", () => {
        it("behåller manuellt angivna vikter och fördelar återstående vikt", () => {
            const recipe = createRecipe({
                totalMass: "500",
                sizes: [
                    createSize({
                        id: "manual",
                        quantity: "2",
                        manualWeightTotalMode: "100",
                    }),
                    createSize({
                        id: "automatic",
                        quantity: "1",
                        containerId: "glasburk-120",
                    }),
                ],
            });

            const result = calculateSizeWeights(recipe, containers);

            expect(result).toEqual([
                {
                    sizeId: "manual",
                    quantity: 2,
                    finishedWeightPerCandle: 100,
                    finishedWeightTotal: 200,
                    isManual: true,
                },
                {
                    sizeId: "automatic",
                    quantity: 1,
                    finishedWeightPerCandle: 300,
                    finishedWeightTotal: 300,
                    isManual: false,
                },
            ]);
        });

        it("returnerar null när alla manuella vikter inte motsvarar totalvikten", () => {
            const recipe = createRecipe({
                totalMass: "500",
                sizes: [
                    createSize({
                        id: "large",
                        quantity: "2",
                        manualWeightTotalMode: "100",
                    }),
                    createSize({
                        id: "small",
                        quantity: "1",
                        manualWeightTotalMode: "100",
                    }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });

        it("returnerar null när de manuella vikterna överstiger totalvikten", () => {
            const recipe = createRecipe({
                totalMass: "300",
                sizes: [
                    createSize({
                        manualWeightTotalMode: "200",
                        quantity: "2",
                    }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });
    });

    describe("ogiltiga värden", () => {
        it("returnerar null när receptet saknar storlekar", () => {
            const recipe = createRecipe({ sizes: [] });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });

        it("returnerar null när en automatisk storlek saknar behållarvolym", () => {
            const recipe = createRecipe({
                sizes: [
                    createSize({
                        containerId: "glasburk-utan-volym",
                    }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });

        it("returnerar null när antalet ljus saknas", () => {
            const recipe = createRecipe({
                sizes: [
                    createSize({ quantity: "" }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });

        it("returnerar null när totalvikten är ogiltig", () => {
            const recipe = createRecipe({
                totalMass: "abc",
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });

        it("returnerar null när den manuella vikten är ogiltig", () => {
            const recipe = createRecipe({
                sizes: [
                    createSize({
                        manualWeightTotalMode: "abc",
                    }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });

        it("returnerar null när en automatisk storlek har ogiltig fyllnadsprocent", () => {
            const recipe = createRecipe({
                sizes: [
                    createSize({
                        fillPercentage: "120",
                    }),
                ],
            });

            expect(calculateSizeWeights(recipe, containers)).toBeNull();
        });
    });
});
