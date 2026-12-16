import { supabase } from "../lib/supabase"
import type { Tables } from "../types/supabase"
import type {
    PartTemplate,
    TemplateIngredient,
    TemplateWithIngredients,
} from "../types/template.types"

export type TemplateSaveInput = Pick<
    PartTemplate,
    | "name"
    | "type"
    | "description"
    | "reference_weight"
    | "amount_unit"
    | "fragrance_mode"
    | "fragrance_value"
>

export type TemplateIngredientInput = Pick<
    TemplateIngredient,
    | "ingredient_type"
    | "material_id"
    | "amount"
    | "amount_unit"
    | "sort_order"
>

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
        template.fragrance_mode !== "pct" &&
        template.fragrance_mode !== "ml"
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
        ingredient.amount_unit !== "pct" &&
        ingredient.amount_unit !== "ml"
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

async function insertTemplateIngredients(
    templateId: string,
    ingredients: TemplateIngredientInput[]
): Promise<TemplateIngredient[]> {
    if (ingredients.length === 0) {
        return []
    }

    const { data, error } = await supabase
        .from("template_ingredients")
        .insert(
            ingredients.map((ingredient) => ({
                template_id: templateId,
                ingredient_type: ingredient.ingredient_type,
                material_id: ingredient.material_id,
                amount: ingredient.amount,
                amount_unit: ingredient.amount_unit,
                sort_order: ingredient.sort_order,
            }))
        )
        .select("*")

    if (error) {
        throw error
    }

    return (data ?? []).map(mapTemplateIngredient)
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

export async function createTemplate(
    input: TemplateSaveInput,
    ingredients: TemplateIngredientInput[]
): Promise<TemplateWithIngredients> {
    const { data: template, error: templateError } = await supabase
        .from("part_templates")
        .insert({
            name: input.name.trim(),
            type: input.type,
            description: input.description?.trim() || null,
            reference_weight: input.reference_weight,
            amount_unit: input.amount_unit,
            fragrance_mode: input.fragrance_mode,
            fragrance_value: input.fragrance_value,
        })
        .select("*")
        .single()

    if (templateError) {
        throw templateError
    }

    try {
        const savedIngredients = await insertTemplateIngredients(
            template.id,
            ingredients
        )

        return {
            ...mapPartTemplate(template),
            ingredients: savedIngredients,
        }
    } catch (error) {
        await supabase
            .from("part_templates")
            .delete()
            .eq("id", template.id)

        throw error
    }
}

export async function updateTemplate(
    id: string,
    input: TemplateSaveInput,
    ingredients: TemplateIngredientInput[]
): Promise<TemplateWithIngredients> {
    const { data: template, error: templateError } = await supabase
        .from("part_templates")
        .update({
            name: input.name.trim(),
            type: input.type,
            description: input.description?.trim() || null,
            reference_weight: input.reference_weight,
            amount_unit: input.amount_unit,
            fragrance_mode: input.fragrance_mode,
            fragrance_value: input.fragrance_value,
            updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("*")
        .single()

    if (templateError) {
        throw templateError
    }

    const { error: deleteError } = await supabase
        .from("template_ingredients")
        .delete()
        .eq("template_id", id)

    if (deleteError) {
        throw deleteError
    }

    const savedIngredients = await insertTemplateIngredients(
        id,
        ingredients
    )

    return {
        ...mapPartTemplate(template),
        ingredients: savedIngredients,
    }
}

export async function renameTemplate(
    id: string,
    name: string
): Promise<PartTemplate> {
    const { data, error } = await supabase
        .from("part_templates")
        .update({
            name: name.trim(),
            updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("*")
        .single()

    if (error) {
        throw error
    }

    return mapPartTemplate(data)
}

export async function deleteTemplate(id: string): Promise<void> {
    const { error: ingredientsError } = await supabase
        .from("template_ingredients")
        .delete()
        .eq("template_id", id)

    if (ingredientsError) {
        throw ingredientsError
    }

    const { error: templateError } = await supabase
        .from("part_templates")
        .delete()
        .eq("id", id)

    if (templateError) {
        throw templateError
    }
}
