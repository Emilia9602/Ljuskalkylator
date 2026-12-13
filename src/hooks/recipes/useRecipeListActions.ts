import type {
    Dispatch,
    SetStateAction,
    SubmitEventHandler,
} from "react"
import { useNavigate } from "react-router-dom"
import type { ModalAlertData } from "../../components/ui/ModalAlert"
import type {
    RecipeCardAction,
    RecipeCardData,
} from "../../components/recipes/RecipeCard"
import {
    useArchiveRecipe,
    useCopyRecipe,
    useDeleteRecipe,
    useRestoreRecipe,
} from "./useRecipeMutations"
import { getErrorMessage } from "../../utils/recipes/recipeListHelpers"

interface UseRecipeListActionsProps {
    setModal: Dispatch<SetStateAction<ModalAlertData | null>>
    setCopyingRecipe: Dispatch<SetStateAction<RecipeCardData | null>>
    copyName: string
    setCopyName: Dispatch<SetStateAction<string>>
    copyingRecipe: RecipeCardData | null
}

export function useRecipeListActions({
    setModal,
    setCopyingRecipe,
    copyName,
    setCopyName,
    copyingRecipe,
}: UseRecipeListActionsProps) {
    const navigate = useNavigate()

    const archiveRecipe = useArchiveRecipe()
    const restoreRecipe = useRestoreRecipe()
    const removeRecipe = useDeleteRecipe()
    const copyRecipe = useCopyRecipe()

    // Kör en bekräftad databasåtgärd och visa resultatet
    async function runRecipeAction(
        action: () => Promise<unknown>,
        successTitle: string,
        successMessage: string,
    ) {
        setModal((current) =>
            current ? { ...current, isLoading: true } : current,
        )

        try {
            await action()

            setModal({
                type: "success",
                title: successTitle,
                message: successMessage,
            })
        } catch (error) {
            setModal({
                type: "error",
                title: "Åtgärden kunde inte genomföras",
                message: getErrorMessage(error),
            })
        }
    }

    function handleCardAction(
        recipe: RecipeCardData,
        action: RecipeCardAction,
    ) {
        if (action === "open") {
            navigate(`/recipes/${recipe.id}`)
            return
        }

        if (action === "edit") {
            navigate(`/calculator?recipeId=${recipe.id}`)
            return
        }

        if (action === "copy") {
            setCopyingRecipe(recipe)
            setCopyName(`Kopia av ${recipe.name || "Namnlöst utkast"}`)
            return
        }

        if (action === "archive") {
            setModal({
                type: "confirm",
                title: "Arkivera recept?",
                message: `Vill du arkivera "${recipe.name || "Namnlöst utkast"}"? Receptet finns kvar och kan återställas senare.`,
                confirmText: "Arkivera recept",
                confirmVariant: "primary",
                onConfirm: () => {
                    void runRecipeAction(
                        () => archiveRecipe.mutateAsync(recipe.id),
                        "Recept arkiverat",
                        "Receptet har flyttats till arkivet.",
                    )
                },
            })
            return
        }

        if (action === "restore") {
            setModal({
                type: "confirm",
                title: "Återställ recept?",
                message: `Vill du återställa "${recipe.name || "Namnlöst utkast"}" till dina aktiva recept?`,
                confirmText: "Återställ",
                confirmVariant: "primary",
                onConfirm: () => {
                    void runRecipeAction(
                        () => restoreRecipe.mutateAsync(recipe.id),
                        "Recept återställt",
                        "Receptet finns nu bland dina aktiva recept.",
                    )
                },
            })
            return
        }

        if (action === "delete") {
            setModal({
                type: "confirm",
                title: "Radera recept permanent?",
                message: `Vill du radera "${recipe.name || "Namnlöst utkast"}" permanent? Åtgärden går inte att ångra.`,
                confirmText: "Radera permanent",
                confirmVariant: "destructive",
                onConfirm: () => {
                    void runRecipeAction(
                        () => removeRecipe.mutateAsync(recipe.id),
                        "Recept raderat",
                        "Receptet har tagits bort.",
                    )
                },
            })
        }
    }

    const handleCopySubmit: SubmitEventHandler<HTMLFormElement> = async (
        event,
    ) => {
        event.preventDefault()

        if (!copyingRecipe || !copyName.trim() || copyRecipe.isPending) {
            return
        }

        try {
            const newRecipeId = await copyRecipe.mutateAsync({
                id: copyingRecipe.id,
                name: copyName.trim(),
            })

            setCopyingRecipe(null)
            navigate(`/recipes/${newRecipeId}`)
        } catch (error) {
            setCopyingRecipe(null)
            setModal({
                type: "error",
                title: "Kopieringen kunde inte genomföras",
                message: getErrorMessage(error),
            })
        }
    }

    return {
        handleCardAction,
        handleCopySubmit,
        isCopyPending: copyRecipe.isPending,
    }
}
