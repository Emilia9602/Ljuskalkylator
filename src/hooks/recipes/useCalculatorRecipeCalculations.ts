import { useMemo } from "react";
import type { Material } from "../../types/material.types";
import type {
    RecipeMaterialSnapshot,
    SizesRecipe,
} from "../../types/recipe.types";
import {
    calculateCosts,
    type MaterialCostSource,
    type RecipeCost,
} from "../../utils/calculations/calculateCosts";
import type { MaterialDensities } from "../../utils/calculations/calculatePartWaxWeights";
import type { SizeWeightContainer } from "../../utils/calculations/calculateSizeWeights";
import { calculateFullRecipe } from "../../utils/calculations/calculateFullRecipe";
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients";
import type { RecipeValidationMaterials } from "../../utils/validation/recipe.schema";

interface UseCalculatorRecipeCalculationsProps {
    sizesRecipe: SizesRecipe;
    materials: Material[];
    isEditMode: boolean;
    materialSnapshots: RecipeMaterialSnapshot[];
}

interface CalculatorRecipeCalculations {
    materialDensities: MaterialDensities;
    containers: SizeWeightContainer[];
    validationMaterials: RecipeValidationMaterials;
    calculatedRecipe: CalculatedRecipeIngredients | null;
    materialCostSources: MaterialCostSource[];
    recipeCosts: RecipeCost | null;
}

export function useCalculatorRecipeCalculations({
    sizesRecipe,
    materials,
    isEditMode,
    materialSnapshots,
}: UseCalculatorRecipeCalculationsProps): CalculatorRecipeCalculations {
    // Hämta densiteter från materialregistret.
    const materialDensities = useMemo<MaterialDensities>(() => {
        const fragrances = materials.filter(
            (material) => material.type === "fragrance",
        );

        const dyes = materials.filter(
            (material) => material.type === "dye",
        );

        const waxes = materials.filter(
            (material) => material.type === "wax",
        );

        return {
            fragrance:
                fragrances.find(
                    (material) =>
                        material.id === sizesRecipe.fragranceMaterialId,
                )?.density ?? null,

            dyes: Object.fromEntries(
                dyes.map((material) => [
                    material.id,
                    material.density,
                ]),
            ),

            waxes: Object.fromEntries(
                waxes.map((material) => [
                    material.id,
                    material.density,
                ]),
            ),
        };
    }, [materials, sizesRecipe.fragranceMaterialId]);

    // Hämta behållarnas volymer från materialregistret.
    const containers = useMemo<SizeWeightContainer[]>(
        () =>
            materials
                .filter((material) => material.type === "container")
                .map((material) => ({
                    id: material.id,
                    volume: material.container_volume,
                })),
        [materials],
    );

    // Samla materiallistorna som används av receptvalideringen.
    const validationMaterials = useMemo<RecipeValidationMaterials>(
        () => ({
            containers,
            dyes: materials.filter(
                (material) => material.type === "dye",
            ),
            fragrances: materials.filter(
                (material) => material.type === "fragrance",
            ),
            waxes: materials.filter(
                (material) => material.type === "wax",
            ),
            wicks: materials.filter(
                (material) => material.type === "wick",
            ),
        }),
        [materials, containers],
    );

    // Beräkna receptets ingredienser.
    const calculatedRecipe = useMemo(
        () =>
            calculateFullRecipe(
                sizesRecipe,
                materialDensities,
                containers,
            ),
        [sizesRecipe, materialDensities, containers],
    );

    // Använd sparade materialsnapshots vid redigering.
    // Nya recept använder materialregistret.
    const materialCostSources = useMemo<MaterialCostSource[]>(
        () =>
            isEditMode
                ? materialSnapshots
                : materials.map((material) => ({
                    material_id: material.id,
                    name: material.name,
                    type: material.type,
                    price_per_unit: material.price_per_unit,
                    purchase_price: material.purchase_price,
                    purchase_quantity: material.purchase_quantity,
                    purchase_unit: material.purchase_unit,
                    density: material.density,
                })),
        [isEditMode, materialSnapshots, materials],
    );

    // Gemensam kostnadsberäkning för ingredienser och pris.
    const recipeCosts = useMemo<RecipeCost | null>(() => {
        if (!calculatedRecipe) {
            return null;
        }

        return calculateCosts(
            sizesRecipe.sizes,
            calculatedRecipe.sizes,
            materialCostSources,
            sizesRecipe.fragranceMaterialId,
        );
    }, [
        sizesRecipe.sizes,
        sizesRecipe.fragranceMaterialId,
        calculatedRecipe,
        materialCostSources,
    ]);

    return {
        materialDensities,
        containers,
        validationMaterials,
        calculatedRecipe,
        materialCostSources,
        recipeCosts,
    };
}
