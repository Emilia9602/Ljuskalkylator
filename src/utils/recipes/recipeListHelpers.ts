import type { RecipeStatus } from "../../components/recipes/RecipeCard"

export function isRecipeStatus(status: string): status is RecipeStatus {
    return (
        status === "utkast" ||
        status === "ejTestat" ||
        status === "godkant"
    )
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message
    }

    return "Ett oväntat fel uppstod. Försök igen."
}

export function formatTemplateDate(date: string): string {
    return new Intl.DateTimeFormat("sv-SE", {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(new Date(date))
}

export function getTemplateFragranceText(
    mode: string | null,
    value: number | null,
): string {
    if (!mode) {
        return "Ingen doftfördelning"
    }

    if (mode === "auto") {
        return "Automatisk doftfördelning"
    }

    if (value === null) {
        return "Doftfördelning sparad"
    }

    if (mode === "pct") {
        return `Doftfördelning sparad (${value} %)`
    }

    return `Doftfördelning sparad (${value} g)`
}
