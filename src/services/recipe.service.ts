import { supabase } from "../lib/supabase"
import type {
    Recipe,
    RecipeInsert,
    RecipeUpdate,
} from "../types/recipe.types"

// Hämta alla recept
export async function getRecipes(): Promise<Recipe[]> {
    const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .order("updated_at", { ascending: false })

    if (error) {
        throw error
    }

    return data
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

// Skapa ett recept
export async function createRecipe(
    recipe: RecipeInsert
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
    updates: RecipeUpdate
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
    const { error } = await supabase
        .from("recipes")
        .delete()
        .eq("id", id)

    if (error) {
        throw error
    }
}

// Hämta ett komplett recept med tillhörande data
export async function getRecipeWithDetails(id: number) {
    const { data, error } = await supabase
        .from("recipes")
        .select(`
            *,
            recipe_sizes (
                *,
                recipe_parts (
                    *,
                    recipe_part_waxes (*),
                    recipe_part_dyes (*)
                ),
                recipe_size_materials (*)
            ),
            recipe_material_snapshots (*)
        `)
        .eq("id", id)
        .single()

    if (error) {
        throw error
    }

    return data
}