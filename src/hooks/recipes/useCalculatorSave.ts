import { useState } from "react";
import type { SizesRecipe } from "../../types/recipe.types";
import { useSaveRecipe } from "./useRecipeMutations";

type SaveStatus = "draft" | "untested";

interface UseCalculatorSaveProps {
    recipeId: number | null;
    recipeName: string;
    recipeNotes: string;
    sizesRecipe: SizesRecipe;
    onSaved: (recipeId: number, status: SaveStatus) => void;
}

export function useCalculatorSave({
    recipeId,
    recipeName,
    recipeNotes,
    sizesRecipe,
    onSaved,
}: UseCalculatorSaveProps) {
    const saveRecipeMutation = useSaveRecipe();

    const [saveError, setSaveError] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

    const clearSaveMessages = () => {
        setSaveError(null);
        setSaveSuccess(null);
    };

    const saveRecipe = async (status: SaveStatus): Promise<boolean> => {
        clearSaveMessages();

        try {
            const savedRecipeId = await saveRecipeMutation.mutateAsync({
                recipeId,
                name: recipeName.trim(),
                notes: recipeNotes,
                recipe: sizesRecipe,
                status,
            });

            onSaved(savedRecipeId, status);

            setSaveSuccess(
                status === "draft"
                    ? "Utkastet har sparats!"
                    : "Receptet har sparats som Ej testat!",
            );

            return true;
        } catch (error) {
            console.error(
                status === "draft"
                    ? "Kunde inte spara utkastet:"
                    : "Kunde inte spara receptet:",
                error,
            );

            setSaveError(
                status === "draft"
                    ? "Utkastet kunde inte sparas. Kontrollera anslutningen och försök igen."
                    : "Receptet kunde inte sparas. Kontrollera anslutningen och försök igen.",
            );

            return false;
        }
    };

    return {
        saveRecipe,
        saveError,
        saveSuccess,
        setSaveError,
        setSaveSuccess,
        clearSaveMessages,
        isSaving: saveRecipeMutation.isPending,
    };
}