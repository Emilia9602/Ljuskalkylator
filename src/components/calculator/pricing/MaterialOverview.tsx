import { useMemo, useState } from "react";
import { collectMaterials } from "../../../utils/collectMaterials";
import type { SizesRecipe, CandleSize } from "../../../types/recipe.types";
import type {
    CalculatedRecipeIngredients,
    CalculatedRecipeIngredientSummary,
} from "../../../utils/calculations/calculateRecipeIngredients";
import type {
    CalculatedCandleSizeIngredients,
    CalculatedIngredientSummary,
} from "../../../utils/calculations/calculateCandleSizeIngredients";
import type { MaterialGroupKey } from "../../../utils/collectMaterials";

interface MaterialOverviewProps {
    recipe: SizesRecipe;
    calculatedRecipe: CalculatedRecipeIngredients | null;
}

function formatAmount(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "–";
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    });
}

function isMaterialUsedInSize(
    groupKey: MaterialGroupKey,
    materialId: string,
    size: CandleSize,
    recipe: SizesRecipe,
): boolean {
    switch (groupKey) {
        case "wax":
            return size.parts.some((part) =>
                part.wax.some((wax) => wax.materialId === materialId),
            );

        case "dye":
            return size.parts.some((part) =>
                part.dyes.some((dye) => dye.materialId === materialId),
            );

        case "fragrance":
            return (
                recipe.hasFragrance &&
                recipe.fragranceMaterialId === materialId
            );

        case "wick":
            return size.wicks.some(
                (wick) => wick.materialId === materialId,
            );

        case "container":
            return size.containerId === materialId;

        default:
            return false;
    }
}

function getSizeSummary(
    groupKey: MaterialGroupKey,
    sizeResult: CalculatedCandleSizeIngredients | undefined,
    materialId: string,
): CalculatedIngredientSummary | null {
    if (!sizeResult) return null;

    switch (groupKey) {
        case "wax":
            return (
                sizeResult.wax.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "dye":
            return (
                sizeResult.dyes.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "fragrance":
            return sizeResult.fragrance?.materialId === materialId
                ? sizeResult.fragrance
                : null;

        default:
            return null;
    }
}

function getTotalSummary(
    groupKey: MaterialGroupKey,
    calculatedRecipe: CalculatedRecipeIngredients | null,
    materialId: string,
): CalculatedRecipeIngredientSummary | null {
    if (!calculatedRecipe) return null;

    switch (groupKey) {
        case "wax":
            return (
                calculatedRecipe.wax.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "dye":
            return (
                calculatedRecipe.dyes.find(
                    (item) => item.materialId === materialId,
                ) ?? null
            );

        case "fragrance":
            return calculatedRecipe.fragrance?.materialId === materialId
                ? calculatedRecipe.fragrance
                : null;

        default:
            return null;
    }
}

function formatMaterialAmount(
    groupKey: MaterialGroupKey,
    amount: number | null | undefined,
    volume: number | null | undefined,
    showGrams: boolean,
): string {
    if (groupKey === "wax") {
        return `${formatAmount(amount)} g`;
    }

    if (groupKey === "fragrance" || groupKey === "dye") {
        const volumeText =
            volume === null || volume === undefined
                ? "ml ej tillgängligt"
                : `${formatAmount(volume)} ml`;

        if (!showGrams) {
            return volumeText;
        }

        const gramsText =
            amount === null || amount === undefined
                ? "g ej tillgängligt"
                : `${formatAmount(amount)} g`;

        return `${volumeText} (${gramsText})`;
    }

    return "–";
}

function MaterialOverview({
    recipe,
    calculatedRecipe,
}: MaterialOverviewProps) {
    const [showGrams, setShowGrams] = useState(false);

    const materialGroups = useMemo(
        () => collectMaterials(recipe),
        [recipe],
    );

    const hasMaterials = materialGroups.some(
        (group) => group.materials.length > 0,
    );

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-semibold text-[#342D26]">
                    Materialöversikt
                </h3>

                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#6B625A]">
                    <input
                        type="checkbox"
                        checked={showGrams}
                        onChange={(event) =>
                            setShowGrams(event.target.checked)
                        }
                        className="h-[18px] w-[18px] shrink-0 accent-[#8C6843]"
                    />
                    Visa även gram för doftolja och färg
                </label>
            </div>

            <p className="text-sm leading-relaxed text-[#6B625A]">
                Samma material summeras över alla delar och storlekar. Mängd
                per ljus visas för varje storlek, eftersom storlekarna kan ha
                olika recept.
            </p>

            {!hasMaterials ? (
                <div className="rounded-xl border border-dashed border-[#EADBC2] px-4 py-6 text-center text-sm text-[#6B625A]">
                    Inga material ännu. De visas här när storlekar, delar och
                    ingredienser är angivna.
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {materialGroups.map((group) => {
                        if (group.materials.length === 0) return null;

                        return (
                            <div key={group.key} className="flex flex-col">
                                <h4 className="mb-2 text-sm font-semibold text-[#8C6843]">
                                    {group.title}
                                </h4>

                                <div className="hidden grid-cols-[1.5fr_1.5fr_0.9fr_0.8fr] gap-3 border-b border-[#EADBC2] pb-2 text-xs font-medium text-[#6B625A] md:grid">
                                    <span>Material</span>
                                    <span>Per ljus</span>
                                    <span className="text-right">Totalt</span>
                                    <span className="text-right">Kostnad</span>
                                </div>

                                {group.materials.map((material) => {
                                    const sizeRows = recipe.sizes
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

                                            return {
                                                size,
                                                summary,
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

                                    return (
                                        <div
                                            key={material.materialId}
                                            className="grid grid-cols-1 gap-2 border-b border-[#EADBC2] py-3 last:border-b-0 md:grid-cols-[1.5fr_1.5fr_0.9fr_0.8fr] md:items-center md:gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-[#342D26]">
                                                    {material.name}
                                                </p>

                                                <p className="mt-0.5 text-xs leading-relaxed text-[#6B625A]">
                                                    Används i{" "}
                                                    {material.usedIn.join(", ")}
                                                </p>
                                            </div>

                                            <div className="flex flex-col gap-1 text-[13px] text-[#6B625A]">
                                                <span className="font-medium md:hidden">
                                                    Per ljus
                                                </span>

                                                {sizeRows.length > 0 ? (
                                                    sizeRows.map(
                                                        ({ size, summary }) => (
                                                            <span key={size.id}>
                                                                {size.name}:{" "}
                                                                {formatMaterialAmount(
                                                                    group.key,
                                                                    summary?.amountPerCandle,
                                                                    summary?.volumePerCandle,
                                                                    showGrams,
                                                                )}
                                                            </span>
                                                        ),
                                                    )
                                                ) : (
                                                    <span>–</span>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between text-[13px] text-[#6B625A] md:justify-end">
                                                <span className="font-medium md:hidden">
                                                    Totalt
                                                </span>

                                                <span>
                                                    {formatMaterialAmount(
                                                        group.key,
                                                        totalAmount,
                                                        totalVolume,
                                                        showGrams,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between text-[13px] text-[#6B625A] md:justify-end">
                                                <span className="font-medium md:hidden">
                                                    Kostnad
                                                </span>

                                                <span>–</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            )}

            {!calculatedRecipe && hasMaterials && (
                <p className="text-xs leading-relaxed text-[#8C6843]">
                    Mängder visas när tillräckliga uppgifter finns för
                    beräkningen. För att visa ml krävs även registrerad
                    densitet för materialet.
                </p>
            )}
        </div>
    );
}

export default MaterialOverview;