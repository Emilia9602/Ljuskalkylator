import type { CandleSize } from "../../../types/recipe.types";
import type { CalculatedCandleSizeIngredients } from "../../../utils/calculations/calculateCandleSizeIngredients";
import type { SizeCost } from "../../../utils/calculations/calculateCosts";

interface SizeIngredientSummaryProps {
    size: CandleSize;
    calculatedSize: CalculatedCandleSizeIngredients | null;
    sizeCost: SizeCost | null;
    hasFragrance: boolean;
}

function formatAmount(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "–";
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    });
}

function formatCost(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        style: "currency",
        currency: "SEK",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

function SizeIngredientSummary({
    size,
    calculatedSize,
    sizeCost,
    hasFragrance,
}: SizeIngredientSummaryProps) {
    if (size.parts.length < 2) return null;

    const parts = calculatedSize?.parts ?? [];
    const hasCalculatedWeight = parts.length === size.parts.length;

    const totalWax = parts.reduce(
        (total, part) => total + part.waxWeight,
        0,
    );

    const totalFragrance = parts.reduce(
        (total, part) => total + part.fragranceWeight,
        0,
    );

    const totalDye = parts.reduce(
        (total, part) => total + part.dyeWeight,
        0,
    );

    const totalFinishedWeight = parts.reduce(
        (total, part) => total + part.finishedWeight,
        0,
    );

    const numericTargetWeight = Number(size.weightPerCandle);

    const hasTargetWeight =
        size.weightPerCandle.trim() !== "" &&
        Number.isFinite(numericTargetWeight) &&
        numericTargetWeight > 0;

    const roundedFinishedWeight = Number(totalFinishedWeight.toFixed(2));
    const roundedTargetWeight = Number(numericTargetWeight.toFixed(2));

    const weightDifference = Math.abs(
        roundedFinishedWeight - roundedTargetWeight,
    );

    const weightMatches =
        hasCalculatedWeight &&
        hasTargetWeight &&
        roundedFinishedWeight === roundedTargetWeight;

    const hasDyes = size.parts.some(
        (part) => part.dyes?.length > 0,
    );

    const partCosts = sizeCost?.parts ?? [];

    const allCostsComplete =
        partCosts.length === size.parts.length &&
        partCosts.every(
            (partCost) =>
                partCost.status === "complete" &&
                partCost.costPerCandle !== null,
        );

    const knownCostMaterials = partCosts
        .flatMap((partCost) => partCost.materials)
        .filter((material) => material.costPerCandle !== null);

    const hasKnownCosts = knownCostMaterials.length > 0;

    const knownCostPerCandle = knownCostMaterials.reduce(
        (total, material) => total + (material.costPerCandle ?? 0),
        0,
    );

    const costPerCandleText =
        allCostsComplete
            ? formatCost(knownCostPerCandle)
            : hasKnownCosts
                ? `Minst ${formatCost(knownCostPerCandle)}`
                : "–";

    // Summera ingrediensernas faktiska kostnad för hela storleken.
    // Vekar och behållare ingår inte här eftersom de visas i sektion 6.
    const knownCostTotalMaterials = partCosts
        .flatMap((partCost) => partCost.materials)
        .filter((material) => material.costTotal !== null);

    const hasKnownTotalCosts = knownCostTotalMaterials.length > 0;

    const knownCostTotal = knownCostTotalMaterials.reduce(
        (total, material) => total + (material.costTotal ?? 0),
        0,
    );

    const quantity = sizeCost?.quantity ?? Number(size.quantity);

    const hasValidQuantity =
        Number.isFinite(quantity) && quantity > 0;

    const costTotalText =
        hasKnownTotalCosts && hasValidQuantity
            ? `${allCostsComplete ? "" : "Minst "}${formatCost(
                knownCostTotal,
            )}`
            : "–";

    const rowClassName =
        "flex items-baseline justify-between gap-3 text-sm";

    const labelClassName = "text-[#6B625A]";

    const valueClassName =
        "shrink-0 whitespace-nowrap text-right tabular-nums text-[#342D26]";

    return (
        <div className="flex flex-col gap-1.5 rounded-xl border border-[#EADBC2] bg-[#F6EFE3] px-3.5 py-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]">
                SUMMA FÖR {size.name.toUpperCase()} · PER LJUS
            </h3>

            <div className={rowClassName}>
                <span className={labelClassName}>Vax</span>
                <span className={valueClassName}>
                    {formatAmount(hasCalculatedWeight ? totalWax : null)} g
                </span>
            </div>

            {hasFragrance && (
                <div className={rowClassName}>
                    <span className={labelClassName}>Doftolja</span>
                    <span className={valueClassName}>
                        {formatAmount(
                            hasCalculatedWeight ? totalFragrance : null,
                        )}{" "}
                        g
                    </span>
                </div>
            )}

            {hasDyes && (
                <div className={rowClassName}>
                    <span className={labelClassName}>Färgämnen</span>
                    <span className={valueClassName}>
                        {formatAmount(hasCalculatedWeight ? totalDye : null)} g
                    </span>
                </div>
            )}

            <div className="flex flex-col gap-1.5 border-t border-[#E6D3B4] pt-1.5">
                <div className={rowClassName}>
                    <span className={labelClassName}>Färdig vikt</span>

                    <span className={valueClassName}>
                        {formatAmount(
                            hasCalculatedWeight ? totalFinishedWeight : null,
                        )}{" "}
                        g

                        {hasCalculatedWeight && hasTargetWeight && (
                            <span
                                className={`ml-2 ${weightMatches
                                    ? "text-[#3F5434]"
                                    : "text-[#9B6257]"
                                    }`}
                            >
                                {weightMatches
                                    ? "✓ stämmer"
                                    : `avviker med ${formatAmount(
                                        weightDifference,
                                    )} g`}
                            </span>
                        )}
                    </span>
                </div>

                <div className={rowClassName}>
                    <span className={labelClassName}>
                        Materialkostnad per ljus
                    </span>

                    <span className={`${valueClassName} font-bold`}>
                        {costPerCandleText}
                    </span>
                </div>

                <div className={rowClassName}>
                    <span className={labelClassName}>
                        Materialkostnad för hela storleken
                    </span>

                    <span className={`${valueClassName} font-semibold`}>
                        {costTotalText}
                    </span>
                </div>
            </div>

            <p className="text-xs text-[#6B625A]">
                Veke och behållare räknas i sektion 6.
            </p>
        </div>
    );
}

export default SizeIngredientSummary;
