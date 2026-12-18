import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
    copyRecipe,
    deleteRecipe,
    refreshRecipeMaterialSnapshots,
    saveRecipe,
    updateRecipe,
} from "../../services/recipe.service"
import type { SaveRecipeInput } from "../../services/recipe.service"
import type { RecipeUpdate } from "../../types/recipe.types"
import { recipesQueryKey } from "./useRecipes"

// Spara ett komplett recept
export function useSaveRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (input: SaveRecipeInput) => saveRecipe(input),
        onSuccess: async (_data, input) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: recipesQueryKey,
                }),
                ...(input.recipeId !== null
                    ? [
                        queryClient.invalidateQueries({
                            queryKey: ["recipe", input.recipeId],
                        }),
                    ]
                    : []),
            ])
        },
    })
}

// Kopiera ett recept
export function useCopyRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            name,
        }: {
            id: number
            name: string
        }) => copyRecipe(id, name),
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: recipesQueryKey,
            }),
    })
}

// Uppdatera ett recept
export function useUpdateRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            values,
        }: {
            id: number
            values: RecipeUpdate
        }) => updateRecipe(id, values),
        onSuccess: async (_data, { id }) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: recipesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ["recipe", id],
                }),
            ])
        },
    })
}

// Uppdatera materialpriser för ett recept
export function useRefreshMaterialPrices() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) =>
            refreshRecipeMaterialSnapshots(id),
        onSuccess: async (_data, id) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: recipesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ["recipe", id],
                }),
            ])
        },
    })
}

// Arkivera ett recept
export function useArchiveRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) =>
            updateRecipe(id, { is_archived: true }),
        onSuccess: async (_data, id) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: recipesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ["recipe", id],
                }),
            ])
        },
    })
}

// Återställ ett recept
export function useRestoreRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) =>
            updateRecipe(id, { is_archived: false }),
        onSuccess: async (_data, id) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: recipesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ["recipe", id],
                }),
            ])
        },
    })
}

// Radera ett recept permanent
export function useDeleteRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) => deleteRecipe(id),
        onSuccess: async (_data, id) => {
            await queryClient.invalidateQueries({
                queryKey: recipesQueryKey,
            })

            queryClient.removeQueries({
                queryKey: ["recipe", id],
            })
        },
    })
}
