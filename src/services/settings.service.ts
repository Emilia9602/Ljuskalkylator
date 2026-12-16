import { supabase } from "../lib/supabase"
import type {
    Settings,
    SettingsUpdate,
    SettingWaxRatio,
    SettingWaxRatioInsert,
} from "../types/settings.types"

// Hämta inställningar eller skapa den första raden
export async function getSettings(): Promise<Settings> {
    const { data: existingSettings, error: fetchError } = await supabase
        .from("settings")
        .select("*")
        .maybeSingle()

    if (fetchError) {
        throw fetchError
    }

    if (existingSettings) {
        return existingSettings
    }

    // Skapa inställningsraden med databasens standardvärden
    const { data: newSettings, error: insertError } = await supabase
        .from("settings")
        .insert({})
        .select()
        .single()

    if (!insertError) {
        return newSettings
    }

    // Om en annan begäran hann skapa raden först,
    // försöker vi hämta den igen.
    const { data: settingsAfterInsert, error: retryError } = await supabase
        .from("settings")
        .select("*")
        .maybeSingle()

    if (retryError) {
        throw retryError
    }

    if (settingsAfterInsert) {
        return settingsAfterInsert
    }

    throw insertError
}

// Uppdatera standardinställningar
export async function updateSettings(
    id: string,
    updates: SettingsUpdate
): Promise<Settings> {
    const { data, error } = await supabase
        .from("settings")
        .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

// Hämta sparad vaxfördelning
export async function getSettingWaxRatios(): Promise<SettingWaxRatio[]> {
    const { data, error } = await supabase
        .from("setting_wax_ratios")
        .select("*")
        .order("sort_order")

    if (error) {
        throw error
    }

    return data
}

// Spara vaxfördelning
export async function saveSettingWaxRatios(
    ratios: Omit<SettingWaxRatioInsert, "id" | "created_at">[]
): Promise<SettingWaxRatio[]> {
    // Ta bort tidigare fördelning
    const { error: deleteError } = await supabase
        .from("setting_wax_ratios")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000")

    if (deleteError) {
        throw deleteError
    }

    // En tom lista innebär att vaxfördelningen ska vara tom
    if (ratios.length === 0) {
        return []
    }

    const { data, error } = await supabase
        .from("setting_wax_ratios")
        .insert(
            ratios.map((ratio, index) => ({
                ...ratio,
                sort_order: index,
            }))
        )
        .select()
        .order("sort_order")

    if (error) {
        throw error
    }

    return data
}