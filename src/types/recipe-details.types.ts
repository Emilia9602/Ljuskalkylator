import type { ReactNode } from "react"

export type RecipeStatus = "utkast" | "ejTestat" | "godkant"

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
    // Vilka kategorier som saknar pris eller mängd för något material.
    // costs innehåller då den kända delen av kostnaden.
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

// Riktiga storleksuppgifter från databasen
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
    fragranceAmount: number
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
    // Vilken sorts ingrediens det är. Styr om ml visas.
    kind: "wax" | "dye" | "fragrance"
    amountPerCandle: number | null
    totalAmount: number | null
    mlPerCandle: number | null
    totalMl: number | null
    // Total kostnad för ingrediensen i hela storleken. null om den inte kan beräknas.
    cost: number | null
    // Varför kostnaden saknas eller är ofullständig, t.ex. "Inköpspris saknas.".
    costMissingReason: string | null
}

export type RecipePartsPart = {
    id: string
    name: string
    type: "Lager" | "Dekoration"
    weightPerCandle: number | null
    percentageOfCandle: number | null
    sourceTemplateName: string | null
    // Känd kostnad. Visas med "Minst" när costIsComplete är false.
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