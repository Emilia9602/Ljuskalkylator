import { describe, expect, it } from "vitest"
import type { SizesRecipe } from "../../../types/recipe.types"
import { mockMaterials } from "../../../data/mockMaterials"
import { validateRecipe } from "../validateRecipe"

const wax = mockMaterials.find((material) => material.type === "wax")
const wick = mockMaterials.find((material) => material.type === "wick")
const container = mockMaterials.find(
    (material) => material.type === "container"
)

if (!wax || !wick || !container) {
    throw new Error("Det saknas material i mockMaterials för testerna.")
}

const waxId = wax.id
const wickId = wick.id
const containerId = container.id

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
    }
}

describe("validateRecipe", () => {
    it("returnerar ett giltigt resultat för ett komplett recept", () => {
        const result = validateRecipe("Testrecept", createValidRecipe())

        expect(result.isValid).toBe(true)
        expect(result.errors).toHaveLength(0)
    })

    it("underkänner ett recept utan namn", () => {
        const result = validateRecipe("   ", createValidRecipe())

        expect(result.isValid).toBe(false)
        expect(result.errors).toContainEqual(
            expect.objectContaining({
                id: "recipe-name",
                section: 1,
                text: "Ange ett receptnamn för att kunna spara som Ej testat.",
            })
        )
    })

    it("placerar fel i antal ljus i sektion 2", () => {
        const recipe = createValidRecipe()
        recipe.sizes[0].quantity = "0"

        const result = validateRecipe("Testrecept", recipe)

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 2,
                sizeId: "size-1",
            })
        )
    })

    it("placerar fel i delarnas sammanlagda vikt i sektion 3", () => {
        const recipe = createValidRecipe()
        recipe.sizes[0].parts[0].amount = "90"

        const result = validateRecipe("Testrecept", recipe)

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 3,
                sizeId: "size-1",
                partId: undefined,
            })
        )
    })

    it("placerar fel i vaxandelar i sektion 4", () => {
        const recipe = createValidRecipe()
        recipe.sizes[0].parts[0].wax[0].ratio = "90"

        const result = validateRecipe("Testrecept", recipe)

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 4,
                sizeId: "size-1",
                partId: "part-1",
            })
        )
    })

    it("placerar fel i vekar i sektion 5", () => {
        const recipe = createValidRecipe()
        recipe.sizes[0].wicks[0].quantity = "0"

        const result = validateRecipe("Testrecept", recipe)

        expect(result.errors).toContainEqual(
            expect.objectContaining({
                section: 5,
                sizeId: "size-1",
            })
        )
    })

    it("sorterar fel efter sektion", () => {
        const recipe = createValidRecipe()

        recipe.sizes[0].quantity = "0"
        recipe.sizes[0].wicks[0].quantity = "0"

        const result = validateRecipe("", recipe)

        const sections = result.errors.map((error) => error.section)

        expect(sections).toEqual(
            [...sections].sort((a, b) => a - b)
        )
    })

    it("kopplar fel till rätt storlek och ingrediensdel", () => {
        const recipe = createValidRecipe()

        recipe.sizes[0].parts[0].wax[0].ratio = "90"

        const result = validateRecipe("Testrecept", recipe)

        const waxError = result.errors.find(
            (error) =>
                error.path.join(".") === "sizes.0.parts.0.wax"
        )

        expect(waxError?.sizeId).toBe("size-1")
        expect(waxError?.partId).toBe("part-1")
    })
})