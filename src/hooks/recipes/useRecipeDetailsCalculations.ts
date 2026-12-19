import { useMemo } from "react";
import type {
    RecipePartsIngredient,
    RecipePartsSize,
    RecipeSize,
    RecipeSizeSummary,
} from "../../types/recipe-details.types";
import type { Material } from "../../types/material.types";
import type {
    MaterialCost,
    MaterialCostSource,
} from "../../utils/calculations/calculateCosts";
import { calculateCosts } from "../../utils/calculations/calculateCosts";
import { calculateFullRecipe } from "../../utils/calculations/calculateFullRecipe";
import {
    calculateRecipePriceComparison,
    type RecipeContainerVolume,
} from "../../utils/calculations/calculateRecipePriceComparison";
import {
    getDensity,
    mapRecipeToCalculationInput,
} from "../../utils/recipes/recipeDetailsMappers";
import { formatNumber } from "../../utils/formatters/recipeDetailsFormatters";
import { getRecipeWithDetails } from "../../services/recipe.service";

type RecipeWithDetails = NonNullable<
    Awaited<ReturnType<typeof getRecipeWithDetails>>
>;

interface UseRecipeDetailsCalculationsProps {
    data: RecipeWithDetails | undefined;
    currentMaterials: Material[];
    isDraft: boolean;
}

type CostCategoryKey =
    | "wax"
    | "fragrance"
    | "dye"
    | "wick"
    | "container";

type DisplayCostCategoryKey =
    | "wax"
    | "fragrance"
    | "dyes"
    | "wicks"
    | "containers";

const COST_CATEGORIES: {
    key: CostCategoryKey;
    materialType: string;
    displayKey: DisplayCostCategoryKey;
}[] = [
        { key: "wax", materialType: "wax", displayKey: "wax" },
        { key: "fragrance", materialType: "fragrance", displayKey: "fragrance" },
        { key: "dye", materialType: "dye", displayKey: "dyes" },
        { key: "wick", materialType: "wick", displayKey: "wicks" },
        { key: "container", materialType: "container", displayKey: "containers" },
    ];

function getCategoryCosts(materials: MaterialCost[]) {
    const costs: Record<DisplayCostCategoryKey, number> = {
        wax: 0,
        fragrance: 0,
        dyes: 0,
        wicks: 0,
        containers: 0,
    };

    const costsIncomplete: Record<DisplayCostCategoryKey, boolean> = {
        wax: false,
        fragrance: false,
        dyes: false,
        wicks: false,
        containers: false,
    };

    COST_CATEGORIES.forEach(({ materialType, displayKey }) => {
        const matchingMaterials = materials.filter(
            (material) => material.materialType === materialType,
        );

        matchingMaterials.forEach((material) => {
            if (
                material.status === "incomplete" ||
                material.costTotal === null
            ) {
                costsIncomplete[displayKey] = true;
            }

            costs[displayKey] += material.costTotal ?? 0;
        });
    });

    return {
        costs,
        costsIncomplete,
    };
}

function getWickSummary(
    size: RecipeWithDetails["recipe_sizes"][number],
): string {
    return size.recipe_size_materials
        .filter((item) => item.material?.type === "wick")
        .map((item) => {
            const quantity = Number(item.quantity);

            if (!Number.isFinite(quantity) || quantity <= 0) {
                return null;
            }

            return `${item.material?.name ?? "Veke"} (${formatNumber(quantity)})`;
        })
        .filter((wick): wick is string => wick !== null)
        .join(", ");
}

function getMaterialCost(
    materials: MaterialCost[],
    materialId: string | null,
): MaterialCost | undefined {
    if (!materialId) return undefined;

    return materials.find(
        (material) => material.materialId === materialId,
    );
}

function getSnapshotMaterialName(
    snapshots: RecipeWithDetails["recipe_material_snapshots"],
    materialId: string | null,
): string | null {
    if (!materialId) return null;

    return (
        snapshots.find(
            (snapshot) => snapshot.material_id === materialId,
        )?.name ?? null
    );
}

export function useRecipeDetailsCalculations({
    data,
    currentMaterials,
    isDraft,
}: UseRecipeDetailsCalculationsProps) {
    const currentMaterialsById = useMemo(
        () =>
            new Map(
                currentMaterials.map((material) => [
                    String(material.id),
                    material,
                ]),
            ),
        [currentMaterials],
    );

    const calculationInput = useMemo(
        () => (data ? mapRecipeToCalculationInput(data) : null),
        [data],
    );

    const materialDensities = useMemo(() => {
        if (!data) {
            return {
                fragrance: null,
                dyes: {},
                waxes: {},
            };
        }

        const snapshots = isDraft
            ? []
            : data.recipe_material_snapshots;

        const waxes: Record<string, number | null> = {};
        const dyes: Record<string, number | null> = {};

        data.recipe_sizes.forEach((size) => {
            size.recipe_parts.forEach((part) => {
                part.recipe_part_waxes.forEach((wax) => {
                    const materialId = wax.wax_material_id;
                    const material = currentMaterialsById.get(materialId);

                    waxes[materialId] = getDensity(
                        materialId,
                        material?.density ?? null,
                        snapshots,
                    );
                });

                part.recipe_part_dyes.forEach((dye) => {
                    const materialId = dye.dye_material_id;
                    const material = currentMaterialsById.get(materialId);

                    dyes[materialId] = getDensity(
                        materialId,
                        material?.density ?? null,
                        snapshots,
                    );
                });
            });
        });

        const fragranceMaterialId = data.fragrance_material_id;
        const currentFragrance = fragranceMaterialId
            ? currentMaterialsById.get(fragranceMaterialId)
            : null;

        const fragrance =
            data.has_fragrance && fragranceMaterialId
                ? getDensity(
                    fragranceMaterialId,
                    currentFragrance?.density ?? null,
                    snapshots,
                )
                : null;

        return {
            fragrance,
            dyes,
            waxes,
        };
    }, [data, isDraft, currentMaterialsById]);

    const containers = useMemo(() => {
        if (!data) return [];

        const uniqueContainers = new Map<
            string,
            { id: string; volume: number | null }
        >();

        data.recipe_sizes.forEach((size) => {
            if (!size.container_id) return;

            const container = currentMaterialsById.get(size.container_id);

            if (!uniqueContainers.has(size.container_id)) {
                uniqueContainers.set(size.container_id, {
                    id: size.container_id,
                    volume: container?.container_volume ?? null,
                });
            }
        });

        return Array.from(uniqueContainers.values());
    }, [data, currentMaterialsById]);

    const savedContainerVolumes = useMemo<RecipeContainerVolume[]>(() => {
        if (!data) return [];

        const uniqueContainers = new Map<string, RecipeContainerVolume>();

        data.recipe_sizes.forEach((size) => {
            if (!size.container_id) return;

            if (uniqueContainers.has(size.container_id)) return;

            const snapshot = data.recipe_material_snapshots.find(
                (item) => item.material_id === size.container_id,
            );

            const currentContainer = currentMaterialsById.get(size.container_id);

            uniqueContainers.set(size.container_id, {
                id: size.container_id,
                volume: snapshot
                    ? snapshot.container_volume
                    : currentContainer?.container_volume ?? null,
            });
        });

        return Array.from(uniqueContainers.values());
    }, [data, currentMaterialsById]);

    // Sparade recept använder snapshot-volymer.
    // Utkast använder aktuella volymer från materialregistret.
    const calculationContainers = useMemo(
        () => (isDraft ? containers : savedContainerVolumes),
        [isDraft, containers, savedContainerVolumes],
    );

    const calculatedRecipe = useMemo(() => {
        if (!calculationInput) return null;

        return calculateFullRecipe(
            calculationInput,
            materialDensities,
            calculationContainers,
        );
    }, [calculationInput, materialDensities, calculationContainers]);

    // Beräkna receptets totala doftmängd för samtliga ljus.
    const totalFragranceWeight = useMemo<number | null>(() => {
        if (!calculationInput?.hasFragrance) return 0;
        if (!calculatedRecipe) return null;

        let total = 0;

        for (const calculatedSize of calculatedRecipe.sizes) {
            const inputSize = calculationInput.sizes.find(
                (size) => String(size.id) === calculatedSize.sizeId,
            );

            if (!inputSize || inputSize.quantity.trim() === "") {
                return null;
            }

            const quantity = Number(inputSize.quantity);

            if (!Number.isFinite(quantity) || quantity < 0) {
                return null;
            }

            for (const part of calculatedSize.parts) {
                if (!Number.isFinite(part.fragranceWeight)) {
                    return null;
                }

                total += part.fragranceWeight * quantity;
            }
        }

        return total;
    }, [calculationInput, calculatedRecipe]);

    const currentMaterialSources = useMemo<MaterialCostSource[]>(
        () =>
            currentMaterials.map((material) => ({
                material_id: String(material.id),
                name: material.name,
                type: material.type,
                price_per_unit: null,
                purchase_price: material.purchase_price,
                purchase_quantity: material.purchase_quantity,
                purchase_unit: material.purchase_unit,
                density: material.density,
            })),
        [currentMaterials],
    );

    const materialSources = useMemo<MaterialCostSource[]>(() => {
        const sources = new Map<string, MaterialCostSource>(
            currentMaterialSources.map((material) => [
                material.material_id,
                material,
            ]),
        );

        if (!isDraft && data) {
            data.recipe_material_snapshots.forEach((snapshot) => {
                sources.set(snapshot.material_id, {
                    material_id: snapshot.material_id,
                    name: snapshot.name,
                    type: snapshot.type,
                    price_per_unit: null,
                    purchase_price: snapshot.purchase_price,
                    purchase_quantity: snapshot.purchase_quantity,
                    purchase_unit: snapshot.purchase_unit,
                    density: snapshot.density,
                });
            });
        }

        return Array.from(sources.values());
    }, [currentMaterialSources, isDraft, data]);

    const calculatedCosts = useMemo(() => {
        if (!calculationInput || !calculatedRecipe) return null;

        return calculateCosts(
            calculationInput.sizes,
            calculatedRecipe.sizes,
            materialSources,
            calculationInput.fragranceMaterialId,
        );
    }, [calculationInput, calculatedRecipe, materialSources]);

    const priceComparison = useMemo(() => {
        if (!calculationInput || isDraft) return null;

        return calculateRecipePriceComparison({
            recipe: calculationInput,
            savedMaterialSources: materialSources,
            currentMaterialSources,
            savedContainerVolumes,
            currentContainerVolumes: containers,
        });
    }, [
        calculationInput,
        isDraft,
        materialSources,
        currentMaterialSources,
        savedContainerVolumes,
        containers,
    ]);

    const recipeSizes = useMemo<RecipeSizeSummary[]>(() => {
        if (!data) return [];

        return data.recipe_sizes.map((size) => {
            const container = size.container_id
                ? currentMaterialsById.get(size.container_id)
                : null;

            return {
                id: String(size.id),
                name: size.name,
                quantity: size.quantity ?? 0,
                container: container?.name ?? "Ingen behållare",
                volume:
                    container?.container_volume != null
                        ? formatNumber(container.container_volume)
                        : "Volym saknas",
                fillPercentage: size.fill_percentage,
                fragrancePercentage: size.fragrance_percentage,
                weightPerCandle: size.weight_per_candle,
                wicks: getWickSummary(size),
            };
        });
    }, [data, currentMaterialsById]);

    const recipePartSizes = useMemo<RecipePartsSize[]>(() => {
        if (!data || !calculatedRecipe || !calculatedCosts) return [];

        return data.recipe_sizes.map((size) => {
            const calculatedSize = calculatedRecipe.sizes.find(
                (item) => item.sizeId === String(size.id),
            );

            const sizeCosts = calculatedCosts.sizes.find(
                (item) => item.sizeId === String(size.id),
            );

            const quantity =
                size.quantity != null &&
                    Number.isFinite(Number(size.quantity))
                    ? Number(size.quantity)
                    : null;

            const parts = size.recipe_parts.map((part) => {
                const calculatedPart = calculatedSize?.parts.find(
                    (item) => item.partId === String(part.id),
                );

                const partCost = sizeCosts?.parts.find(
                    (item) => item.partId === String(part.id),
                );

                const ingredients: RecipePartsIngredient[] = [];

                calculatedPart?.waxAmounts.forEach((wax) => {
                    const materialCost = getMaterialCost(
                        partCost?.materials ?? [],
                        wax.materialId,
                    );

                    const waxMaterial = wax.materialId
                        ? currentMaterialsById.get(wax.materialId)
                        : null;

                    const waxSnapshotName = getSnapshotMaterialName(
                        data.recipe_material_snapshots,
                        wax.materialId,
                    );

                    ingredients.push({
                        id: wax.id,
                        name:
                            waxSnapshotName ??
                            materialCost?.materialName ??
                            waxMaterial?.name ??
                            "Vax",
                        comment: materialCost?.missingReason ?? "",
                        kind: "wax",
                        amountPerCandle: wax.amount,
                        totalAmount:
                            wax.amount === null || quantity === null
                                ? null
                                : wax.amount * quantity,
                        mlPerCandle: wax.volume,
                        totalMl:
                            wax.volume === null || quantity === null
                                ? null
                                : wax.volume * quantity,
                        cost: materialCost?.costTotal ?? null,
                        costMissingReason:
                            materialCost?.missingReason ?? null,
                    });
                });

                calculatedPart?.dyeAmounts.forEach((dye) => {
                    const materialCost = getMaterialCost(
                        partCost?.materials ?? [],
                        dye.materialId,
                    );

                    const dyeMaterial = dye.materialId
                        ? currentMaterialsById.get(dye.materialId)
                        : null;

                    const dyeSnapshotName = getSnapshotMaterialName(
                        data.recipe_material_snapshots,
                        dye.materialId,
                    );

                    ingredients.push({
                        id: dye.id,
                        name:
                            dyeSnapshotName ??
                            materialCost?.materialName ??
                            dyeMaterial?.name ??
                            "Färgämne",
                        comment: materialCost?.missingReason ?? "",
                        kind: "dye",
                        amountPerCandle: dye.weight,
                        totalAmount:
                            quantity === null
                                ? null
                                : dye.weight * quantity,
                        mlPerCandle: dye.volume,
                        totalMl:
                            dye.volume === null || quantity === null
                                ? null
                                : dye.volume * quantity,
                        cost: materialCost?.costTotal ?? null,
                        costMissingReason:
                            materialCost?.missingReason ?? null,
                    });
                });

                if (
                    data.has_fragrance &&
                    data.fragrance_material_id &&
                    calculatedPart &&
                    calculatedPart.fragranceWeight > 0
                ) {
                    const fragranceMaterialId = data.fragrance_material_id;

                    const fragranceSnapshotName = getSnapshotMaterialName(
                        data.recipe_material_snapshots,
                        fragranceMaterialId,
                    );

                    const fragranceMaterial =
                        currentMaterialsById.get(fragranceMaterialId);

                    const fragranceCost = getMaterialCost(
                        partCost?.materials ?? [],
                        fragranceMaterialId,
                    );

                    ingredients.push({
                        id: `fragrance-${fragranceMaterialId}`,
                        name:
                            fragranceSnapshotName ??
                            fragranceMaterial?.name ??
                            "Doftolja",
                        comment: fragranceCost?.missingReason ?? "",
                        kind: "fragrance",
                        amountPerCandle: calculatedPart.fragranceWeight,
                        totalAmount:
                            quantity === null
                                ? null
                                : calculatedPart.fragranceWeight * quantity,
                        mlPerCandle: calculatedPart.fragranceVolume,
                        totalMl:
                            calculatedPart.fragranceVolume === null ||
                                quantity === null
                                ? null
                                : calculatedPart.fragranceVolume * quantity,
                        cost: fragranceCost?.costTotal ?? null,
                        costMissingReason:
                            fragranceCost?.missingReason ?? null,
                    });
                }

                const finishedWeight =
                    calculatedPart?.finishedWeight ?? null;

                const candleWeight =
                    calculatedSize?.finishedWeightPerCandle ?? null;

                const percentageOfCandle =
                    finishedWeight !== null &&
                        candleWeight !== null &&
                        candleWeight > 0
                        ? (finishedWeight / candleWeight) * 100
                        : null;

                return {
                    id: String(part.id),
                    name: part.name,
                    type: (
                        part.type === "decoration"
                            ? "Dekoration"
                            : "Lager"
                    ) as "Dekoration" | "Lager",
                    weightPerCandle: finishedWeight,
                    percentageOfCandle,
                    sourceTemplateName: part.template_name,
                    costPerCandle: partCost?.costPerCandle ?? null,
                    totalCost: partCost?.costTotal ?? null,
                    costIsComplete: partCost?.status === "complete",
                    ingredients,
                };
            });

            const container = size.container_id
                ? currentMaterialsById.get(size.container_id)
                : null;

            return {
                id: String(size.id),
                name: size.name,
                quantity: size.quantity ?? 0,
                container: container?.name ?? "Ingen behållare",
                volume:
                    container?.container_volume != null
                        ? formatNumber(container.container_volume)
                        : "Volym saknas",
                fillPercentage: size.fill_percentage,
                fragrancePercentage: size.fragrance_percentage,
                weightPerCandle:
                    calculatedSize?.finishedWeightPerCandle ?? null,
                wicks: getWickSummary(size),
                parts,
            };
        });
    }, [
        data,
        calculatedRecipe,
        calculatedCosts,
        currentMaterialsById,
    ]);

    const costSizes = useMemo<RecipeSize[]>(() => {
        if (!data || !calculatedCosts) return [];

        return calculatedCosts.sizes.map((sizeCost) => {
            const databaseSize = data.recipe_sizes.find(
                (item) => String(item.id) === sizeCost.sizeId,
            );

            const { costs, costsIncomplete } = getCategoryCosts(
                sizeCost.materials,
            );

            return {
                id: sizeCost.sizeId,
                name: databaseSize?.name ?? "",
                quantity: sizeCost.quantity,
                container: databaseSize?.container_id
                    ? currentMaterialsById.get(
                        databaseSize.container_id,
                    )?.name ?? "Ingen behållare"
                    : "Ingen behållare",
                volume: "",
                fillPercentage: databaseSize?.fill_percentage ?? 0,
                fragrancePercentage:
                    databaseSize?.fragrance_percentage ?? 0,
                weightPerCandle:
                    calculatedRecipe?.sizes.find(
                        (item) => item.sizeId === sizeCost.sizeId,
                    )?.finishedWeightPerCandle ?? 0,
                wicks:
                    recipeSizes.find(
                        (item) => item.id === sizeCost.sizeId,
                    )?.wicks ?? "",
                parts: [],
                costs,
                costsIncomplete,
                pricing: {
                    method:
                        databaseSize?.pricing_method === "margin"
                            ? "Marginal"
                            : "Påslag",
                    markup: Number(databaseSize?.markup ?? 0),
                    vat: Number(databaseSize?.vat ?? 0),
                    suggestedPriceExVat: Number.NaN,
                    suggestedPriceIncVat: Number.NaN,
                    customPrice:
                        databaseSize?.custom_price == null
                            ? null
                            : Number(databaseSize.custom_price),
                    customPriceIncludesVat:
                        databaseSize?.custom_basis !== "exclVat",
                },
            };
        });
    }, [
        data,
        calculatedCosts,
        calculatedRecipe,
        currentMaterialsById,
        recipeSizes,
    ]);

    const totalMaterialCost =
        calculatedCosts?.knownCostTotal ?? null;

    const costsIncomplete =
        calculatedCosts?.status !== "complete";

    const hasCompleteCosts =
        calculatedCosts !== null &&
        calculatedCosts.status === "complete";

    const totalWeight = calculatedRecipe
        ? calculatedRecipe.sizes.reduce(
            (total, size) => total + size.finishedWeightTotal,
            0,
        )
        : null;

    return {
        calculationInput,
        materialDensities,
        containers,
        calculatedRecipe,
        materialSources,
        currentMaterialSources,
        calculatedCosts,
        priceComparison,
        recipeSizes,
        recipePartSizes,
        costSizes,
        totalMaterialCost,
        costsIncomplete,
        hasCompleteCosts,
        totalWeight,
        totalFragranceWeight,
    };
}
