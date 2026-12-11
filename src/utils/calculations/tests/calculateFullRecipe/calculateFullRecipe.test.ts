
import { describe, expect, it } from "vitest";
import { calculateFullRecipe } from "../../calculateFullRecipe";
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../../../types/recipe.types";
import type { MaterialDensities } from "../../calculatePartWaxWeights";
import type { SizeWeightContainer } from "../../calculateSizeWeights";

const densities: MaterialDensities = {
    fragrance: null,
    dyes: {},
    waxes: {},
};

const containers: SizeWeightContainer[] = [
    {
        id: "glasburk-120",
        volume: 120,
    },
];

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

describe("grundberäkningar", () => {
    it("beräknar ett recept med en storlek", () => {
        const recipe = createRecipe();

        const result = calculateFullRecipe(recipe, densities, containers);

        expect(result).not.toBeNull();
        expect(result?.sizes).toHaveLength(1);
        expect(result?.sizes[0].quantity).toBe(5);
        expect(result?.sizes[0].finishedWeightPerCandle).toBe(100);
        expect(result?.sizes[0].finishedWeightTotal).toBe(500);
    });

    it("beräknar ett recept med flera storlekar", () => {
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

        const result = calculateFullRecipe(recipe, densities, containers);

        expect(result?.sizes).toHaveLength(2);
        expect(result?.sizes[0].finishedWeightTotal).toBe(500);
        expect(result?.sizes[1].finishedWeightTotal).toBe(600);
    });
});

describe("felhantering", () => {
    it("returnerar null när beräkningen av storleksvikten misslyckas", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    weightPerCandle: "",
                }),
            ],
        });

        expect(calculateFullRecipe(recipe, densities, containers)).toBeNull();
    });

    it("returnerar null när beräkningen av ingredienser misslyckas", () => {
        const recipe = createRecipe({
            sizes: [
                createSize({
                    parts: [],
                }),
            ],
        });

        expect(calculateFullRecipe(recipe, densities, containers)).toBeNull();
    });

    it("returnerar null när receptet saknar storlekar", () => {
        const recipe = createRecipe({
            sizes: [],
        });

        expect(calculateFullRecipe(recipe, densities, containers)).toBeNull();
    });

    it("beräknar korrekt vaxmängd per ljus och totalt för olika antal", () => {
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

        const result = calculateFullRecipe(recipe, densities, containers);

        expect(result).not.toBeNull();

        expect(result!.sizes[0].wax[0].amountPerCandle).toBeCloseTo(100);
        expect(result!.sizes[0].wax[0].amountTotal).toBeCloseTo(200);

        expect(result!.sizes[1].wax[0].amountPerCandle).toBeCloseTo(200);
        expect(result!.sizes[1].wax[0].amountTotal).toBeCloseTo(600);

        expect(result!.wax[0].amountTotal).toBeCloseTo(800);
    });
});
