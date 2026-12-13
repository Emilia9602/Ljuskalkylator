import type { CandlePart, SizesRecipe } from "../../types/recipe.types";

function createDefaultPart(): CandlePart {
    return {
        id: crypto.randomUUID(),
        name: "Huvudlager",
        type: "layer",
        amount: "100",
        unit: "pct",
        sourceTemplateId: null,
        sourceTemplateName: null,
        wax: [
            {
                id: crypto.randomUUID(),
                materialId: null,
                ratio: "100",
            },
        ],
        dyes: [],
        fragranceValue: "",
        fragranceMode: "auto",
    };
}

export function createDefaultSizesRecipe(): SizesRecipe {
    return {
        calculationMode: "perCandle",
        totalMass: "",
        hasFragrance: true,
        fragranceMaterialId: null,
        sizes: [
            {
                id: crypto.randomUUID(),
                name: "Storlek A",
                quantity: "",
                containerId: null,
                fillPercentage: "90",
                weightPerCandle: "",
                manualWeightTotalMode: null,
                fragrancePercentage: "8",
                parts: [createDefaultPart()],
                wicks: [
                    {
                        id: crypto.randomUUID(),
                        materialId: null,
                        quantity: "",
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
