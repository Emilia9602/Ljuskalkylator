import { supabase } from "../lib/supabase"
import type {
    Recipe,
    RecipeInsert,
    RecipeUpdate,
    SizesRecipe,
} from "../types/recipe.types"
import type { Json } from "../types/supabase"
import type { QueryData } from "@supabase/supabase-js"

// Svenska statusvärden som används i gränssnittet
export type RecipeStatus = "utkast" | "ejTestat" | "godkant"

// Typ för recept i receptlistan
export type RecipeListItem = Omit<Recipe, "status"> & {
    status: RecipeStatus
    candleCount: number
    sizeCount: number
    fragranceName: string | null
}

// Databasens statusvärden
export type RecipeSaveStatus = "draft" | "untested" | "approved"

// Översätt databasens status till gränssnittets status
function mapRecipeStatus(status: string): RecipeStatus {
    switch (status) {
        case "draft":
            return "utkast"
        case "untested":
            return "ejTestat"
        case "approved":
            return "godkant"
        default:
            throw new Error(`Okänd receptstatus: ${status}`)
    }
}

// Data som skickas till sparfunktionen
export type SaveRecipeInput = {
    recipeId: number | null
    name: string
    notes: string
    recipe: SizesRecipe
    status: RecipeSaveStatus
}

// Hämta alla recept med information till receptkorten
export async function getRecipes(): Promise<RecipeListItem[]> {
    const { data, error } = await supabase
        .from("recipes")
        .select(`
            *,
            recipe_sizes (
                quantity
            ),
            fragrance:materials!recipes_fragrance_material_fk (
                name
            )
        `)
        .order("updated_at", { ascending: false })

    if (error) {
        throw error
    }

    return data.map((recipe) => {
        const sizes = recipe.recipe_sizes ?? []

        return {
            ...recipe,
            status: mapRecipeStatus(recipe.status),
            candleCount: sizes.reduce(
                (total, size) => total + (size.quantity ?? 0),
                0,
            ),
            sizeCount: sizes.length,
            fragranceName: recipe.fragrance?.name ?? null,
        }
    })
}

// Hämta ett enskilt recept
export async function getRecipe(id: number): Promise<Recipe> {
    const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", id)
        .single()

    if (error) {
        throw error
    }

    return data
}

// Spara ett recept via RPC
export async function saveRecipe({
    recipeId,
    name,
    notes,
    recipe,
    status,
}: SaveRecipeInput): Promise<number> {
    const recipeData: Json = {
        name,
        notes,
        calculationMode: recipe.calculationMode,
        totalMass: recipe.totalMass,
        hasFragrance: recipe.hasFragrance,
        fragranceMaterialId: recipe.fragranceMaterialId,

        sizes: recipe.sizes.map((size) => ({
            id: size.id,
            name: size.name,
            quantity: size.quantity,
            containerId: size.containerId,
            fillPercentage: size.fillPercentage,
            weightPerCandle: size.weightPerCandle,
            manualWeightTotalMode: size.manualWeightTotalMode,
            fragrancePercentage: size.fragrancePercentage,

            pricing: {
                method: size.pricing.method,
                markup: size.pricing.markup,
                margin: size.pricing.margin,
                vat: size.pricing.vat,
                customPrice: size.pricing.customPrice,
                customBasis: size.pricing.customBasis,
            },

            parts: size.parts.map((part) => ({
                id: part.id,
                name: part.name,
                type: part.type,
                amount: part.amount,
                unit: part.unit,
                sourceTemplateId: part.sourceTemplateId,
                sourceTemplateName: part.sourceTemplateName,
                fragranceValue: part.fragranceValue,
                fragranceMode: part.fragranceMode,

                wax: part.wax.map((wax) => ({
                    id: wax.id,
                    materialId: wax.materialId,
                    ratio: wax.ratio,
                })),

                dyes: part.dyes.map((dye) => ({
                    id: dye.id,
                    materialId: dye.materialId,
                    amount: dye.amount,
                    unit: dye.unit,
                })),
            })),

            wicks: size.wicks.map((wick) => ({
                id: wick.id,
                materialId: wick.materialId,
                quantity: wick.quantity,
            })),
        })),
    }

    const { data, error } = await supabase.rpc("save_recipe", {
        p_recipe_id: recipeId ?? 0,
        p_recipe: recipeData,
        p_status: status,
    })

    if (error) {
        throw error
    }

    return data
}

export async function copyRecipe(
    recipeId: number,
    name: string,
): Promise<number> {
    const trimmedName = name.trim()

    if (!trimmedName) {
        throw new Error("Receptet måste ha ett namn.")
    }

    const { data, error } = await supabase.rpc("copy_recipe", {
        p_recipe_id: recipeId,
        p_name: trimmedName,
    })

    if (error) {
        throw error
    }

    if (typeof data !== "number") {
        throw new Error("Kopieringen kunde inte slutföras.")
    }

    return data
}

// Uppdatera materialögonblicksbilder för ett recept
export async function refreshRecipeMaterialSnapshots(
    recipeId: number,
): Promise<void> {
    const { error } = await supabase.rpc(
        "refresh_recipe_material_snapshots",
        {
            p_recipe_id: recipeId,
        },
    )

    if (error) {
        throw error
    }
}

// Skapa ett recept
export async function createRecipe(
    recipe: RecipeInsert,
): Promise<Recipe> {
    const { data, error } = await supabase
        .from("recipes")
        .insert(recipe)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

// Uppdatera ett recept
export async function updateRecipe(
    id: number,
    updates: RecipeUpdate,
): Promise<Recipe> {
    const { data, error } = await supabase
        .from("recipes")
        .update(updates)
        .eq("id", id)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

// Ta bort ett recept
export async function deleteRecipe(id: number): Promise<void> {
    const { data, error } = await supabase
        .from("recipes")
        .delete()
        .eq("id", id)
        .select("id")
        .maybeSingle()

    if (error) {
        throw error
    }

    if (!data) {
        throw new Error("Receptet kunde inte hittas eller raderas.")
    }
}

// Fråga för ett komplett recept med tillhörande data
const recipeWithDetailsQuery = () =>
    supabase
        .from("recipes")
        .select(`
            *,
            recipe_sizes (
                *,
                container:materials!recipe_sizes_container_fk (
                    name,
                    container_volume
                ),
                recipe_parts (
                    *,
                    recipe_part_waxes (
                        *,
                        material:materials!recipe_part_waxes_material_fk (
                            name,
                            density,
                            type
                        )
                    ),
                    recipe_part_dyes (
                        *,
                        material:materials!recipe_part_dyes_material_fk (
                            name,
                            density,
                            type
                        )
                    )
                ),
                recipe_size_materials (
                    *,
                    material:materials!recipe_size_materials_material_fk (
                        name,
                        type
                    )
                )
            ),
            recipe_material_snapshots (*)
        `)

// Härled typen från Supabase-frågan
export type RecipeWithDetails =
    QueryData<ReturnType<typeof recipeWithDetailsQuery>>[number]

// Hämta ett komplett recept med tillhörande data
export async function getRecipeWithDetails(
    id: number,
): Promise<RecipeWithDetails> {
    const { data, error } = await recipeWithDetailsQuery()
        .eq("id", id)
        .single()

    if (error) {
        throw error
    }

    return data
}
