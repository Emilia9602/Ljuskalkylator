import { useNavigate } from "react-router-dom";
import type { RecipeStatus } from "../../types/recipe-details.types";
import { useArchiveRecipe, useCopyRecipe, useDeleteRecipe, useRestoreRecipe, useUpdateRecipe } from "./useRecipeMutations";
import { getRecipeWithDetails } from "../../services/recipe.service";

type RecipeWithDetails = NonNullable<
    Awaited<ReturnType<typeof getRecipeWithDetails>>
>;

interface UseRecipeDetailsActionsProps {
    recipeId: number;
    data: RecipeWithDetails | undefined;
    copyName: string;
    setStatus: (status: RecipeStatus) => void;
    setIsArchived: (isArchived: boolean) => void;
    closeModal: () => void;
}

export function useRecipeDetailsActions({
    recipeId,
    data,
    copyName,
    setStatus,
    setIsArchived,
    closeModal,
}: UseRecipeDetailsActionsProps) {
    const navigate = useNavigate();

    const copyMutation = useCopyRecipe();
    const updateMutation = useUpdateRecipe();
    const archiveMutation = useArchiveRecipe();
    const restoreMutation = useRestoreRecipe();
    const deleteMutation = useDeleteRecipe();

    function handleApprove() {
        updateMutation.mutate(
            {
                id: recipeId,
                values: {
                    status: "approved",
                },
            },
            {
                onSuccess: () => {
                    setStatus("godkant");
                    closeModal();
                },
                onError: (error) => {
                    console.error("Kunde inte godkänna receptet:", error);
                },
            },
        );
    }

    function handleArchive() {
        archiveMutation.mutate(recipeId, {
            onSuccess: () => {
                setIsArchived(true);
                closeModal();
            },
            onError: (error) => {
                console.error("Kunde inte arkivera receptet:", error);
            },
        });
    }

    function handleRestore() {
        restoreMutation.mutate(recipeId, {
            onSuccess: () => {
                setIsArchived(false);
                closeModal();
            },
            onError: (error) => {
                console.error("Kunde inte återställa receptet:", error);
            },
        });
    }

    function handleDelete() {
        deleteMutation.mutate(recipeId, {
            onSuccess: () => {
                closeModal();
                navigate("/recipes");
            },
            onError: (error) => {
                console.error("Kunde inte ta bort receptet:", error);
            },
        });
    }

    async function handleCopy() {
        if (!data || !copyName.trim() || copyMutation.isPending) {
            return;
        }

        try {
            const newRecipeId = await copyMutation.mutateAsync({
                id: recipeId,
                name: copyName.trim(),
            });

            closeModal();
            navigate(`/recipes/${newRecipeId}`);
        } catch (error) {
            console.error("Kunde inte kopiera receptet:", error);
        }
    }

    function handleUpdatePrices() {
        closeModal();
    }

    return {
        handleApprove,
        handleArchive,
        handleRestore,
        handleDelete,
        handleCopy,
        handleUpdatePrices,
        isCopyPending: copyMutation.isPending,
        isApprovePending: updateMutation.isPending,
        isArchivePending: archiveMutation.isPending,
        isRestorePending: restoreMutation.isPending,
        isDeletePending: deleteMutation.isPending,
    };
}
