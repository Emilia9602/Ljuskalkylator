import { describe, expect, it } from "vitest";
import { calculateFullRecipe } from "./calculateFullRecipe";
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types";

function createPart(
    overrides: Partial<CandlePart> = {},
): CandlePart {
    return {
        id: "part-1",
        name: "Huvuddel",
        type: "layer",
        amount: "100",
        unit: "pct",
        sourceTemplateId: null,
        sourceTemplateName: null,
        wax: [
            {
                id: "wax-1",
                materialId: "sojavax",
                ratio: "100",
            },
        ],
        dyes: [],
        fragranceValue: "",
        fragranceMode: "auto",
        ...overrides,
    };
}

function createSize(
    overrides: Partial<CandleSize> = {},
): CandleSize {
    return {
        id: "size-1",
        name: "Litet ljus",
        quantity: "5",
        containerId: "glasburk-120",
        fillPercentage: "100",
        weightPerCandle: "100",
        manualWeightTotalMode: null,
        fragrancePercentage: "8",
        parts: [createPart()],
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
        calculationMode: "perCandle",
        totalMass: "",
        sizes: [createSize()],
        hasFragrance: false,
        fragranceMaterialId: null,
        ...overrides,
    };
}

describe("calculateFullRecipe", () => {
    it("calculates a recipe with one size", () => {
        const recipe = createRecipe();

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result?.sizes).toHaveLength(1);
        expect(result?.sizes[0].quantity).toBe(5);
        expect(result?.sizes[0].finishedWeightPerCandle).toBe(100);
        expect(result?.sizes[0].finishedWeightTotal).toBe(500);
    });

    it("calculates a recipe with multiple sizes", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "5",
                    weightPerCandle: "100",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result?.sizes).toHaveLength(2);
        expect(result?.sizes[0].finishedWeightTotal).toBe(500);
        expect(result?.sizes[1].finishedWeightTotal).toBe(600);
    });

    it("aggregates the same wax material across sizes", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "5",
                    weightPerCandle: "100",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result?.wax).toHaveLength(1);
        expect(result?.wax[0].materialId).toBe("sojavax");
        expect(result?.wax[0].amountTotal).toBeCloseTo(1100);
    });

    it("calculates a recipe using totalMass mode", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            sizes: [
                createSize({
                    id: "large",
                    quantity: "1",
                    containerId: "glasburk-200",
                }),
                createSize({
                    id: "small",
                    quantity: "1",
                    containerId: "glasburk-120",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result?.sizes).toHaveLength(2);
        expect(result?.sizes[0].finishedWeightTotal).toBeCloseTo(187.5);
        expect(result?.sizes[1].finishedWeightTotal).toBeCloseTo(112.5);
        expect(result?.wax[0].amountTotal).toBeCloseTo(300);
    });

    it("calculates fragrance when the recipe is scented", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: 0.9,
            dyes: {},
            waxes: {},
        });

        expect(result?.fragrance).not.toBeNull();
        expect(result?.fragrance?.materialId).toBe("golden-amber");
        expect(result?.fragrance?.amountTotal).toBeCloseTo(100 / 1.08 * 0.08 * 5);
        expect(result?.fragrance?.volumeTotal).not.toBeNull();
    });

    it("converts wax amounts to milliliters using material density", () => {
        const recipe = createRecipe();

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {
                sojavax: 0.85,
            },
        });

        expect(result?.wax[0].amountTotal).toBeCloseTo(500);
        expect(result?.wax[0].volumeTotal).toBeCloseTo(500 / 0.85);
    });

    it("returns null when size weight calculation fails", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    weightPerCandle: "",
                }),
            ],
        });

        expect(calculateFullRecipe(recipe)).toBeNull();
    });

    it("returns null when ingredient calculation fails", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    parts: [],
                }),
            ],
        });

        expect(calculateFullRecipe(recipe)).toBeNull();
    });

    it("returns null when there are no sizes", () => {
        const recipe = createRecipe({
            sizes: [],
        });

        expect(calculateFullRecipe(recipe)).toBeNull();
    });

    it("keeps different wax materials separate across sizes", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "5",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            wax: [
                                {
                                    id: "wax-1",
                                    materialId: "sojavax",
                                    ratio: "100",
                                },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    parts: [
                        createPart({
                            wax: [
                                {
                                    id: "wax-2",
                                    materialId: "paraffin",
                                    ratio: "100",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        expect(
            result!.wax.find((item) => item.materialId === "sojavax")?.amountTotal,
        ).toBeCloseTo(500);

        expect(
            result!.wax.find((item) => item.materialId === "paraffin")?.amountTotal,
        ).toBeCloseTo(600);
    });

    it("aggregates the same dye across sizes when using grams and milliliters", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "5",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "2",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-2",
                                    materialId: "rosa",
                                    amount: "3",
                                    unit: "ml",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {
                rosa: 0.8,
            },
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].materialId).toBe("rosa");

        // 5 × 2 g + 3 × (3 ml × 0,8 g/ml) = 17,2 g
        expect(result!.dyes[0].amountTotal).toBeCloseTo(17.2);

        // 5 × (2 g / 0,8) + 3 × 3 ml = 21,5 ml
        expect(result!.dyes[0].volumeTotal).toBeCloseTo(21.5);
    });

    it("aggregates fragrance across sizes using the same fragrance material", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "5",
                    weightPerCandle: "100",
                    fragrancePercentage: "8",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    fragrancePercentage: "10",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: 0.9,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBe("golden-amber");

        // Litet: 5 × (100 / 1,08 × 0,08)
        // Stort: 3 × (200 / 1,10 × 0,10)
        const expectedGrams =
            5 * (100 / 1.08 * 0.08) +
            3 * (200 / 1.1 * 0.1);

        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedGrams);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(expectedGrams / 0.9);
    });

    it("aggregates fragrance in grams when density is missing across sizes", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "5",
                    weightPerCandle: "100",
                    fragrancePercentage: "8",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    fragrancePercentage: "10",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();

        const expectedGrams =
            5 * (100 / 1.08 * 0.08) +
            3 * (200 / 1.1 * 0.1);

        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedGrams);
        expect(result!.fragrance!.volumeTotal).toBeNull();
    });

    it("calculates and aggregates wax, fragrance and dyes across multiple sizes", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                    fragrancePercentage: "8",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "1",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    fragrancePercentage: "10",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-2",
                                    materialId: "bla",
                                    amount: "2",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: 0.9,
            dyes: {
                rosa: 0.8,
                bla: 1.2,
            },
            waxes: {
                sojavax: 0.85,
            },
        });

        expect(result).not.toBeNull();

        // Färdig vikt minus färgämne och doft ger vaxvikten.
        const smallWax = (100 - 1) / 1.08;
        const largeWax = (200 - 2) / 1.1;

        const expectedWax =
            2 * smallWax +
            3 * largeWax;

        expect(result!.wax[0].amountTotal).toBeCloseTo(expectedWax);
        expect(result!.wax[0].volumeTotal).toBeCloseTo(expectedWax / 0.85);

        // Doftprocenten beräknas på vaxvikten.
        const expectedFragrance =
            2 * (smallWax * 0.08) +
            3 * (largeWax * 0.1);

        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedFragrance);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(
            expectedFragrance / 0.9,
        );

        // Färgämnena sammanställs separat per material.
        expect(result!.dyes).toHaveLength(2);

        expect(
            result!.dyes.find((item) => item.materialId === "rosa")?.amountTotal,
        ).toBeCloseTo(2);

        expect(
            result!.dyes.find((item) => item.materialId === "bla")?.amountTotal,
        ).toBeCloseTo(6);
    });

    it("aggregates the same wax material with different proportions across sizes", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            wax: [
                                {
                                    id: "wax-1",
                                    materialId: "sojavax",
                                    ratio: "60",
                                },
                                {
                                    id: "wax-2",
                                    materialId: "paraffin",
                                    ratio: "40",
                                },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    parts: [
                        createPart({
                            wax: [
                                {
                                    id: "wax-3",
                                    materialId: "sojavax",
                                    ratio: "30",
                                },
                                {
                                    id: "wax-4",
                                    materialId: "paraffin",
                                    ratio: "70",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        // Litet: 2 × 100 g, varav 60 % soja och 40 % paraffin.
        // Stort: 3 × 200 g, varav 30 % soja och 70 % paraffin.
        expect(
            result!.wax.find((item) => item.materialId === "sojavax")?.amountTotal,
        ).toBeCloseTo(300);

        expect(
            result!.wax.find((item) => item.materialId === "paraffin")?.amountTotal,
        ).toBeCloseTo(500);
    });

    it("uses the supplied wax density when aggregating across sizes", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {
                sojavax: 0.8,
            },
        });

        expect(result).not.toBeNull();

        const totalWax = 2 * 100 + 3 * 200;

        expect(result!.wax[0].amountTotal).toBeCloseTo(totalWax);
        expect(result!.wax[0].volumeTotal).toBeCloseTo(totalWax / 0.8);
    });

    it("calculates totalMass with both manual and automatic size weights", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            sizes: [
                createSize({
                    id: "manual",
                    quantity: "1",
                    containerId: "glasburk-200",
                    manualWeightTotalMode: "100",
                }),
                createSize({
                    id: "automatic",
                    quantity: "1",
                    containerId: "glasburk-120",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.sizes).toHaveLength(2);

        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(100);
        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(100);

        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(200);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(200);

        expect(result!.wax[0].amountTotal).toBeCloseTo(300);
    });

    it("distributes totalMass across automatic sizes using volume, fill percentage and quantity", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "600",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    containerId: "glasburk-120",
                    fillPercentage: "50",
                    manualWeightTotalMode: null,
                }),
                createSize({
                    id: "large",
                    quantity: "2",
                    containerId: "glasburk-200",
                    fillPercentage: "100",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        // Small: 120 ml × 50 % × 2 = 120 ml
        // Large: 200 ml × 100 % × 2 = 400 ml
        // Total effective volume: 520 ml

        const expectedSmallTotal = 600 * (120 / 520);
        const expectedLargeTotal = 600 * (400 / 520);

        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(expectedSmallTotal);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(expectedLargeTotal);

        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(
            expectedSmallTotal / 2,
        );
        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(
            expectedLargeTotal / 2,
        );

        expect(
            result!.sizes.reduce(
                (total, size) => total + size.finishedWeightTotal,
                0,
            ),
        ).toBeCloseTo(600);
    });

    it("returns null when all manual size weights do not match totalMass", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "1",
                    manualWeightTotalMode: "100",
                }),
                createSize({
                    id: "large",
                    quantity: "1",
                    manualWeightTotalMode: "150",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).toBeNull();
    });

    it("returns null when automatic totalMass calculation has no container volume", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            sizes: [
                createSize({
                    id: "unknown-volume",
                    quantity: "2",
                    containerId: "glasburk-utan-volym",
                    fillPercentage: "100",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).toBeNull();
    });

    it("calculates totalMass when all manual size weights match the total", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "500",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    manualWeightTotalMode: "100",
                }),
                createSize({
                    id: "large",
                    quantity: "2",
                    manualWeightTotalMode: "150",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(200);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(300);
        expect(result!.wax[0].amountTotal).toBeCloseTo(500);
    });

    it("distributes totalMass according to quantity when container volumes are equal", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "600",
            sizes: [
                createSize({
                    id: "size-a",
                    quantity: "1",
                    containerId: "glasburk-120",
                    fillPercentage: "100",
                    manualWeightTotalMode: null,
                }),
                createSize({
                    id: "size-b",
                    quantity: "3",
                    containerId: "glasburk-120",
                    fillPercentage: "100",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        // Storlek A får 150 g totalt, storlek B får 450 g totalt.
        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(150);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(450);

        // Varje ljus får samma vikt eftersom behållarna är lika stora.
        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(150);
        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(150);

        expect(result!.wax[0].amountTotal).toBeCloseTo(600);
    });

    it("returns null when manual size weights exceed totalMass", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            sizes: [
                createSize({
                    id: "manual",
                    quantity: "2",
                    manualWeightTotalMode: "200",
                }),
                createSize({
                    id: "automatic",
                    quantity: "1",
                    containerId: "glasburk-120",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).toBeNull();
    });

    it("aggregates fragrance distributed across multiple parts", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    quantity: "3",
                    weightPerCandle: "200",
                    fragrancePercentage: "8",
                    parts: [
                        createPart({
                            id: "part-1",
                            amount: "60",
                            fragranceMode: "auto",
                        }),
                        createPart({
                            id: "part-2",
                            amount: "40",
                            fragranceMode: "auto",
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        const size = result!.sizes[0];

        expect(size.fragrance!.amountPerCandle).toBeCloseTo(
            size.parts.reduce(
                (total, part) => total + part.fragranceWeight,
                0,
            ),
        );

        expect(size.fragrance!.amountTotal).toBeCloseTo(
            size.fragrance!.amountPerCandle! * 3,
        );

        expect(result!.fragrance!.amountTotal).toBeCloseTo(
            size.fragrance!.amountTotal!,
        );
    });

    it("calculates wax, fragrance and dyes correctly in totalMass mode", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "1",
                    manualWeightTotalMode: "100",
                    fragrancePercentage: "8",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "1",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "1",
                    manualWeightTotalMode: "200",
                    fragrancePercentage: "8",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-2",
                                    materialId: "bla",
                                    amount: "2",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        const smallWax = (100 - 1) / 1.08;
        const largeWax = (200 - 2) / 1.08;
        const expectedWax = smallWax + largeWax;
        const expectedFragrance = expectedWax * 0.08;

        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(100);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(200);

        expect(result!.wax[0].amountTotal).toBeCloseTo(expectedWax);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedFragrance);

        expect(
            result!.dyes.find((item) => item.materialId === "rosa")?.amountTotal,
        ).toBeCloseTo(1);

        expect(
            result!.dyes.find((item) => item.materialId === "bla")?.amountTotal,
        ).toBeCloseTo(2);

        expect(
            result!.wax.reduce((total, item) => total + (item.amountTotal ?? 0), 0)
            + (result!.fragrance!.amountTotal ?? 0)
            + result!.dyes.reduce((total, item) => total + (item.amountTotal ?? 0), 0),
        ).toBeCloseTo(300);
    });

    it("aggregates the same dye used in grams and percentage across parts", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            id: "part-1",
                            amount: "50",
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "1",
                                    unit: "g",
                                },
                            ],
                        }),
                        createPart({
                            id: "part-2",
                            amount: "50",
                            dyes: [
                                {
                                    id: "dye-2",
                                    materialId: "rosa",
                                    amount: "1",
                                    unit: "pct",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        // Första delen: 1 g färgämne.
        // Andra delen: 1 % av delens vaxvikt.
        const secondPartWax = 50 / 1.01;
        const expectedDyePerCandle = 1 + secondPartWax * 0.01;

        expect(result!.sizes[0].dyes).toHaveLength(1);
        expect(result!.sizes[0].dyes[0].materialId).toBe("rosa");
        expect(result!.sizes[0].dyes[0].amountPerCandle).toBeCloseTo(
            expectedDyePerCandle,
        );
        expect(result!.sizes[0].dyes[0].amountTotal).toBeCloseTo(
            expectedDyePerCandle * 2,
        );
        expect(result!.dyes[0].amountTotal).toBeCloseTo(
            expectedDyePerCandle * 2,
        );
    });

    it("keeps dye grams aggregated when density is unknown", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "1",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-2",
                                    materialId: "rosa",
                                    amount: "2",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: { rosa: null },
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].materialId).toBe("rosa");
        expect(result!.dyes[0].amountTotal).toBeCloseTo(8);
        expect(result!.dyes[0].volumeTotal).toBeNull();
    });

    it("calculates the same fragrance with different percentages across sizes", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                    fragrancePercentage: "8",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                    fragrancePercentage: "10",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        const smallWax = 100 / 1.08;
        const largeWax = 200 / 1.1;

        const expectedFragrance =
            2 * smallWax * 0.08 +
            3 * largeWax * 0.1;

        expect(result!.sizes[0].fragrance!.amountPerCandle).toBeCloseTo(
            smallWax * 0.08,
        );
        expect(result!.sizes[1].fragrance!.amountPerCandle).toBeCloseTo(
            largeWax * 0.1,
        );
        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedFragrance);
    });

    it("aggregates wax types correctly when parts have different wax ratios", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    quantity: "1",
                    weightPerCandle: "200",
                    parts: [
                        createPart({
                            id: "part-1",
                            amount: "50",
                            wax: [
                                { id: "wax-1", materialId: "sojavax", ratio: "60" },
                                { id: "wax-2", materialId: "paraffin", ratio: "40" },
                            ],
                        }),
                        createPart({
                            id: "part-2",
                            amount: "50",
                            wax: [
                                { id: "wax-3", materialId: "sojavax", ratio: "30" },
                                { id: "wax-4", materialId: "paraffin", ratio: "70" },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        // 100 g vax i varje del.
        // Del 1: 60 g soja, 40 g paraffin.
        // Del 2: 30 g soja, 70 g paraffin.
        expect(
            result!.wax.find((item) => item.materialId === "sojavax")?.amountTotal,
        ).toBeCloseTo(90);

        expect(
            result!.wax.find((item) => item.materialId === "paraffin")?.amountTotal,
        ).toBeCloseTo(110);
    });

    it("keeps wax grams aggregated when one wax density is unknown", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            wax: [
                                { id: "wax-1", materialId: "sojavax", ratio: "60" },
                                { id: "wax-2", materialId: "paraffin", ratio: "40" },
                            ],
                        }),
                    ],
                }),
                createSize({
                    id: "large",
                    quantity: "1",
                    weightPerCandle: "200",
                    parts: [
                        createPart({
                            wax: [
                                { id: "wax-3", materialId: "sojavax", ratio: "30" },
                                { id: "wax-4", materialId: "paraffin", ratio: "70" },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {
                sojavax: 0.8,
                paraffin: null,
            },
        });

        expect(result).not.toBeNull();

        const soy = result!.wax.find((item) => item.materialId === "sojavax");
        const paraffin = result!.wax.find((item) => item.materialId === "paraffin");

        expect(soy?.amountTotal).toBeCloseTo(180);
        expect(soy?.volumeTotal).toBeCloseTo(225);

        expect(paraffin?.amountTotal).toBeCloseTo(220);
        expect(paraffin?.volumeTotal).toBeNull();
    });

    it("aggregates repeated wax rows with the same material in one part", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            wax: [
                                { id: "wax-1", materialId: "sojavax", ratio: "30" },
                                { id: "wax-2", materialId: "sojavax", ratio: "20" },
                                { id: "wax-3", materialId: "paraffin", ratio: "50" },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        expect(
            result!.wax.find((item) => item.materialId === "sojavax")?.amountTotal,
        ).toBeCloseTo(100);

        expect(
            result!.wax.find((item) => item.materialId === "paraffin")?.amountTotal,
        ).toBeCloseTo(100);
    });

    it("aggregates repeated dye rows with the same material in one part", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "1",
                                    unit: "g",
                                },
                                {
                                    id: "dye-2",
                                    materialId: "rosa",
                                    amount: "2",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].materialId).toBe("rosa");
        expect(result!.dyes[0].amountTotal).toBeCloseTo(6);
    });

    it("converts fragrance ml to grams before distributing remaining fragrance", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "200",
                    fragrancePercentage: "8",
                    parts: [
                        createPart({
                            id: "part-1",
                            amount: "60",
                            fragranceMode: "ml",
                            fragranceValue: "2",
                        }),
                        createPart({
                            id: "part-2",
                            amount: "40",
                            fragranceMode: "auto",
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: 0.8,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();

        const size = result!.sizes[0];
        const fixedFragranceGrams = 2 * 0.8;

        expect(size.parts[0].fragranceWeight).toBeCloseTo(fixedFragranceGrams);
        expect(size.parts[0].fragranceVolume).toBeCloseTo(2);

        expect(
            size.parts.reduce((total, part) => total + part.fragranceWeight, 0),
        ).toBeCloseTo(size.fragrance!.amountPerCandle!);

        expect(size.fragrance!.amountTotal).toBeCloseTo(
            size.fragrance!.amountPerCandle! * 2,
        );
    });

    it("returns null when dye is entered in ml without a known density", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "2",
                                    unit: "ml",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: { rosa: null },
            waxes: {},
        });

        expect(result).toBeNull();
    });

    it("converts multiple dyes using their individual densities", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            dyes: [
                                {
                                    id: "dye-1",
                                    materialId: "rosa",
                                    amount: "2",
                                    unit: "g",
                                },
                                {
                                    id: "dye-2",
                                    materialId: "bla",
                                    amount: "3",
                                    unit: "g",
                                },
                            ],
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {
                rosa: 0.8,
                bla: 1.2,
            },
            waxes: {},
        });

        expect(result).not.toBeNull();

        const pink = result!.dyes.find((item) => item.materialId === "rosa");
        const blue = result!.dyes.find((item) => item.materialId === "bla");

        expect(pink?.amountTotal).toBeCloseTo(4);
        expect(pink?.volumeTotal).toBeCloseTo(5);

        expect(blue?.amountTotal).toBeCloseTo(6);
        expect(blue?.volumeTotal).toBeCloseTo(5);
    });

    it("returns null when fragrance is entered in ml without a known density", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    parts: [
                        createPart({
                            fragranceMode: "ml",
                            fragranceValue: "2",
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {},
        });

        expect(result).toBeNull();
    });

    it("ignores fragrance settings when the recipe is unscented", () => {
        const recipe = createRecipe({
            hasFragrance: false,
            fragranceMaterialId: "golden-amber",
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    fragrancePercentage: "8",
                    parts: [
                        createPart({
                            fragranceMode: "g",
                            fragranceValue: "5",
                        }),
                    ],
                }),
            ],
        });

        const result = calculateFullRecipe(recipe, {
            fragrance: 0.9,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.fragrance).toBeNull();
        expect(result!.sizes[0].fragrance).toBeNull();
        expect(result!.wax[0].amountTotal).toBeCloseTo(200);
    });

    it("calculates fragrance even when no fragrance material is selected", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: null,
            sizes: [
                createSize({
                    quantity: "2",
                    weightPerCandle: "100",
                    fragrancePercentage: "8",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBeNull();

        const expectedWax = 100 / 1.08;
        const expectedFragrance = expectedWax * 0.08;

        expect(result!.fragrance!.amountTotal).toBeCloseTo(
            expectedFragrance * 2,
        );
    });

    it("subtracts the total manual weight when quantity is greater than one", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "600",
            sizes: [
                createSize({
                    id: "manual",
                    quantity: "2",
                    manualWeightTotalMode: "100",
                }),
                createSize({
                    id: "automatic",
                    quantity: "2",
                    containerId: "glasburk-120",
                    fillPercentage: "100",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(200);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(400);

        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(100);
        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(200);

        expect(result!.wax[0].amountTotal).toBeCloseTo(600);
    });

    it("returns null when an automatic size has an invalid fill percentage", () => {
        const recipe = createRecipe({
            calculationMode: "totalMass",
            totalMass: "300",
            sizes: [
                createSize({
                    id: "valid",
                    quantity: "1",
                    containerId: "glasburk-120",
                    fillPercentage: "100",
                    manualWeightTotalMode: null,
                }),
                createSize({
                    id: "invalid",
                    quantity: "1",
                    containerId: "glasburk-200",
                    fillPercentage: "0",
                    manualWeightTotalMode: null,
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).toBeNull();
    });

    it("keeps per-candle and total wax amounts correct across different quantities", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    id: "small",
                    quantity: "2",
                    weightPerCandle: "100",
                }),
                createSize({
                    id: "large",
                    quantity: "3",
                    weightPerCandle: "200",
                }),
            ],
        });

        const result = calculateFullRecipe(recipe);

        expect(result).not.toBeNull();

        expect(result!.sizes[0].wax[0].amountPerCandle).toBeCloseTo(100);
        expect(result!.sizes[0].wax[0].amountTotal).toBeCloseTo(200);

        expect(result!.sizes[1].wax[0].amountPerCandle).toBeCloseTo(200);
        expect(result!.sizes[1].wax[0].amountTotal).toBeCloseTo(600);

        expect(result!.wax[0].amountTotal).toBeCloseTo(800);
    });
});