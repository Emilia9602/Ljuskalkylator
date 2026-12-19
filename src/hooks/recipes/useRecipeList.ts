import { useMemo } from "react"
import type { RecipeCardData } from "../../components/recipes/RecipeCard"
import type {
    RecipeSort,
    RecipeStatusFilter,
} from "../../components/recipes/RecipeFilters"
import useRecipes from "./useRecipes"
import { isRecipeStatus } from "../../utils/recipes/recipeListHelpers"

type RecipeQueryData = NonNullable<
    ReturnType<typeof useRecipes>["data"]
>

interface UseRecipeListProps {
    recipeData: RecipeQueryData | undefined
    showingArchived: boolean
    statusFilter: RecipeStatusFilter
    search: string
    sort: RecipeSort
}

export function useRecipeList({
    recipeData,
    showingArchived,
    statusFilter,
    search,
    sort,
}: UseRecipeListProps) {
    // Anpassa databasens recept till informationen som receptkorten behöver
    const recipes = useMemo<RecipeCardData[]>(() => {
        return (recipeData ?? []).map((recipe) => ({
            id: recipe.id,
            name: recipe.name,
            status: isRecipeStatus(recipe.status)
                ? recipe.status
                : "utkast",
            isArchived: recipe.is_archived,
            candleCount: recipe.candleCount,
            sizeCount: recipe.sizeCount,
            fragranceName: recipe.fragranceName,
            updatedAt: recipe.updated_at,
        }))
    }, [recipeData])

    // Dela upp recepten i aktiva och arkiverade.
    // useMemo gör att listorna bara skapas om när recepten ändras.
    const activeRecipes = useMemo(
        () => recipes.filter((recipe) => !recipe.isArchived),
        [recipes],
    )

    const archivedRecipes = useMemo(
        () => recipes.filter((recipe) => recipe.isArchived),
        [recipes],
    )

    const counts = {
        alla: activeRecipes.length,
        utkast: activeRecipes.filter(
            (recipe) => recipe.status === "utkast",
        ).length,
        ejTestat: activeRecipes.filter(
            (recipe) => recipe.status === "ejTestat",
        ).length,
        godkant: activeRecipes.filter(
            (recipe) => recipe.status === "godkant",
        ).length,
    }

    const visibleRecipes = useMemo(() => {
        const source = showingArchived ? archivedRecipes : activeRecipes

        const filtered = source.filter((recipe) => {
            const matchesStatus =
                showingArchived ||
                statusFilter === "alla" ||
                recipe.status === statusFilter

            const searchText = search.trim().toLocaleLowerCase("sv-SE")
            const matchesSearch =
                !searchText ||
                recipe.name?.toLocaleLowerCase("sv-SE").includes(searchText) ||
                recipe.fragranceName
                    ?.toLocaleLowerCase("sv-SE")
                    .includes(searchText)

            return matchesStatus && matchesSearch
        })

        return [...filtered].sort((a, b) => {
            if (sort === "alphabetical") {
                return (a.name ?? "").localeCompare(
                    b.name ?? "",
                    "sv-SE",
                    { sensitivity: "base" },
                )
            }

            return (
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime()
            )
        })
    }, [activeRecipes, archivedRecipes, showingArchived, statusFilter, search, sort])

    return {
        recipes,
        activeRecipes,
        archivedRecipes,
        counts,
        visibleRecipes,
    }
}