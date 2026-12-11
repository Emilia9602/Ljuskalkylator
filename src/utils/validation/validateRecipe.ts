
import type { z } from "zod";
import type { SizesRecipe } from "../../types/recipe.types";
import {
    createCompleteRecipeSchema,
    type RecipeValidationMaterials,
} from "./recipe.schema";

export interface RecipeValidationError {
    id: string;
    section: number;
    text: string;
    path: (string | number)[];
    sizeId?: string;
    partId?: string;
}

export interface RecipeValidationResult {
    isValid: boolean;
    errors: RecipeValidationError[];
}

function getErrorSection(path: (string | number)[]): number {
    const [first, , field] = path;

    if (first === "totalMass") return 2;
    if (first === "fragranceMaterialId") return 4;

    if (first !== "sizes") return 1;

    if (
        field === "quantity" ||
        field === "containerId" ||
        field === "fillPercentage" ||
        field === "weightPerCandle" ||
        field === "manualWeightTotalMode"
    ) {
        return 2;
    }

    if (field === "fragrancePercentage") return 4;

    if (field === "wicks") return 5;

    if (field === "parts") {
        const partField = path[4];

        if (
            partField === undefined ||
            partField === "amount"
        ) {
            return 3;
        }

        return 4;
    }

    if (field === "pricing") return 6;

    return 2;
}

function mapZodIssue(
    issue: z.core.$ZodIssue,
    index: number,
    recipe: SizesRecipe,
): RecipeValidationError {
    const path = issue.path as (string | number)[];

    const sizeIndex =
        path[0] === "sizes" && typeof path[1] === "number"
            ? path[1]
            : undefined;

    const partIndex =
        path[0] === "sizes" &&
            typeof path[1] === "number" &&
            path[2] === "parts" &&
            typeof path[3] === "number"
            ? path[3]
            : undefined;

    const size = sizeIndex !== undefined
        ? recipe.sizes[sizeIndex]
        : undefined;

    const part = size && partIndex !== undefined
        ? size.parts[partIndex]
        : undefined;

    return {
        id: `${path.join("-")}-${index}`,
        section: getErrorSection(path),
        text: issue.message,
        path,
        sizeId: size?.id,
        partId: part?.id,
    };
}

export function validateRecipe(
    recipeName: string,
    recipe: SizesRecipe,
    materials: RecipeValidationMaterials,
): RecipeValidationResult {
    const errors: RecipeValidationError[] = [];

    if (!recipeName.trim()) {
        errors.push({
            id: "recipe-name",
            section: 1,
            text: "Ange ett receptnamn för att kunna spara som Ej testat.",
            path: ["recipeName"],
        });
    }

    const completeRecipeSchema = createCompleteRecipeSchema(materials);
    const result = completeRecipeSchema.safeParse(recipe);

    if (!result.success) {
        errors.push(
            ...result.error.issues.map((issue, index) =>
                mapZodIssue(issue, index, recipe),
            ),
        );
    }

    errors.sort((a, b) => a.section - b.section);

    return {
        isValid: errors.length === 0,
        errors,
    };
}
