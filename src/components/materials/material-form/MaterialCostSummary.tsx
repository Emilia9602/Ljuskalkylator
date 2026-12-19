interface MaterialCostSummaryProps {
    unitLabel: string
    unitCost: number | null
    formatCurrency: (value: number) => string
}

function MaterialCostSummary({
    unitLabel,
    unitCost,
    formatCurrency,
}: MaterialCostSummaryProps) {
    return (
        <div className="rounded-[14px] border border-border bg-icon-default-bg px-4 py-3.5">
            <p className="text-sm font-semibold text-foreground">
                Kostnad per {unitLabel} inkl. moms
            </p>

            <p className="mb-2 text-xs text-muted">
                Räknas ut automatiskt
            </p>

            <p className="text-xl font-semibold tabular-nums text-foreground">
                {unitCost !== null
                    ? formatCurrency(unitCost)
                    : "Pris saknas – kostnader blir ofullständiga"}
            </p>
        </div>
    )
}

export default MaterialCostSummary