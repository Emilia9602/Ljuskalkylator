import { describe, expect, it } from "vitest";
import type { SizesRecipe } from "../../../types/recipe.types";
import type { Material, MaterialType } from "../../../types/material.types";
import {
    createCompleteRecipeSchema,
    type RecipeValidationMaterials,
} from "../recipe.schema";

function createMaterial(
    id: string,
    name: string,
    type: MaterialType,
    overrides: Partial<Material> = {},
): Material {
    return {
        id,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
        name,
        type,
        is_archived: false,
        purchase_price: null,
        purchase_quantity: null,
        purchase_unit: null,
        price_per_unit: null,
        density: null,
        container_volume: null,
        ...overrides,
    };
}

const wax = createMaterial("wax-1", "Sojavax", "wax", {
    density: 0.8,
});

const wick = createMaterial("wick-1", "Träveke", "wick");

const container = createMaterial("container-1", "Glasburk", "container", {
    container_volume: 120,
});

const fragrance = createMaterial("fragrance-1", "Vanilj", "fragrance", {
    density: 0.9,
});

const dyeWithDensity = createMaterial("dye-1", "Rött färgämne", "dye", {
    density: 1.1,
});

const dyeWithoutDensity = createMaterial(
    "dye-2",
    "Blått färgämne",
    "dye",
);

const testMaterials: RecipeValidationMaterials = {
    containers: [
        {
            ...container,
            volume: 120,
        },
    ],
    dyes: [dyeWithDensity, dyeWithoutDensity],
    fragrances: [fragrance],
    waxes: [wax],
    wicks: [wick],
};

const completeRecipeSchema =
    createCompleteRecipeSchema(testMaterials);

function hasIssueAt(
    result: ReturnType<typeof completeRecipeSchema.safeParse>,
    path: (string | number)[],
): boolean {
    if (result.success) return false;

    return result.error.issues.some(
        (issue) =>
            JSON.stringify(issue.path) === JSON.stringify(path),
    );
}

describe("createCompleteRecipeSchema", () => {
    it("godkänner ett komplett giltigt recept", () => {
        const result = completeRecipeSchema.safeParse(
            createValidRecipe(),
        );

        expect(result.success).toBe(true);
    });

    it("underkänner ett recept utan storlekar", () => {
        const recipe = createValidRecipe();
        recipe.sizes = [];

        const result = completeRecipeSchema.safeParse(recipe);

        expect(hasIssueAt(result, ["sizes"])).toBe(true);
    });

    it("underkänner ett antal ljus som inte är ett positivt heltal", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].quantity = "1.5";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(hasIssueAt(result, ["sizes", 0, "quantity"])).toBe(true);
    });

    it("underkänner om delarnas sammanlagda vikt inte blir 100 %", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].parts[0].amount = "90";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(hasIssueAt(result, ["sizes", 0, "parts"])).toBe(true);
    });

    it("underkänner om vaxandelarna inte blir 100 %", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].parts[0].wax[0].ratio = "90";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(result, ["sizes", 0, "parts", 0, "wax"]),
        ).toBe(true);
    });

    it("underkänner om behållare saknas", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].containerId = null;

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(result, ["sizes", 0, "containerId"]),
        ).toBe(true);
    });

    it("godkänner tom fyllnadsgrad när beräkningsläget är perCandle", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].fillPercentage = "";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("godkänner ett giltigt recept med automatisk viktfördelning", () => {
        const recipe = createValidRecipe();

        recipe.calculationMode = "totalMass";
        recipe.totalMass = "200";
        recipe.sizes[0].weightPerCandle = "";
        recipe.sizes[0].fillPercentage = "90";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("underkänner automatisk viktfördelning om fyllnadsgraden är 0", () => {
        const recipe = createValidRecipe();

        recipe.calculationMode = "totalMass";
        recipe.totalMass = "200";
        recipe.sizes[0].weightPerCandle = "";
        recipe.sizes[0].fillPercentage = "0";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(result, ["sizes", 0, "fillPercentage"]),
        ).toBe(true);
    });

    it("godkänner manuella vikter som tillsammans motsvarar totalvikten", () => {
        const recipe = createValidRecipe();

        recipe.calculationMode = "totalMass";
        recipe.totalMass = "400";
        recipe.sizes[0].quantity = "2";
        recipe.sizes[0].weightPerCandle = "";
        recipe.sizes[0].manualWeightTotalMode = "200";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("underkänner manuella vikter som inte motsvarar totalvikten", () => {
        const recipe = createValidRecipe();

        recipe.calculationMode = "totalMass";
        recipe.totalMass = "399";
        recipe.sizes[0].quantity = "2";
        recipe.sizes[0].weightPerCandle = "";
        recipe.sizes[0].manualWeightTotalMode = "200";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(hasIssueAt(result, ["totalMass"])).toBe(true);
    });

    it("underkänner om ingen vikt återstår för automatisk fördelning", () => {
        const recipe = createValidRecipe();

        recipe.calculationMode = "totalMass";
        recipe.totalMass = "200";
        recipe.sizes[0].weightPerCandle = "";
        recipe.sizes[0].manualWeightTotalMode = "200";

        recipe.sizes.push({
            ...recipe.sizes[0],
            id: "size-2",
            name: "Automatisk storlek",
            manualWeightTotalMode: null,
        });

        const result = completeRecipeSchema.safeParse(recipe);

        expect(hasIssueAt(result, ["totalMass"])).toBe(true);
    });

    it("godkänner ett doftfritt recept med tomma doftfält", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = false;
        recipe.fragranceMaterialId = null;
        recipe.sizes[0].fragrancePercentage = "";
        recipe.sizes[0].parts[0].fragranceValue = "";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("underkänner ett doftsatt recept utan vald doftolja", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = true;
        recipe.fragranceMaterialId = null;

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(result, ["fragranceMaterialId"]),
        ).toBe(true);
    });

    it("godkänner en procentuell doftfördelning på exakt 100 %", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = true;
        recipe.fragranceMaterialId = fragrance.id;
        recipe.sizes[0].parts[0].fragranceMode = "pct";
        recipe.sizes[0].parts[0].fragranceValue = "100";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("underkänner en procentuell doftfördelning över 100 %", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = true;
        recipe.fragranceMaterialId = fragrance.id;
        recipe.sizes[0].parts[0].fragranceMode = "pct";
        recipe.sizes[0].parts[0].fragranceValue = "110";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(
                result,
                ["sizes", 0, "fragrancePercentage"],
            ),
        ).toBe(true);
    });

    it("underkänner en negativ doftprocent", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = true;
        recipe.fragranceMaterialId = fragrance.id;
        recipe.sizes[0].fragrancePercentage = "-1";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(result, ["sizes", 0, "fragrancePercentage"]),
        ).toBe(true);
    });

    it("underkänner en negativ mängd doftolja", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = true;
        recipe.fragranceMaterialId = fragrance.id;
        recipe.sizes[0].parts[0].fragranceMode = "g";
        recipe.sizes[0].parts[0].fragranceValue = "-1";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(
                result,
                ["sizes", 0, "parts", 0, "fragranceValue"],
            ),
        ).toBe(true);
    });

    it("underkänner en negativ mängd färgämne", () => {
        const recipe = createValidRecipe();

        recipe.sizes[0].parts[0].dyes = [
            {
                id: "dye-1",
                materialId: dyeWithDensity.id,
                amount: "-1",
                unit: "g",
            },
        ];

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(
                result,
                ["sizes", 0, "parts", 0, "dyes", 0, "amount"],
            ),
        ).toBe(true);
    });

    it("godkänner flera färgämnen i samma del", () => {
        const recipe = createValidRecipe();

        recipe.sizes[0].parts[0].dyes = [
            {
                id: "dye-1",
                materialId: dyeWithDensity.id,
                amount: "1",
                unit: "pct",
            },
            {
                id: "dye-2",
                materialId: dyeWithoutDensity.id,
                amount: "2",
                unit: "g",
            },
        ];

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("godkänner färgämne i ml när materialet har en giltig densitet", () => {
        const recipe = createValidRecipe();

        recipe.sizes[0].parts[0].dyes = [
            {
                id: "dye-1",
                materialId: dyeWithDensity.id,
                amount: "1",
                unit: "ml",
            },
        ];

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("godkänner ett doftfritt recept med gamla negativa doftvärden", () => {
        const recipe = createValidRecipe();

        recipe.hasFragrance = false;
        recipe.fragranceMaterialId = null;
        recipe.sizes[0].fragrancePercentage = "-1";
        recipe.sizes[0].parts[0].fragranceMode = "g";
        recipe.sizes[0].parts[0].fragranceValue = "-1";

        const result = completeRecipeSchema.safeParse(recipe);

        expect(result.success).toBe(true);
    });

    it("underkänner färgämne i ml när materialet saknar densitet", () => {
        const recipe = createValidRecipe();

        recipe.sizes[0].parts[0].dyes = [
            {
                id: "dye-1",
                materialId: dyeWithoutDensity.id,
                amount: "1",
                unit: "ml",
            },
        ];

        const result = completeRecipeSchema.safeParse(recipe);

        expect(
            hasIssueAt(
                result,
                ["sizes", 0, "parts", 0, "dyes", 0, "materialId"],
            ),
        ).toBe(true);
    });
});

function createValidRecipe(): SizesRecipe {
    return {
        calculationMode: "perCandle",
        totalMass: "",
        hasFragrance: false,
        fragranceMaterialId: null,
        sizes: [
            {
                id: "size-1",
                name: "Teststorlek",
                quantity: "1",
                containerId: container.id,
                fillPercentage: "90",
                weightPerCandle: "200",
                manualWeightTotalMode: null,
                fragrancePercentage: "8",
                parts: [
                    {
                        id: "part-1",
                        name: "Testdel",
                        type: "layer",
                        amount: "100",
                        unit: "pct",
                        sourceTemplateId: null,
                        sourceTemplateName: null,
                        wax: [
                            {
                                id: "wax-1",
                                materialId: wax.id,
                                ratio: "100",
                            },
                        ],
                        dyes: [],
                        fragranceValue: "",
                        fragranceMode: "auto",
                    },
                ],
                wicks: [
                    {
                        id: "wick-1",
                        materialId: wick.id,
                        quantity: "1",
                    },
                ],
                pricing: {
                    method: "markup",
                    markup: "50",
                    margin: "30",
                    vat: "25",
                    customPrice: "",
                    customBasis: "inclVat",
                },
            },
        ],
    };
}
