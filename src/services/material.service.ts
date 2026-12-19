import { supabase } from "../lib/supabase"
import type {
    Material,
    MaterialInsert,
    MaterialUpdate,
} from "../types/material.types"

// Hämta material
export async function getMaterials(
    includeArchived = false
): Promise<Material[]> {
    let query = supabase
        .from("materials")
        .select("*")
        .order("name")

    if (!includeArchived) {
        query = query.eq("is_archived", false)
    }

    const { data, error } = await query

    if (error) {
        throw error
    }

    return data
}

// Skapa material
export async function createMaterial(
    material: MaterialInsert
): Promise<Material> {
    const { data, error } = await supabase
        .from("materials")
        .insert(material)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

// Uppdatera material
export async function updateMaterial(
    id: string,
    updates: MaterialUpdate
): Promise<Material> {
    const { data, error } = await supabase
        .from("materials")
        .update(updates)
        .eq("id", id)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

// Arkivera material
export async function archiveMaterial(id: string): Promise<Material> {
    return updateMaterial(id, { is_archived: true })
}

// Återställa arkiverat material
export async function restoreMaterial(id: string): Promise<Material> {
    return updateMaterial(id, { is_archived: false })
}

// Ta bort material
export async function deleteMaterial(id: string): Promise<void> {
    const { error } = await supabase
        .from("materials")
        .delete()
        .eq("id", id)

    if (error) {
        throw error
    }
}