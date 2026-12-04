import { Fragment, useMemo, useState } from "react";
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
    showGrams: boolean,
): DisplayAmount {
    if (groupKey === "wax") {
        return {
            value: `${formatAmount(amount)} g`,
            extra: null,
        };
    }

    if (groupKey === "fragrance" || groupKey === "dye") {
        if (volume !== null && volume !== undefined) {
            return {
                value: `${formatAmount(volume)} ml`,
                extra:
                    showGrams && amount !== null && amount !== undefined
                        ? `${formatAmount(amount)} g`
                        : null,
            };
        }

        if (amount !== null && amount !== undefined) {
            return {
                value: `${formatAmount(amount)} g`,
                extra: "ml ej tillgänglig",
            };
        }

        return {
            value: "–",
            extra: null,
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
    return (
        <div className="flex min-w-0 flex-col items-end text-right tabular-nums">
            <span className="whitespace-nowrap text-[13px] leading-5 text-foreground">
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
                <h3 className="text-base font-semibold text-foreground">
                    Materialöversikt
                </h3>

                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted">
                    <input
                        type="checkbox"
                        checked={showGrams}
                        onChange={(event) =>
                            setShowGrams(event.target.checked)
                        }
                        className="h-[18px] w-[18px] shrink-0 accent-accent"
                    />
                    Visa även gram för doftolja och färg
                </label>
            </div>

            <p className="text-sm leading-relaxed text-muted">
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
                                <h4 className="mb-2 text-sm font-semibold text-accent">
                                    {group.title}
                                </h4>

                                <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)] items-start gap-4 border-b border-[#EADBC2] pb-2 text-xs font-medium text-muted md:grid">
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
                                                        showGrams,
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
                                                showGrams,
                                            );

                                    const valueAlignmentClass =
                                        group.key === "dye" || group.key === "container"
                                            ? sizeRows.length > 1
                                                ? "md:pt-11"
                                                : "md:pt-6"
                                            : sizeRows.length > 1
                                                ? "md:pt-12"
                                                : "md:pt-7";

                                    return (
                                        <div
                                            key={material.materialId}
                                            className="grid grid-cols-1 items-start gap-3 border-b border-[#EADBC2] py-3 last:border-b-0 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)] md:gap-4"
                                        >
                                            <div className="col-span-1 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 md:col-span-2 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)] md:gap-x-4">
                                                <p className="col-span-2 min-w-0 text-sm font-semibold text-foreground">
                                                    {material.name}
                                                </p>

                                                <span className="font-medium text-xs text-muted md:hidden">
                                                    Per ljus
                                                </span>
                                                <span className="md:hidden" />

                                                {sizeRows.length === 1 ? (
                                                    <>
                                                        <p
                                                            title={sizeRows[0].usage}
                                                            className="min-w-0 truncate text-xs leading-5 text-muted"
                                                        >
                                                            Används i{" "}
                                                            {sizeRows[0].usage}
                                                        </p>

                                                        <AmountValue
                                                            amount={
                                                                sizeRows[0].amount
                                                            }
                                                        />
                                                    </>
                                                ) : sizeRows.length > 1 ? (
                                                    <>
                                                        <p className="text-xs leading-5 text-muted">
                                                            Används i
                                                        </p>
                                                        <span />

                                                        {sizeRows.map(
                                                            (row) => (
                                                                <Fragment
                                                                    key={row.size.id}
                                                                >
                                                                    <p
                                                                        title={row.usage}
                                                                        className="min-w-0 truncate whitespace-nowrap text-xs leading-5 text-muted"
                                                                    >
                                                                        {row.usage}
                                                                    </p>

                                                                    <AmountValue
                                                                        amount={
                                                                            row.amount
                                                                        }
                                                                    />
                                                                </Fragment>
                                                            ),
                                                        )}
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="text-xs text-muted">
                                                            –
                                                        </span>
                                                        <span className="text-right text-[13px] text-foreground">
                                                            –
                                                        </span>
                                                    </>
                                                )}
                                            </div>

                                            <div
                                                className={`flex items-start justify-between gap-3 md:justify-end ${valueAlignmentClass}`}
                                            >
                                                <span className="font-medium text-xs text-muted md:hidden">
                                                    Totalt
                                                </span>

                                                <AmountValue
                                                    amount={totalDisplay}
                                                />
                                            </div>

                                            <div
                                                className={`flex items-start justify-between gap-3 md:justify-end ${valueAlignmentClass}`}
                                            >
                                                <span className="font-medium text-xs text-muted md:hidden">
                                                    Kostnad
                                                </span>

                                                <span className="text-right text-[13px] leading-5 text-foreground tabular-nums">
                                                    –
                                                </span>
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