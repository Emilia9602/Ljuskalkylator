import { useMemo } from "react";
import type { SizesRecipe } from "../../types/recipe.types";
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients";
import type { RecipeValidationError } from "../../utils/validation/validateRecipe";
import { validateRecipe } from "../../utils/validation/validateRecipe";
import type { RecipeValidationMaterials } from "../../utils/validation/recipe.schema";

interface UseCalculatorRecipeValidationProps {
    recipeName: string;
    sizesRecipe: SizesRecipe;
    validationMaterials: RecipeValidationMaterials;
    hasAttemptedSubmit: boolean;
    materialsLoading: boolean;
    materialsError: boolean;
    calculatedRecipe: CalculatedRecipeIngredients | null;
}

export function useCalculatorRecipeValidation({
    recipeName,
    sizesRecipe,
    validationMaterials,
    hasAttemptedSubmit,
    materialsLoading,
    materialsError,
    calculatedRecipe,
}: UseCalculatorRecipeValidationProps) {
    const validationResult = useMemo(() => {
        if (!hasAttemptedSubmit || materialsLoading || materialsError) {
            return {
                isValid: true,
                errors: [] as RecipeValidationError[],
            };
        }

        return validateRecipe(
            recipeName,
            sizesRecipe,
            validationMaterials,
        );
    }, [
        hasAttemptedSubmit,
        materialsLoading,
        materialsError,
        recipeName,
        sizesRecipe,
        validationMaterials,
    ]);

    const ingredientValidationResult = useMemo(
        () =>
            validateRecipe(
                recipeName,
                sizesRecipe,
                validationMaterials,
            ),
        [recipeName, sizesRecipe, validationMaterials],
    );

    const ingredientsComplete =
        calculatedRecipe !== null &&
        !ingredientValidationResult.errors.some(
            (error) => error.section === 4,
        );

    return {
        validationResult,
        ingredientValidationResult,
        ingredientsComplete,
    };
}
