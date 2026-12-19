import type { Tables } from "./supabase"

export type TemplateType = "layer" | "decoration"
export type TemplateAmountUnit = "g" | "pct"
export type TemplateIngredientUnit = "g" | "pct" | "ml"
export type TemplateIngredientType = "wax" | "dye"
export type TemplateFragranceMode = "auto" | "g" | "pct" | "ml"

export type PartTemplate = Omit<
    Tables<"part_templates">,
    "type" | "amount_unit" | "fragrance_mode"
> & {
    type: TemplateType
    amount_unit: TemplateAmountUnit
    fragrance_mode: TemplateFragranceMode | null
}

export type TemplateIngredient = Omit<
    Tables<"template_ingredients">,
    "ingredient_type" | "amount_unit"
> & {
    ingredient_type: TemplateIngredientType
    amount_unit: TemplateIngredientUnit
}

export type TemplateWithIngredients = PartTemplate & {
    ingredients: TemplateIngredient[]
}
