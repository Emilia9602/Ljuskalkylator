import { describe, expect, it } from "vitest";
import type { SizesRecipe } from "../../../types/recipe.types";
import type { Material, MaterialType } from "../../../types/material.types";
import type { RecipeValidationMaterials } from "../recipe.schema";
import { validateRecipe } from "../validateRecipe";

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

const testMaterials: RecipeValidationMaterials = {
    containers: [
        {
            ...container,
            volume: 120,
        },
    ],
    dyes: [],
    fragrances: [],
    waxes: [wax],
    wicks: [wick],
};

const waxId = wax.id;
const wickId = wick.id;
const containerId = container.id;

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
                containerId,
                fillPercentage: "90",
                weightPerCandle: "200",
                manualWeightTotalMode: null,
                fragrancePercentage: "",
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
                                materialId: waxId,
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
                        materialId: wickId,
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

describe("validateRecipe", () => {
    it("returnerar ett giltigt resultat för ett komplett recept", () => {
        const result = validateRecipe(
            "Testrecept",
            createValidRecipe(),
            testMaterials,
        );

        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    it("underkänner ett recept utan namn", () => {
        const result = validateRecipe(
            "   ",
            createValidRecipe(),
            testMaterials,
        );

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual(
            expect.objectContaining({
                id: "recipe-name",
                section: 1,
                text: "Ange ett receptnamn för att kunna spara som Ej testat.",
            }),
        );
    });

    it("placerar fel i antal ljus i sektion 2", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].quantity = "0";

        const result = validateRecipe("Testrecept", recipe, testMaterials);

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 2,
                sizeId: "size-1",
            }),
        );
    });

    it("placerar fel i delarnas sammanlagda vikt i sektion 3", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].parts[0].amount = "90";

        const result = validateRecipe("Testrecept", recipe, testMaterials);

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 3,
                sizeId: "size-1",
                partId: undefined,
            }),
        );
    });

    it("placerar fel i vaxandelar i sektion 4", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].parts[0].wax[0].ratio = "90";

        const result = validateRecipe("Testrecept", recipe, testMaterials);

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 4,
                sizeId: "size-1",
                partId: "part-1",
            }),
        );
    });

    it("placerar fel i vekar i sektion 5", () => {
        const recipe = createValidRecipe();
        recipe.sizes[0].wicks[0].quantity = "0";

        const result = validateRecipe("Testrecept", recipe, testMaterials);

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 5,
                sizeId: "size-1",
            }),
        );
    });

    it("sorterar fel efter sektion", () => {
        const recipe = createValidRecipe();

        recipe.sizes[0].quantity = "0";
        recipe.sizes[0].wicks[0].quantity = "0";

        const result = validateRecipe("", recipe, testMaterials);

        const sections = result.errors.map((error) => error.section);

        expect(sections).toEqual(
            [...sections].sort((a, b) => a - b),
        );
    });

    it("kopplar fel till rätt storlek och ingrediensdel", () => {
        const recipe = createValidRecipe();

        recipe.sizes[0].parts[0].wax[0].ratio = "90";

        const result = validateRecipe("Testrecept", recipe, testMaterials);

        const waxError = result.errors.find(
            (error) =>
                error.path.join(".") === "sizes.0.parts.0.wax",
        );

        expect(waxError?.sizeId).toBe("size-1");
        expect(waxError?.partId).toBe("part-1");
    });
});
