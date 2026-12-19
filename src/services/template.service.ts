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

    const fragranceMode = template.fragrance_mode
    const fragranceValue = template.fragrance_value

    if (
        fragranceMode !== null &&
        fragranceMode !== "auto" &&
        fragranceMode !== "g" &&
        fragranceMode !== "pct"
    ) {
        throw new Error(`Ogiltigt doftläge i mall: ${fragranceMode}`)
    }

    if (
        (fragranceMode === null || fragranceMode === "auto") &&
        fragranceValue !== null
    ) {
        throw new Error(
            "Doftvärdet måste vara tomt när doftläget är Auto eller inte sparat."
        )
    }

    if (
        fragranceMode === "pct" &&
        (fragranceValue === null ||
            !Number.isFinite(fragranceValue) ||
            fragranceValue <= 0 ||
            fragranceValue > 100)
    ) {
        throw new Error("Ogiltigt procentvärde för doft i mall.")
    }

    if (
        fragranceMode === "g" &&
        (fragranceValue === null ||
            !Number.isFinite(fragranceValue) ||
            fragranceValue <= 0)
    ) {
        throw new Error("Ogiltig doftmängd i gram i mall.")
    }

    return {
        ...template,
        type: template.type,
        amount_unit: template.amount_unit,
        fragrance_mode: fragranceMode,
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

    if (
        ingredient.ingredient_type === "wax" &&
        ingredient.amount_unit !== "pct"
    ) {
        throw new Error("Vax i en mall måste anges i procent.")
    }

    return {
        ...ingredient,
        ingredient_type: ingredient.ingredient_type,
        amount_unit: ingredient.amount_unit,
    }
}

function mapTemplateInput(input: TemplateSaveInput) {
    return {
        name: input.name.trim(),
        type: input.type,
        description: input.description?.trim() || null,
        reference_weight: input.reference_weight,
        amount_unit: input.amount_unit,
        fragrance_mode: input.fragrance_mode,
        fragrance_value: input.fragrance_value,
    }
}

function mapIngredientInputs(ingredients: TemplateIngredientInput[]) {
    return ingredients.map((ingredient) => ({
        ingredient_type: ingredient.ingredient_type,
        material_id: ingredient.material_id,
        amount: ingredient.amount,
        amount_unit: ingredient.amount_unit,
        sort_order: ingredient.sort_order,
    }))
}

async function getTemplateWithIngredientsById(
    templateId: string
): Promise<TemplateWithIngredients> {
    const { data: template, error: templateError } = await supabase
        .from("part_templates")
        .select("*")
        .eq("id", templateId)
        .single()

    if (templateError) {
        throw templateError
    }

    const { data: ingredients, error: ingredientsError } = await supabase
        .from("template_ingredients")
        .select("*")
        .eq("template_id", templateId)
        .order("sort_order", { ascending: true })

    if (ingredientsError) {
        throw ingredientsError
    }

    return {
        ...mapPartTemplate(template),
        ingredients: (ingredients ?? []).map(mapTemplateIngredient),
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

export async function createTemplate(
    input: TemplateSaveInput,
    ingredients: TemplateIngredientInput[]
): Promise<TemplateWithIngredients> {
    const { data: templateId, error } = await supabase.rpc(
        "create_template_with_ingredients",
        {
            p_template: mapTemplateInput(input),
            p_ingredients: mapIngredientInputs(ingredients),
        }
    )

    if (error) {
        throw error
    }

    if (!templateId) {
        throw new Error("Mallen kunde inte skapas.")
    }

    return getTemplateWithIngredientsById(templateId)
}

export async function updateTemplate(
    id: string,
    input: TemplateSaveInput,
    ingredients: TemplateIngredientInput[]
): Promise<TemplateWithIngredients> {
    const { data: templateId, error } = await supabase.rpc(
        "update_template_with_ingredients",
        {
            p_template_id: id,
            p_template: mapTemplateInput(input),
            p_ingredients: mapIngredientInputs(ingredients),
        }
    )

    if (error) {
        throw error
    }

    if (!templateId) {
        throw new Error("Mallen kunde inte uppdateras.")
    }

    return getTemplateWithIngredientsById(templateId)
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
    const { error } = await supabase
        .from("part_templates")
        .delete()
        .eq("id", id)

    if (error) {
        throw error
    }
}
