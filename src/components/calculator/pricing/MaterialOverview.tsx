import { useMemo } from "react";
import { collectMaterials } from "../../../utils/collectMaterials";
import type { SizesRecipe } from "../../../types/recipe.types";
import type {
    CalculatedRecipeIngredients,
} from "../../../utils/calculations/calculateRecipeIngredients";
import type {
    MaterialCostSource,
    RecipeCost,
} from "../../../utils/calculations/calculateCosts";
import type { SizeRow } from "./materialOverview/materialOverview.types";
import {
    formatAmount,
    getDisplayAmount,
    getMaterialCostDisplay,
    getMaterialUsageLabel,
    getSizeCount,
    getSizeSummary,
    getTotalCount,
    getTotalSummary,
    isMaterialUsedInSize,
} from "./materialOverview/materialOverview.utils";
import MaterialOverviewRow from "./materialOverview/MaterialOverviewRow";

interface MaterialOverviewProps {
    recipe: SizesRecipe;
    calculatedRecipe: CalculatedRecipeIngredients | null;
    materials: MaterialCostSource[];
    recipeCosts: RecipeCost | null;
}

function MaterialOverview({
    recipe,
    calculatedRecipe,
    materials,
    recipeCosts,
}: MaterialOverviewProps) {
    const materialGroups = useMemo(
        () => collectMaterials(recipe, materials),
        [recipe, materials],
    );

    const hasMaterials = materialGroups.some(
        (group) => group.materials.length > 0,
    );

    return (
        <div className="flex flex-col gap-3">
            <h3 className="text-[15px] font-semibold text-foreground">
                Materialöversikt
            </h3>

            <p className="text-xs leading-relaxed text-muted">
                Samma material summeras över alla delar och storlekar. Mängd
                per ljus visas för varje storlek, eftersom storlekarna kan ha
                olika recept.
            </p>

            {!hasMaterials ? (
                <div className="rounded-xl border border-dashed border-[#EADBC2] px-4 py-6 text-center text-sm text-muted">
                    Inga material ännu. De visas här när storlekar, delar och
                    ingredienser är angivna.
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {materialGroups.map((group) => {
                        if (group.materials.length === 0) return null;

                        return (
                            <div key={group.key} className="flex flex-col">
                                <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                    {group.title}
                                </h4>

                                {/* Kolumnrubriker för dator */}
                                <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)] items-start gap-x-4 border-b border-[#EADBC2] pb-2 text-xs font-medium text-muted md:grid">
                                    <span>Material</span>
                                    <span className="text-right">
                                        Per ljus
                                    </span>
                                    <span className="text-right">
                                        Totalt
                                    </span>
                                    <span className="text-right">
                                        Kostnad
                                    </span>
                                </div>

                                {group.materials.map((material) => {
                                    const materialCostDisplay =
                                        getMaterialCostDisplay(
                                            recipeCosts,
                                            material.materialId,
                                        );

                                    const materialDensity =
                                        materials.find(
                                            (source) =>
                                                source.material_id ===
                                                material.materialId,
                                        )?.density;

                                    const sizeRows: SizeRow[] = recipe.sizes
                                        .filter((size) =>
                                            isMaterialUsedInSize(
                                                group.key,
                                                material.materialId,
                                                size,
                                                recipe,
                                            ),
                                        )
                                        .map((size) => {
                                            const sizeResult =
                                                calculatedRecipe?.sizes.find(
                                                    (result) =>
                                                        result.sizeId ===
                                                        size.id,
                                                );

                                            const summary = getSizeSummary(
                                                group.key,
                                                sizeResult,
                                                material.materialId,
                                            );

                                            const count =
                                                group.key === "wick" ||
                                                    group.key === "container"
                                                    ? getSizeCount(
                                                        group.key,
                                                        size,
                                                        material.materialId,
                                                    )
                                                    : null;

                                            const amount =
                                                group.key === "wick" ||
                                                    group.key === "container"
                                                    ? {
                                                        value:
                                                            count !== null
                                                                ? `${formatAmount(count)} st`
                                                                : "–",
                                                        extra: null,
                                                    }
                                                    : getDisplayAmount(
                                                        group.key,
                                                        summary?.amountPerCandle,
                                                        summary?.volumePerCandle,
                                                        materialDensity,
                                                    );

                                            return {
                                                size,
                                                usage: getMaterialUsageLabel(
                                                    group.key,
                                                    material.materialId,
                                                    size,
                                                ),
                                                amount,
                                            };
                                        });

                                    const totalSummary = getTotalSummary(
                                        group.key,
                                        calculatedRecipe,
                                        material.materialId,
                                    );

                                    const totalAmount =
                                        totalSummary?.amountTotal ?? null;

                                    const totalVolume =
                                        totalSummary?.volumeTotal ?? null;

                                    const totalDisplay =
                                        group.key === "wick" ||
                                            group.key === "container"
                                            ? {
                                                value: (() => {
                                                    const count =
                                                        getTotalCount(
                                                            group.key,
                                                            recipe.sizes,
                                                            material.materialId,
                                                        );

                                                    return count !== null
                                                        ? `${formatAmount(count)} st`
                                                        : "–";
                                                })(),
                                                extra: null,
                                            }
                                            : getDisplayAmount(
                                                group.key,
                                                totalAmount,
                                                totalVolume,
                                                materialDensity,
                                            );

                                    return (
                                        <MaterialOverviewRow
                                            key={material.materialId}
                                            materialName={material.name}
                                            sizeRows={sizeRows}
                                            totalDisplay={totalDisplay}
                                            materialCostDisplay={materialCostDisplay}
                                        />
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            )}

            {!calculatedRecipe && hasMaterials && (
                <p className="text-xs leading-relaxed text-accent">
                    Mängder visas när tillräckliga uppgifter finns för
                    beräkningen. För att visa ml krävs även registrerad
                    densitet för materialet.
                </p>
            )}
        </div>
    );
}

export default MaterialOverview;