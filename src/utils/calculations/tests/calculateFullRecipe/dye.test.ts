import { describe, expect, it } from "vitest";
import { calculateFullRecipe } from "../../calculateFullRecipe";
import type { MaterialDensities } from "../../calculatePartWaxWeights";
import type { SizeWeightContainer } from "../../calculateSizeWeights";
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../../../types/recipe.types";

const containers: SizeWeightContainer[] = [
    {
        id: "glasburk-120",
        volume: 120,
    },
    {
        id: "glasburk-200",
        volume: 200,
    },
];

const emptyDensities: MaterialDensities = {
    fragrance: null,
    dyes: {},
    waxes: {},
};

function calculateRecipe(
    recipe: SizesRecipe,
    densities: MaterialDensities = emptyDensities,
) {
    return calculateFullRecipe(recipe, densities, containers);
}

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

describe("sammanställning av färgämnen", () => {
    it("sammanställer samma färgämne från flera storlekar med gram och milliliter", () => {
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

        const result = calculateRecipe(recipe, {
            fragrance: null,
            dyes: {
                rosa: 0.8,
            },
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].materialId).toBe("rosa");

        // 5 × 2 g + 3 × (3 ml × 0,8 g/ml) = 17,2 g.
        expect(result!.dyes[0].amountTotal).toBeCloseTo(17.2);

        // 5 × (2 g / 0,8) + 3 × 3 ml = 21,5 ml.
        expect(result!.dyes[0].volumeTotal).toBeCloseTo(21.5);
    });

    it("sammanställer samma färgämne i gram och procent mellan olika delar", () => {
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

        const result = calculateRecipe(recipe);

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

    it("behåller färgämnesvikten när densiteten saknas mellan storlekar", () => {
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

        const result = calculateRecipe(recipe, {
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

    it("sammanställer upprepade färgämnesrader med samma material i en del", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].materialId).toBe("rosa");
        expect(result!.dyes[0].amountTotal).toBeCloseTo(6);
    });

    it("returnerar null när färgämne anges i milliliter utan känd densitet", () => {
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

        const result = calculateRecipe(recipe, {
            fragrance: null,
            dyes: { rosa: null },
            waxes: {},
        });

        expect(result).toBeNull();
    });

    it("omvandlar flera färgämnen med deras individuella densiteter", () => {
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

        const result = calculateRecipe(recipe, {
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
});
