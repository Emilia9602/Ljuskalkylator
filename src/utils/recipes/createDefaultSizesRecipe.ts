import type { CandlePart, SizesRecipe } from "../../types/recipe.types";
import type {
    Settings,
    SettingWaxRatio,
    PricingMethod,
} from "../../types/settings.types";

function createDefaultPart(waxRatios: SettingWaxRatio[]): CandlePart {
    return {
        id: crypto.randomUUID(),
        name: "Huvudlager",
        type: "layer",
        amount: "100",
        unit: "pct",
        sourceTemplateId: null,
        sourceTemplateName: null,
        wax: waxRatios.map((ratio) => ({
            id: crypto.randomUUID(),
            materialId: ratio.wax_material_id,
            ratio: String(ratio.percentage),
        })),
        dyes: [],
        fragranceValue: "",
        fragranceMode: "auto",
    };
}

export function createDefaultSizesRecipe(
    settings: Settings,
    waxRatios: SettingWaxRatio[]
): SizesRecipe {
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
                fillPercentage: String(settings.default_fill_percentage),
                weightPerCandle: "",
                manualWeightTotalMode: null,
                fragrancePercentage: String(
                    settings.default_fragrance_percentage
                ),
                parts: [createDefaultPart(waxRatios)],
                wicks: [
                    {
                        id: crypto.randomUUID(),
                        materialId: null,
                        quantity: "",
                    },
                ],
                pricing: {
                    method: settings.pricing_method as PricingMethod,
                    markup: String(settings.default_markup),
                    margin: String(settings.default_margin),
                    vat: String(settings.default_vat),
                    customPrice: "",
                    customBasis: "inclVat",
                },
            },
        ],
    };
}
