import type { Tables, TablesInsert, TablesUpdate } from "./supabase"
import type { PricingMethod } from "./recipe.types"

export type Settings = Tables<"settings">
export type SettingsInsert = TablesInsert<"settings">
export type SettingsUpdate = TablesUpdate<"settings">

export type SettingWaxRatio = Tables<"setting_wax_ratios">
export type SettingWaxRatioInsert = TablesInsert<"setting_wax_ratios">
export type SettingWaxRatioUpdate = TablesUpdate<"setting_wax_ratios">

export type { PricingMethod }
