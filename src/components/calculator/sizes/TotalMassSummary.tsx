import type { CandleSize } from "../../../types/recipe.types"
import SizeField from "./SizeField"

interface CalculatedSizeWeight {
    sizeId: string
    finishedWeightPerCandle: number
    finishedWeightTotal: number
}

interface TotalMassSummaryProps {
    totalMass: string
    sizes: CandleSize[]
    totalCalculatedWeight: number | null
    validTotalMass: number | null
    manualWeightDifference: number | null
    calculatedSizeWeights: CalculatedSizeWeight[] | null
    totalMassError?: string
    onTotalMassChange: (value: string) => void
}

function formatAmount(value: number | null | undefined) {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "–"
    }

    const rounded = Math.round((value + Number.EPSILON) * 100) / 100

    return rounded.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    })
}

function TotalMassSummary({
    totalMass,
    sizes,
    totalCalculatedWeight,
    validTotalMass,
    manualWeightDifference,
    calculatedSizeWeights,
    totalMassError,
    onTotalMassChange,
}: TotalMassSummaryProps) {
    return (
        <div className="flex flex-col gap-4">
            <div className="max-w-[320px]">
                <SizeField
                    label="Total mängd ljusmassa *"
                    id="total-mass"
                    value={totalMass}
                    onChange={onTotalMassChange}
                    unit="g"
                    type="number"
                    error={totalMassError}
                />
            </div>

            <p className="text-xs leading-relaxed text-muted">
                Fördelas efter antal ljus, behållarvolym och fyllnadsgrad.
                Ändrar du vikten per ljus för en storlek blir den manuell
                och behåller sin vikt, medan övriga storlekar räknas om.
            </p>

            <div className="overflow-hidden rounded-xl border border-border">
                <div className="grid grid-cols-4 gap-2 bg-row-hover px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-accent sm:text-[11px]">
                    <span>Storlek</span>
                    <span>Per ljus</span>
                    <span>Andel</span>
                    <span>Totalt</span>
                </div>

                {sizes.map((size) => {
                    const calculated = calculatedSizeWeights?.find(
                        (item) => item.sizeId === size.id,
                    )

                    const share =
                        calculated && totalCalculatedWeight !== null &&
                            totalCalculatedWeight > 0
                            ? (calculated.finishedWeightTotal / totalCalculatedWeight) * 100
                            : null

                    return (
                        <div
                            key={size.id}
                            className="grid grid-cols-4 gap-2 border-t border-icon-default-bg px-3 py-3 text-xs text-foreground sm:text-[13px]"
                        >
                            <span className="min-w-0">
                                <span className="block font-medium">
                                    {size.name}
                                </span>
                                <span className="text-[11px] text-muted">
                                    · {size.quantity || "–"} st
                                </span>
                            </span>

                            <span>
                                {formatAmount(calculated?.finishedWeightPerCandle)} g
                            </span>

                            <span>
                                {formatAmount(share)} %
                            </span>

                            <span>
                                {formatAmount(calculated?.finishedWeightTotal)} g
                            </span>
                        </div>
                    )
                })}

                <div className="grid grid-cols-4 gap-2 border-t border-border bg-background px-3 py-3 text-xs font-semibold text-foreground">
                    <span>Summa</span>
                    <span>–</span>
                    <span>
                        {totalCalculatedWeight !== null
                            ? formatAmount(
                                (totalCalculatedWeight / totalCalculatedWeight) * 100,
                            )
                            : "–"} %
                    </span>
                    <span>{formatAmount(totalCalculatedWeight)} g</span>
                </div>
            </div>

            <p className="text-xs text-muted">
                Summa {formatAmount(totalCalculatedWeight)} g av{" "}
                {formatAmount(validTotalMass)} g
            </p>

            {manualWeightDifference !== null && (
                <>
                    {manualWeightDifference < -0.000001 && (
                        <span
                            role="alert"
                            className="inline-flex items-center rounded-full border border-danger bg-danger-bg px-3 py-1 text-xs font-semibold text-danger"
                        >
                            Överskrider med {formatAmount(Math.abs(manualWeightDifference))} g
                        </span>
                    )}

                    {manualWeightDifference > 0.000001 && (
                        <span
                            role="status"
                            className="inline-flex items-center rounded-full border border-status-draft-border bg-status-draft-bg px-3 py-1 text-xs font-semibold text-status-draft"
                        >
                            Återstår {formatAmount(manualWeightDifference)} g
                        </span>
                    )}
                </>
            )}
        </div>
    )
}

export default TotalMassSummary