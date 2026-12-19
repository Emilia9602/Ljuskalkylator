import type { SizesRecipe } from "../../types/recipe.types"
import {
    calculateCosts,
    type MaterialCostSource,
    type RecipeCost,
} from "./calculateCosts"
import { calculateFullRecipe } from "./calculateFullRecipe"
import type { MaterialDensities } from "./calculatePartWaxWeights"

export interface RecipeContainerVolume {
    id: string
    volume: number | null
}

export interface CalculateRecipePriceComparisonInput {
    recipe: SizesRecipe
    savedMaterialSources: MaterialCostSource[]
    currentMaterialSources: MaterialCostSource[]
    savedContainerVolumes: RecipeContainerVolume[]
    currentContainerVolumes: RecipeContainerVolume[]
}

export interface RecipePriceComparison {
    savedCosts: RecipeCost
    currentCosts: RecipeCost
}

/**
 * Kombinerar materialuppgifter så att sparade snapshots
 * prioriteras och aktuella materialuppgifter används som reserv.
 */
function mergeMaterialSources(
    savedSources: MaterialCostSource[],
    currentSources: MaterialCostSource[],
): MaterialCostSource[] {
    const materialsById = new Map(
        currentSources.map((material) => [
            material.material_id,
            material,
        ]),
    )

    for (const material of savedSources) {
        materialsById.set(material.material_id, material)
    }

    return Array.from(materialsById.values())
}

/**
 * Kombinerar behållarvolymer med samma prioriteringsordning
 * som materialuppgifterna.
 */
function mergeContainerVolumes(
    savedVolumes: RecipeContainerVolume[],
    currentVolumes: RecipeContainerVolume[],
): RecipeContainerVolume[] {
    const volumesById = new Map(
        currentVolumes.map((container) => [
            container.id,
            container,
        ]),
    )

    for (const container of savedVolumes) {
        volumesById.set(container.id, container)
    }

    return Array.from(volumesById.values())
}

/**
 * Hämtar densiteter för receptets material från den valda
 * uppsättningen materialuppgifter.
 */
function getMaterialDensities(
    recipe: SizesRecipe,
    materialSources: MaterialCostSource[],
): MaterialDensities {
    const materialsById = new Map(
        materialSources.map((material) => [
            material.material_id,
            material,
        ]),
    )

    const waxes: Record<string, number | null> = {}
    const dyes: Record<string, number | null> = {}

    for (const size of recipe.sizes) {
        for (const part of size.parts) {
            for (const wax of part.wax) {
                if (!wax.materialId) continue

                waxes[wax.materialId] =
                    materialsById.get(wax.materialId)?.density ?? null
            }

            for (const dye of part.dyes) {
                if (!dye.materialId) continue

                dyes[dye.materialId] =
                    materialsById.get(dye.materialId)?.density ?? null
            }
        }
    }

    const fragranceDensity =
        recipe.fragranceMaterialId
            ? materialsById.get(recipe.fragranceMaterialId)?.density ?? null
            : null

    return {
        fragrance: recipe.hasFragrance
            ? fragranceDensity
            : null,
        dyes,
        waxes,
    }
}

/**
 * Beräknar receptets kostnader med en viss uppsättning
 * materialuppgifter, densiteter och behållarvolymer.
 */
function calculateRecipeCosts(
    recipe: SizesRecipe,
    materialSources: MaterialCostSource[],
    containers: RecipeContainerVolume[],
): RecipeCost | null {
    const densities = getMaterialDensities(
        recipe,
        materialSources,
    )

    const calculatedRecipe = calculateFullRecipe(
        recipe,
        densities,
        containers,
    )

    if (!calculatedRecipe) return null

    return calculateCosts(
        recipe.sizes,
        calculatedRecipe.sizes,
        materialSources,
        recipe.fragranceMaterialId,
    )
}

/**
 * Jämför receptets kostnader före och efter en uppdatering
 * av materialpriserna.
 */
export function calculateRecipePriceComparison({
    recipe,
    savedMaterialSources,
    currentMaterialSources,
    savedContainerVolumes,
    currentContainerVolumes,
}: CalculateRecipePriceComparisonInput): RecipePriceComparison | null {
    // Nuvarande kostnader: snapshots i första hand,
    // aktuella materialuppgifter som reserv.
    const savedSources = mergeMaterialSources(
        savedMaterialSources,
        currentMaterialSources,
    )

    const savedContainers = mergeContainerVolumes(
        savedContainerVolumes,
        currentContainerVolumes,
    )

    // Nya kostnader: endast aktuella materialuppgifter.
    const savedCosts = calculateRecipeCosts(
        recipe,
        savedSources,
        savedContainers,
    )

    const currentCosts = calculateRecipeCosts(
        recipe,
        currentMaterialSources,
        currentContainerVolumes,
    )

    if (!savedCosts || !currentCosts) {
        return null
    }

    return {
        savedCosts,
        currentCosts,
    }
}
