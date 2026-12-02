import { describe, expect, it } from "vitest";
import { calculateSizeWeights } from "./calculateSizeWeights";
import type {
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types";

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
    it("returns null when there are no sizes", () => {
        const recipe = createRecipe({ sizes: [] });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("calculates weight in perCandle mode", () => {
        const recipe = createRecipe({
            calculationMode: "perCandle",
            sizes: [
                createSize({
                    quantity: "5",
                    weightPerCandle: "200",
                }),
            ],
        });

        expect(calculateSizeWeights(recipe)).toEqual([
            {
                sizeId: "size-1",
                quantity: 5,
                finishedWeightPerCandle: 200,
                finishedWeightTotal: 1000,
                isManual: true,
            },
        ]);
    });

    it("distributes total mass according to container volume", () => {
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

        const result = calculateSizeWeights(recipe);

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

    it("takes fill percentage into account", () => {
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

        const result = calculateSizeWeights(recipe);

        expect(result?.[0].finishedWeightTotal).toBeCloseTo(136.363636);
        expect(result?.[1].finishedWeightTotal).toBeCloseTo(163.636364);
    });

    it("takes the number of candles into account", () => {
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

        const result = calculateSizeWeights(recipe);

        expect(result?.[0].finishedWeightTotal).toBeCloseTo(384.615385);
        expect(result?.[0].finishedWeightPerCandle).toBeCloseTo(192.307692);
        expect(result?.[1].finishedWeightTotal).toBeCloseTo(115.384615);
        expect(result?.[1].finishedWeightPerCandle).toBeCloseTo(115.384615);
    });

    it("keeps manually entered weights and distributes the remainder", () => {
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

        const result = calculateSizeWeights(recipe);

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

    it("returns null when all sizes have manual weights that do not use the total mass", () => {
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

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("returns null when manual weights exceed total mass", () => {
        const recipe = createRecipe({
            totalMass: "300",
            sizes: [
                createSize({
                    manualWeightTotalMode: "200",
                    quantity: "2",
                }),
            ],
        });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("returns null when an automatic size has no container volume", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    containerId: "glasburk-utan-volym",
                }),
            ],
        });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("returns null when quantity is missing", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({ quantity: "" }),
            ],
        });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("returns null when total mass is invalid", () => {
        const recipe = createRecipe({
            totalMass: "abc",
        });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("returns null when manual weight is invalid", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    manualWeightTotalMode: "abc",
                }),
            ],
        });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });

    it("returns null when automatic size has invalid fill percentage", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    fillPercentage: "120",
                }),
            ],
        });

        expect(calculateSizeWeights(recipe)).toBeNull();
    });
});