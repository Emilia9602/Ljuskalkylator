import { describe, expect, it } from "vitest";
import { calculateFullRecipe } from "../../calculateFullRecipe";
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../../../types/recipe.types";
import type { MaterialDensities } from "../../calculatePartWaxWeights";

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

const emptyDensities: MaterialDensities = {
    fragrance: null,
    dyes: {},
    waxes: {},
};

function calculateRecipe(
    recipe: SizesRecipe,
    densities: MaterialDensities = emptyDensities,
) {
    return calculateFullRecipe(recipe, densities, []);
}

describe("sammanställning av vax", () => {
    it("sammanställer samma vaxtyp från flera storlekar", () => {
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

        const result = calculateRecipe(recipe);

        expect(result?.wax).toHaveLength(1);
        expect(result?.wax[0].materialId).toBe("sojavax");
        expect(result?.wax[0].amountTotal).toBeCloseTo(1100);
    });

    it("håller olika vaxtyper separata mellan storlekar", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        expect(
            result!.wax.find((item) => item.materialId === "sojavax")?.amountTotal,
        ).toBeCloseTo(500);

        expect(
            result!.wax.find((item) => item.materialId === "paraffin")?.amountTotal,
        ).toBeCloseTo(600);
    });

    it("sammanställer samma vaxtyp med olika proportioner mellan storlekar", () => {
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

        const result = calculateRecipe(recipe);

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

    it("omvandlar vaxmängder till milliliter med materialets densitet", () => {
        const recipe = createRecipe();

        const result = calculateRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {
                sojavax: 0.85,
            },
        });

        expect(result?.wax[0].amountTotal).toBeCloseTo(500);
        expect(result?.wax[0].volumeTotal).toBeCloseTo(500 / 0.85);
    });

    it("använder angiven densitet när vax sammanställs från flera storlekar", () => {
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

        const result = calculateRecipe(recipe, {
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

    it("sammanställer olika vaxtyper när delar har olika vaxproportioner", () => {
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

        const result = calculateRecipe(recipe);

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

    it("behåller vaxvikten när en vaxtyp saknar densitet", () => {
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

        const result = calculateRecipe(recipe, {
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

    it("sammanställer upprepade vaxrader med samma material i en del", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        expect(
            result!.wax.find((item) => item.materialId === "sojavax")?.amountTotal,
        ).toBeCloseTo(100);

        expect(
            result!.wax.find((item) => item.materialId === "paraffin")?.amountTotal,
        ).toBeCloseTo(100);
    });
});

describe("sammanställning av flera ingredienser", () => {
    it("beräknar och sammanställer vax, doft och färgämnen mellan flera storlekar", () => {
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

        const result = calculateRecipe(recipe, {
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
});
