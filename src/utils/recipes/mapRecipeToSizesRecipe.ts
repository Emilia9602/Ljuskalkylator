import type { getRecipeWithDetails } from "../../services/recipe.service"
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types"

type RecipeWithDetails = Awaited<
    ReturnType<typeof getRecipeWithDetails>
>

// Omvandla numeriska databasvärden till text för formuläret
function toFormValue(value: number | null | undefined): string {
    return value == null ? "" : String(value)
}

export function mapRecipeToSizesRecipe(
    recipe: RecipeWithDetails,
): SizesRecipe {
    return {
        calculationMode: recipe.calculation_mode as SizesRecipe["calculationMode"],
        totalMass: toFormValue(recipe.total_mass),
        hasFragrance: recipe.has_fragrance,
        fragranceMaterialId: recipe.fragrance_material_id,

        sizes: [...recipe.recipe_sizes]
            .sort((a, b) => a.created_at.localeCompare(b.created_at))
            .map((size): CandleSize => ({
                id: size.id,
                name: size.name,
                quantity: toFormValue(size.quantity),
                containerId: size.container_id,
                fillPercentage: toFormValue(size.fill_percentage),
                weightPerCandle: toFormValue(size.weight_per_candle),
                manualWeightTotalMode:
                    size.manual_weight_total_mode == null
                        ? null
                        : String(size.manual_weight_total_mode),
                fragrancePercentage: toFormValue(size.fragrance_percentage),

                pricing: {
                    method: size.pricing_method as CandleSize["pricing"]["method"],
                    markup: toFormValue(size.markup),
                    margin: toFormValue(size.margin),
                    vat: toFormValue(size.vat),
                    customPrice: toFormValue(size.custom_price),
                    customBasis:
                        size.custom_basis as CandleSize["pricing"]["customBasis"],
                },

                parts: [...size.recipe_parts]
                    .sort((a, b) => a.sort_order - b.sort_order)
                    .map((part): CandlePart => ({
                        id: part.id,
                        name: part.name,
                        type: part.type as CandlePart["type"],
                        amount: toFormValue(part.amount),
                        unit: (part.amount_unit ?? "pct") as CandlePart["unit"],
                        sourceTemplateId: part.template_id,
                        sourceTemplateName: part.template_name,

                        fragranceValue: toFormValue(part.fragrance_value),
                        fragranceMode:
                            part.fragrance_mode as CandlePart["fragranceMode"],

                        wax: [...part.recipe_part_waxes]
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((wax) => ({
                                id: wax.id,
                                materialId: wax.wax_material_id,
                                ratio: toFormValue(wax.percentage),
                            })),

                        dyes: [...part.recipe_part_dyes]
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((dye) => ({
                                id: dye.id,
                                materialId: dye.dye_material_id,
                                amount: toFormValue(dye.amount),
                                unit: dye.amount_unit as CandlePart["dyes"][number]["unit"],
                            })),
                    })),

                wicks: [...size.recipe_size_materials]
                    .sort((a, b) => a.sort_order - b.sort_order)
                    .map((wick) => ({
                        id: wick.id,
                        materialId: wick.material_id,
                        quantity: toFormValue(wick.quantity),
                    })),
            })),
    }
}
