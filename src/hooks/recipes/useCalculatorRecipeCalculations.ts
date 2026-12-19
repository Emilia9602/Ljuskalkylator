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
    // Använd snapshots för beräkningar i redigeringsläget.
    // Nya recept använder alltid aktuella materialuppgifter.
    const calculationMaterials = useMemo(
        () =>
            isEditMode
                ? materialSnapshots.map((snapshot) => ({
                    id: snapshot.material_id,
                    type: snapshot.type,
                    density: snapshot.density,
                    container_volume: snapshot.container_volume,
                }))
                : materials.map((material) => ({
                    id: material.id,
                    type: material.type,
                    density: material.density,
                    container_volume: material.container_volume,
                })),
        [isEditMode, materialSnapshots, materials],
    );

    // Hämta densiteter från rätt materialunderlag.
    const materialDensities = useMemo<MaterialDensities>(() => {
        const fragrance = calculationMaterials.find(
            (material) =>
                material.id === sizesRecipe.fragranceMaterialId &&
                material.type === "fragrance",
        );

        return {
            fragrance: fragrance?.density ?? null,

            dyes: Object.fromEntries(
                calculationMaterials
                    .filter((material) => material.type === "dye")
                    .map((material) => [
                        material.id,
                        material.density,
                    ]),
            ),

            waxes: Object.fromEntries(
                calculationMaterials
                    .filter((material) => material.type === "wax")
                    .map((material) => [
                        material.id,
                        material.density,
                    ]),
            ),
        };
    }, [calculationMaterials, sizesRecipe.fragranceMaterialId]);

    // Behållarvolymer används i viktberäkningarna.
    const containers = useMemo<SizeWeightContainer[]>(
        () =>
            calculationMaterials
                .filter((material) => material.type === "container")
                .map((material) => ({
                    id: material.id,
                    volume: material.container_volume,
                })),
        [calculationMaterials],
    );

    // Valideringen kontrollerar material mot det aktuella registret,
    // men använder snapshots för beräkningar i redigeringsläget.
    const validationMaterials = useMemo<RecipeValidationMaterials>(
        () => ({
            containers: materials
                .filter((material) => material.type === "container")
                .map((material) => ({
                    id: material.id,
                    volume: material.container_volume,
                })),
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
            calculationContainers: containers,
            calculationDensities: materialDensities,
        }),
        [materials, containers, materialDensities],
    );

    // Beräkna receptets ingredienser med rätt densiteter och behållarvolymer.
    const calculatedRecipe = useMemo(
        () =>
            calculateFullRecipe(
                sizesRecipe,
                materialDensities,
                containers,
            ),
        [sizesRecipe, materialDensities, containers],
    );

    // Kostnader använder snapshots i redigeringsläget.
    const materialCostSources = useMemo<MaterialCostSource[]>(
        () =>
            isEditMode
                ? materialSnapshots.map((snapshot) => ({
                    material_id: snapshot.material_id,
                    name: snapshot.name,
                    type: snapshot.type,
                    price_per_unit: snapshot.price_per_unit,
                    purchase_price: snapshot.purchase_price,
                    purchase_quantity: snapshot.purchase_quantity,
                    purchase_unit: snapshot.purchase_unit,
                    density: snapshot.density,
                }))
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

    // Beräkna kostnader först när ingrediensberäkningen är tillgänglig.
    const recipeCosts = useMemo(
        () =>
            calculatedRecipe
                ? calculateCosts(
                    sizesRecipe.sizes,
                    calculatedRecipe.sizes,
                    materialCostSources,
                    sizesRecipe.fragranceMaterialId,
                )
                : null,
        [
            sizesRecipe.sizes,
            sizesRecipe.fragranceMaterialId,
            calculatedRecipe,
            materialCostSources,
        ],
    );

    return {
        materialDensities,
        containers,
        validationMaterials,
        calculatedRecipe,
        materialCostSources,
        recipeCosts,
    };
}
