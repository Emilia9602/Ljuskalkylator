import type { ReactNode } from "react"
import type { RecipeStatus } from "./recipe.types"

export type { RecipeStatus }

export type ModalType =
    | "approve"
    | "archive"
    | "restore"
    | "delete"
    | "copy"
    | "prices"
    | null

export type Ingredient = {
    id: string
    name: string
    comment: string
    amountPerCandle: number
    totalAmount: number
    totalMl?: number | null
    cost: number
}

export type RecipePart = {
    id: string
    name: string
    type: "Lager" | "Dekoration"
    weightPerCandle: number
    percentageOfCandle: number
    sourceTemplateName: string | null
    costPerCandle: number
    totalCost: number
    ingredients: Ingredient[]
}

export type RecipeSize = {
    id: string
    name: string
    quantity: number
    container: string
    volume: string
    fillPercentage: number
    fragrancePercentage: number
    weightPerCandle: number
    wicks: string
    parts: RecipePart[]
    costs: {
        wax: number
        fragrance: number
        dyes: number
        wicks: number
        containers: number
    }
    costsIncomplete?: {
        wax: boolean
        fragrance: boolean
        dyes: boolean
        wicks: boolean
        containers: boolean
    }
    pricing: {
        method: "Påslag" | "Marginal"
        markup: number
        vat: number
        suggestedPriceExVat: number
        suggestedPriceIncVat: number
        customPrice: number | null
        customPriceIncludesVat: boolean
    }
}

export type RecipeSizeSummary = {
    id: string
    name: string
    quantity: number
    container: string
    volume: string
    fillPercentage: number
    fragrancePercentage: number
    weightPerCandle: number | null
    wicks: string
}

export type RecipeDetailsData = {
    id: string | undefined
    name: string
    createdAt: string
    updatedAt: string
    candleCount: number
    fragranceName: string
    fragranceAmount: number | null
    notes: string
    materialPricesSavedAt: string
}

export type RecipeDetailsSectionProps = {
    id: string
    number: number
    title: string
    summary: string
    children: ReactNode
    isOpen: boolean
    onToggle: () => void
}

export type RecipeDetailsBannerType = "archived" | "copy" | "saved"

export type StatTone = "default" | "warning" | "muted"

export type CostCategory = {
    key: keyof RecipeSize["costs"]
    label: string
}

export type RecipePartsIngredient = {
    id: string
    name: string
    comment: string
    kind: "wax" | "dye" | "fragrance"
    amountPerCandle: number | null
    totalAmount: number | null
    mlPerCandle: number | null
    totalMl: number | null
    cost: number | null
    costMissingReason: string | null
}

export type RecipePartsPart = {
    id: string
    name: string
    type: "Lager" | "Dekoration"
    weightPerCandle: number | null
    percentageOfCandle: number | null
    sourceTemplateName: string | null
    costPerCandle: number | null
    totalCost: number | null
    costIsComplete: boolean
    ingredients: RecipePartsIngredient[]
}

export type RecipePartsSize = {
    id: string
    name: string
    quantity: number
    container: string
    volume: string
    fillPercentage: number
    fragrancePercentage: number
    weightPerCandle: number | null
    wicks: string
    parts: RecipePartsPart[]
}
