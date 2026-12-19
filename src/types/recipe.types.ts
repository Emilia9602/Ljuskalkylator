import type {
    Tables,
    TablesInsert,
    TablesUpdate,
} from "./supabase"

// Databastyper från Supabase
export type Recipe = Tables<"recipes">
export type RecipeInsert = TablesInsert<"recipes">
export type RecipeUpdate = TablesUpdate<"recipes">

export type RecipeSize = Tables<"recipe_sizes">
export type RecipeSizeInsert = TablesInsert<"recipe_sizes">
export type RecipeSizeUpdate = TablesUpdate<"recipe_sizes">

export type RecipePart = Tables<"recipe_parts">
export type RecipePartInsert = TablesInsert<"recipe_parts">
export type RecipePartUpdate = TablesUpdate<"recipe_parts">

export type RecipePartWax = Tables<"recipe_part_waxes">
export type RecipePartDye = Tables<"recipe_part_dyes">

export type RecipeSizeMaterial = Tables<"recipe_size_materials">
export type RecipeMaterialSnapshot = Tables<"recipe_material_snapshots">

export type PartTemplate = Tables<"part_templates">
export type TemplateIngredient = Tables<"template_ingredients">

// Formulärtyper
export type CalculationMode = "perCandle" | "totalMass"

export type PartType = "layer" | "decoration"

export type PartUnit = "pct" | "g"

export type IngredientUnit = "pct" | "g" | "ml"

export type FragranceMode = "pct" | "g" | "ml" | "auto"

export type PricingMethod = "markup" | "margin"

export type CustomPriceBasis = "inclVat" | "exclVat"

export type RecipeStatus = "utkast" | "ejTestat" | "godkant"

export interface CandlePricing {
    method: PricingMethod
    markup: string
    margin: string
    vat: string
    customPrice: string
    customBasis: CustomPriceBasis
}

export interface PartWax {
    id: string
    materialId: string | null
    ratio: string
}

export interface PartDye {
    id: string
    materialId: string | null
    amount: string
    unit: IngredientUnit
}

export interface CandlePart {
    id: string
    name: string
    type: PartType
    amount: string
    unit: PartUnit
    sourceTemplateId: string | null
    sourceTemplateName: string | null

    wax: PartWax[]
    dyes: PartDye[]

    fragranceValue: string
    fragranceMode: FragranceMode
}

export interface CandleSize {
    id: string
    name: string
    quantity: string
    containerId: string | null
    fillPercentage: string
    weightPerCandle: string
    manualWeightTotalMode: string | null
    fragrancePercentage: string
    parts: CandlePart[]
    wicks: CandleWick[]
    pricing: CandlePricing
}

export interface SizesRecipe {
    calculationMode: CalculationMode
    totalMass: string
    sizes: CandleSize[]

    hasFragrance: boolean
    fragranceMaterialId: string | null
}

export interface CandleWick {
    id: string
    materialId: string | null
    quantity: string
}