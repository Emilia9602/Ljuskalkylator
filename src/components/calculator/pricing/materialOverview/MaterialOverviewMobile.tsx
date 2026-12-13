import type { DisplayAmount, SizeRow } from "./materialOverview.types";
import AmountValue from "./AmountValue";

interface MaterialOverviewMobileProps {
    materialName: string;
    sizeRows: SizeRow[];
    totalDisplay: DisplayAmount;
    materialCostDisplay: string;
}

function MaterialOverviewMobile({
    materialName,
    sizeRows,
    totalDisplay,
    materialCostDisplay,
}: MaterialOverviewMobileProps) {
    return (
        <div className="flex flex-col gap-1 md:hidden">
            <p className="text-sm font-semibold leading-5 text-foreground">
                {materialName}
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

                            <AmountValue amount={row.amount} />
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

                <AmountValue amount={totalDisplay} />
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
    );
}

export default MaterialOverviewMobile;