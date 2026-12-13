interface PartsSummaryProps {
    totalParts: number;
    allPartsHaveAmount: boolean;
}

function PartsSummary({
    totalParts,
    allPartsHaveAmount,
}: PartsSummaryProps) {
    return (
        <div className="rounded-xl border border-border bg-row-hover p-3">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-semibold text-foreground">
                    Totalt antal delar i receptet
                </span>
                <span className="font-semibold text-accent">
                    {totalParts}
                </span>
            </div>

            <p className="mt-1 text-xs text-muted">
                {allPartsHaveAmount
                    ? "Alla delar har en angiven mängd."
                    : "Mängder och beräknade värden visas när de fylls i."}
            </p>
        </div>
    );
}

export default PartsSummary;