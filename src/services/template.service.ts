import { supabase } from "../lib/supabase"
import type { Tables } from "../types/supabase"
import type {
    PartTemplate,
    TemplateIngredient,
    TemplateWithIngredients,
} from "../types/template.types"

function mapPartTemplate(
    template: Tables<"part_templates">
): PartTemplate {
    if (template.type !== "layer" && template.type !== "decoration") {
        throw new Error(`Ogiltig malltyp: ${template.type}`)
    }

    if (template.amount_unit !== "g" && template.amount_unit !== "pct") {
        throw new Error(`Ogiltig mängdenhet i mall: ${template.amount_unit}`)
    }

    if (
        template.fragrance_mode !== null &&
        template.fragrance_mode !== "auto" &&
        template.fragrance_mode !== "g" &&
        template.fragrance_mode !== "pct"
    ) {
        throw new Error(
            `Ogiltigt doftläge i mall: ${template.fragrance_mode}`
        )
    }

    return {
        ...template,
        type: template.type,
        amount_unit: template.amount_unit,
        fragrance_mode: template.fragrance_mode,
    }
}

function mapTemplateIngredient(
    ingredient: Tables<"template_ingredients">
): TemplateIngredient {
    if (
        ingredient.ingredient_type !== "wax" &&
        ingredient.ingredient_type !== "dye"
    ) {
        throw new Error(
            `Ogiltig ingredienstyp i mall: ${ingredient.ingredient_type}`
        )
    }

    if (
        ingredient.amount_unit !== "g" &&
        ingredient.amount_unit !== "pct"
    ) {
        throw new Error(
            `Ogiltig mängdenhet i mall: ${ingredient.amount_unit}`
        )
    }

    return {
        ...ingredient,
        ingredient_type: ingredient.ingredient_type,
        amount_unit: ingredient.amount_unit,
    }
}

export async function getTemplates(): Promise<TemplateWithIngredients[]> {
    const { data: templates, error: templatesError } = await supabase
        .from("part_templates")
        .select("*")
        .eq("is_archived", false)
        .order("updated_at", { ascending: false })

    if (templatesError) {
        throw templatesError
    }

    if (!templates || templates.length === 0) {
        return []
    }

    const templateIds = templates.map((template) => template.id)

    const { data: ingredients, error: ingredientsError } = await supabase
        .from("template_ingredients")
        .select("*")
        .in("template_id", templateIds)
        .order("sort_order", { ascending: true })

    if (ingredientsError) {
        throw ingredientsError
    }

    const ingredientsByTemplate = new Map<string, TemplateIngredient[]>()

    for (const ingredient of ingredients ?? []) {
        const mappedIngredient = mapTemplateIngredient(ingredient)

        const existingIngredients =
            ingredientsByTemplate.get(mappedIngredient.template_id) ?? []

        existingIngredients.push(mappedIngredient)

        ingredientsByTemplate.set(
            mappedIngredient.template_id,
            existingIngredients
        )
    }

    return templates.map((template) => ({
        ...mapPartTemplate(template),
        ingredients: ingredientsByTemplate.get(template.id) ?? [],
    }))
}