import { describe, expect, it } from "vitest";
import { calculateFullRecipe } from "../../calculateFullRecipe";
import type { MaterialDensities } from "../../calculatePartWaxWeights";
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../../../types/recipe.types";
import type { SizeWeightContainer } from "../../calculateSizeWeights";

const emptyDensities: MaterialDensities = {
    fragrance: null,
    dyes: {},
    waxes: {},
};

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

function calculateRecipe(recipe: SizesRecipe) {
    return calculateFullRecipe(recipe, emptyDensities, containers);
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

describe("grundberäkningar med totalvikt", () => {
    it("beräknar ett recept med totalviktsläget", () => {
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

        const result = calculateRecipe(recipe);

        expect(result?.sizes).toHaveLength(2);
        expect(result?.sizes[0].finishedWeightTotal).toBeCloseTo(187.5);
        expect(result?.sizes[1].finishedWeightTotal).toBeCloseTo(112.5);
        expect(result?.wax[0].amountTotal).toBeCloseTo(300);
    });

    it("beräknar totalvikten med både manuella och automatiska storleksvikter", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.sizes).toHaveLength(2);

        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(100);
        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(100);

        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(200);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(200);

        expect(result!.wax[0].amountTotal).toBeCloseTo(300);
    });

    it("fördelar totalvikten mellan automatiska storlekar utifrån volym, fyllnadsgrad och antal", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();

        // Liten: 120 ml × 50 % × 2 = 120 ml.
        // Stor: 200 ml × 100 % × 2 = 400 ml.
        // Total effektiv volym: 520 ml.
        const expectedSmallTotal = 600 * (120 / 520);
        const expectedLargeTotal = 600 * (400 / 520);

        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(
            expectedSmallTotal,
        );
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(
            expectedLargeTotal,
        );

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

    it("fördelar totalvikten efter antal när behållarnas volym är lika", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();

        // Storlek A får 150 g totalt, storlek B får 450 g totalt.
        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(150);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(450);

        // Varje ljus får samma vikt eftersom behållarna är lika stora.
        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(150);
        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(150);

        expect(result!.wax[0].amountTotal).toBeCloseTo(600);
    });

    it("drar av den totala manuella vikten när antalet ljus är större än ett", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();

        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(200);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(400);

        expect(result!.sizes[0].finishedWeightPerCandle).toBeCloseTo(100);
        expect(result!.sizes[1].finishedWeightPerCandle).toBeCloseTo(200);

        expect(result!.wax[0].amountTotal).toBeCloseTo(600);
    });
});

describe("validering av totalviktsläget", () => {
    it("returnerar null när manuella vikter inte motsvarar totalvikten", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).toBeNull();
    });

    it("returnerar null när automatisk beräkning saknar behållarvolym", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).toBeNull();
    });

    it("beräknar totalvikten när alla manuella vikter motsvarar totalvikten", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.sizes[0].finishedWeightTotal).toBeCloseTo(200);
        expect(result!.sizes[1].finishedWeightTotal).toBeCloseTo(300);
        expect(result!.wax[0].amountTotal).toBeCloseTo(500);
    });

    it("returnerar null när manuella vikter överstiger totalvikten", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).toBeNull();
    });

    it("returnerar null när en automatisk storlek har ogiltig fyllnadsgrad", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).toBeNull();
    });
});

describe("ingredienser i totalviktsläget", () => {
    it("beräknar vax, doft och färgämnen korrekt i totalviktsläget", () => {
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

        const result = calculateRecipe(recipe);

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
            result!.wax.reduce(
                (total, item) => total + (item.amountTotal ?? 0),
                0,
            ) +
            (result!.fragrance!.amountTotal ?? 0) +
            result!.dyes.reduce(
                (total, item) => total + (item.amountTotal ?? 0),
                0,
            ),
        ).toBeCloseTo(300);
    });
});
