import type { DisplayAmount, SizeRow } from "./materialOverview.types";
import AmountValue from "./AmountValue";

interface MaterialOverviewDesktopProps {
    materialName: string;
    sizeRows: SizeRow[];
    totalDisplay: DisplayAmount;
    materialCostDisplay: string;
}

function MaterialOverviewDesktop({
    materialName,
    sizeRows,
    totalDisplay,
    materialCostDisplay,
}: MaterialOverviewDesktopProps) {
    return (
        <>
            {/* Datorvy: materialnamn */}
            <div className="hidden min-w-0 md:block">
                <p
                    className="text-sm font-semibold leading-5 text-foreground"
                    style={{
                        gridColumn: 1,
                        gridRow: 1,
                    }}
                >
                    {materialName}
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
                                    <AmountValue amount={row.amount} />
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
                                            <AmountValue amount={totalDisplay} />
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
                            <AmountValue amount={totalDisplay} />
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
        </>
    );
}

export default MaterialOverviewDesktop;