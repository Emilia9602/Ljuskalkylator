import { useMemo } from "react";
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
import type {
    MaterialCostSource,
    RecipeCost,
} from "../../../utils/calculations/calculateCosts";

interface MaterialOverviewProps {
    recipe: SizesRecipe;
    calculatedRecipe: CalculatedRecipeIngredients | null;
    materials: MaterialCostSource[];
    recipeCosts: RecipeCost | null;
}

interface DisplayAmount {
    value: string;
    extra: string | null;
}

interface SizeRow {
    size: CandleSize;
    usage: string;
    amount: DisplayAmount;
}

function formatAmount(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "–";
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    });
}

function formatCurrency(value: number): string {
    return `${new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)}\u00A0kr`;
}

function getMaterialCostDisplay(
    recipeCosts: RecipeCost | null,
    materialId: string,
): string {
    if (!recipeCosts) return "–";

    const materialCosts = recipeCosts.sizes.flatMap((size) =>
        size.materials.filter(
            (material) => material.materialId === materialId,
        ),
    );

    if (materialCosts.length === 0) return "–";

    const knownCost = materialCosts.reduce(
        (total, material) => total + (material.costTotal ?? 0),
        0,
    );

    const isComplete = materialCosts.every(
        (material) => material.status === "complete",
    );

    if (isComplete) {
        return formatCurrency(knownCost);
    }

    return knownCost > 0
        ? `Minst ${formatCurrency(knownCost)}`
        : "Ofullständig";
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

function getMaterialUsageLabel(
    groupKey: MaterialGroupKey,
    materialId: string,
    size: CandleSize,
): string {
    if (groupKey === "wax" || groupKey === "dye") {
        const partNames = size.parts
            .filter((part) =>
                groupKey === "wax"
                    ? part.wax.some((wax) => wax.materialId === materialId)
                    : part.dyes.some((dye) => dye.materialId === materialId),
            )
            .map((part) => part.name);

        return `${size.name} · ${partNames.join(", ")}`;
    }

    return size.name;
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

function getDisplayAmount(
    groupKey: MaterialGroupKey,
    amount: number | null | undefined,
    volume: number | null | undefined,
): DisplayAmount {
    if (groupKey === "wax") {
        return {
            value: `${formatAmount(amount)} g`,
            extra: null,
        };
    }

    if (groupKey === "fragrance" || groupKey === "dye") {
        if (amount === null || amount === undefined) {
            return {
                value: "–",
                extra: null,
            };
        }

        return {
            value:
                volume !== null && volume !== undefined
                    ? `${formatAmount(volume)} ml`
                    : "ml ej tillgänglig",
            extra: `${formatAmount(amount)} g`,
        };
    }

    return {
        value: "–",
        extra: null,
    };
}

function getSizeCount(
    groupKey: MaterialGroupKey,
    size: CandleSize,
    materialId: string,
): number | null {
    if (groupKey === "container") {
        return size.containerId === materialId ? 1 : null;
    }

    if (groupKey === "wick") {
        const matchingWicks = size.wicks.filter(
            (wick) => wick.materialId === materialId,
        );

        if (matchingWicks.length === 0) return null;

        let total = 0;

        for (const wick of matchingWicks) {
            if (wick.quantity.trim() === "") return null;

            const quantity = Number(wick.quantity);

            if (!Number.isFinite(quantity)) return null;

            total += quantity;
        }

        return total;
    }

    return null;
}

function getTotalCount(
    groupKey: MaterialGroupKey,
    sizes: CandleSize[],
    materialId: string,
): number | null {
    let total = 0;
    let hasValue = false;

    for (const size of sizes) {
        const countPerCandle = getSizeCount(
            groupKey,
            size,
            materialId,
        );

        if (countPerCandle === null) continue;

        if (size.quantity.trim() === "") return null;

        const candleQuantity = Number(size.quantity);

        if (!Number.isFinite(candleQuantity)) return null;

        total += countPerCandle * candleQuantity;
        hasValue = true;
    }

    return hasValue ? total : null;
}

function AmountValue({ amount }: { amount: DisplayAmount }) {
    const isUnavailable = amount.value === "ml ej tillgänglig";

    return (
        <div className="flex min-w-0 flex-col items-end text-right tabular-nums">
            <span
                className={`whitespace-nowrap text-[13px] leading-5 ${isUnavailable ? "text-muted" : "text-foreground"
                    }`}
            >
                {amount.value}
            </span>

            {amount.extra && (
                <span className="whitespace-nowrap text-xs leading-4 text-muted">
                    {amount.extra}
                </span>
            )}
        </div>
    );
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
                                            );

                                    return (
                                        <div
                                            key={material.materialId}
                                            className="border-t border-[#EADBC2] py-2.5 first:border-t-0 md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)] md:items-start md:gap-x-4 md:gap-y-2 md:border-t-0 md:py-3"
                                        >
                                            {/* Mobilvy */}
                                            <div className="flex flex-col gap-1 md:hidden">
                                                <p className="text-sm font-semibold leading-5 text-foreground">
                                                    {material.name}
                                                </p>

                                                <p className="text-xs leading-5 text-muted">
                                                    Används i
                                                </p>

                                                {sizeRows.length > 0 ? (
                                                    <div className="flex flex-col gap-2">
                                                        {sizeRows.map((row) => (
                                                            <div
                                                                key={row.size.id}
                                                                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3"
                                                            >
                                                                <p
                                                                    title={row.usage}
                                                                    className="line-clamp-2 min-w-0 break-words text-[13px] leading-5 text-muted"
                                                                >
                                                                    {row.usage}
                                                                </p>

                                                                <AmountValue
                                                                    amount={row.amount}
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-[13px] leading-5 text-muted">
                                                        –
                                                    </p>
                                                )}

                                                <div className="mt-1 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3">
                                                    <span className="text-[13px] font-semibold leading-5 text-foreground">
                                                        Totalt
                                                    </span>

                                                    <AmountValue
                                                        amount={totalDisplay}
                                                    />
                                                </div>

                                                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3">
                                                    <span className="text-[13px] font-semibold leading-5 text-foreground">
                                                        Kostnad
                                                    </span>

                                                    <span className="text-right text-[13px] font-semibold leading-5 text-foreground tabular-nums">
                                                        {materialCostDisplay}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Datorvy: materialnamn */}
                                            <div className="hidden min-w-0 md:block">
                                                <p
                                                    className="text-sm font-semibold leading-5 text-foreground"
                                                    style={{
                                                        gridColumn: 1,
                                                        gridRow: 1,
                                                    }}
                                                >
                                                    {material.name}
                                                </p>
                                            </div>

                                            {/* Datorvy: gemensamt grid per material */}
                                            <div className="hidden md:contents">
                                                <span
                                                    className="text-xs leading-5 text-muted"
                                                    style={{
                                                        gridColumn: 1,
                                                        gridRow: 2,
                                                    }}
                                                >
                                                    Används i
                                                </span>

                                                {sizeRows.length > 0 ? (
                                                    sizeRows.map((row, index) => {
                                                        const gridRow = index + 3;

                                                        return (
                                                            <div
                                                                key={row.size.id}
                                                                className="contents"
                                                            >
                                                                <p
                                                                    title={row.usage}
                                                                    className="line-clamp-2 min-w-0 break-words text-[13px] leading-5 text-muted"
                                                                    style={{
                                                                        gridColumn: 1,
                                                                        gridRow,
                                                                    }}
                                                                >
                                                                    {row.usage}
                                                                </p>

                                                                <div
                                                                    className="min-w-0"
                                                                    style={{
                                                                        gridColumn: 2,
                                                                        gridRow,
                                                                    }}
                                                                >
                                                                    <AmountValue
                                                                        amount={row.amount}
                                                                    />
                                                                </div>

                                                                {index === 0 && (
                                                                    <>
                                                                        <div
                                                                            className="min-w-0"
                                                                            style={{
                                                                                gridColumn: 3,
                                                                                gridRow,
                                                                            }}
                                                                        >
                                                                            <AmountValue
                                                                                amount={totalDisplay}
                                                                            />
                                                                        </div>

                                                                        <span
                                                                            className="text-right text-[13px] font-semibold leading-5 text-foreground tabular-nums"
                                                                            style={{
                                                                                gridColumn: 4,
                                                                                gridRow,
                                                                            }}
                                                                        >
                                                                            {materialCostDisplay}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <>
                                                        <span
                                                            className="text-[13px] leading-5 text-muted"
                                                            style={{
                                                                gridColumn: 1,
                                                                gridRow: 3,
                                                            }}
                                                        >
                                                            –
                                                        </span>

                                                        <span
                                                            className="text-right text-[13px] leading-5 text-foreground"
                                                            style={{
                                                                gridColumn: 2,
                                                                gridRow: 3,
                                                            }}
                                                        >
                                                            –
                                                        </span>

                                                        <div
                                                            style={{
                                                                gridColumn: 3,
                                                                gridRow: 3,
                                                            }}
                                                        >
                                                            <AmountValue
                                                                amount={totalDisplay}
                                                            />
                                                        </div>

                                                        <span
                                                            className="text-right text-[13px] font-semibold leading-5 text-foreground"
                                                            style={{
                                                                gridColumn: 4,
                                                                gridRow: 3,
                                                            }}
                                                        >
                                                            {materialCostDisplay}
                                                        </span>
                                                    </>
                                                )}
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