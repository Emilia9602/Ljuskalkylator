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

describe("sammanställning av doft", () => {
    it("beräknar doft när receptet har doft", () => {
        const recipe = createRecipe({
            hasFragrance: true,
            fragranceMaterialId: "golden-amber",
        });

        const result = calculateRecipe(recipe, {
            fragrance: 0.9,
            dyes: {},
            waxes: {},
        });

        expect(result?.fragrance).not.toBeNull();
        expect(result?.fragrance?.materialId).toBe("golden-amber");
        expect(result?.fragrance?.amountTotal).toBeCloseTo(
            100 / 1.08 * 0.08 * 5,
        );
        expect(result?.fragrance?.volumeTotal).not.toBeNull();
    });

    it("sammanställer samma doftmaterial från flera storlekar", () => {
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

        const result = calculateRecipe(recipe, {
            fragrance: 0.9,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBe("golden-amber");

        // Litet: 5 × (100 / 1,08 × 0,08).
        // Stort: 3 × (200 / 1,10 × 0,10).
        const expectedGrams =
            5 * (100 / 1.08 * 0.08) +
            3 * (200 / 1.1 * 0.1);

        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedGrams);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(
            expectedGrams / 0.9,
        );
    });

    it("sammanställer doft i gram när densiteten saknas mellan storlekar", () => {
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

        const result = calculateRecipe(recipe, {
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

    it("sammanställer doft med olika procenttal mellan storlekar", () => {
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

        const result = calculateRecipe(recipe);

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

    it("sammanställer doft som fördelas mellan flera delar", () => {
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

        const result = calculateRecipe(recipe);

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

    it("omvandlar doft från milliliter till gram före fördelning av återstående doft", () => {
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

        const result = calculateRecipe(recipe, {
            fragrance: 0.8,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();

        const size = result!.sizes[0];
        const fixedFragranceGrams = 2 * 0.8;

        expect(size.parts[0].fragranceWeight).toBeCloseTo(
            fixedFragranceGrams,
        );
        expect(size.parts[0].fragranceVolume).toBeCloseTo(2);

        expect(
            size.parts.reduce(
                (total, part) => total + part.fragranceWeight,
                0,
            ),
        ).toBeCloseTo(size.fragrance!.amountPerCandle!);

        expect(size.fragrance!.amountTotal).toBeCloseTo(
            size.fragrance!.amountPerCandle! * 2,
        );
    });
});

describe("recept med och utan doft", () => {
    it("ignorerar doftinställningar när receptet saknar doft", () => {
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

        const result = calculateRecipe(recipe, {
            fragrance: 0.9,
            dyes: {},
            waxes: {},
        });

        expect(result).not.toBeNull();
        expect(result!.fragrance).toBeNull();
        expect(result!.sizes[0].fragrance).toBeNull();
        expect(result!.wax[0].amountTotal).toBeCloseTo(200);
    });

    it("beräknar doft även när inget doftmaterial har valts", () => {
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

        const result = calculateRecipe(recipe);

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBeNull();

        const expectedWax = 100 / 1.08;
        const expectedFragrance = expectedWax * 0.08;

        expect(result!.fragrance!.amountTotal).toBeCloseTo(
            expectedFragrance * 2,
        );
    });
});

describe("validering av doftdensitet", () => {
    it("returnerar null när doft anges i milliliter utan känd densitet", () => {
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

        const result = calculateRecipe(recipe, {
            fragrance: null,
            dyes: {},
            waxes: {},
        });

        expect(result).toBeNull();
    });
});
