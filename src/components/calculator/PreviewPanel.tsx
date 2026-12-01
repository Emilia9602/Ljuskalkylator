import { Info, CircleAlert } from "lucide-react";
import type { PreviewData } from "../../types/preview";
import Button from "../ui/Button";

interface PreviewPanelProps {
    preview: PreviewData;
}

function PreviewPanel({ preview }: PreviewPanelProps) {
    return (
        <section
            id="forhandsvisning"
            className="flex flex-col gap-4 rounded-[18px] border border-[#E6D3B4] bg-[#FAF7F2] p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] lg:gap-[18px] lg:rounded-[20px] lg:p-[22px]"
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#342D26]">
                    Förhandsvisning
                </h2>

                <span className="hidden text-xs text-[#6B625A] lg:block">
                    Uppdateras direkt
                </span>

                <a
                    href="#toppen"
                    className="flex min-h-[44px] items-center font-semibold text-[#8C6843] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843] lg:hidden"
                >
                    Till toppen
                </a>
            </div>

            {/* Antal ljus och total vikt */}
            <div className="grid grid-cols-2 gap-[10px]">
                <div className="rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]">
                        Antal ljus
                    </p>
                    <p className="mt-1 text-[22px] font-bold tabular-nums text-[#342D26]">
                        {preview.candleCount}
                    </p>
                </div>

                <div className="rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]">
                        Total vikt
                    </p>
                    <p className="mt-1 text-[22px] font-bold tabular-nums text-[#342D26]">
                        {preview.totalWeight}
                    </p>
                </div>
            </div>

            {/* Total materialkostnad */}
            <div className="flex items-baseline justify-between gap-3 rounded-xl border border-[#EADBC2] bg-[#F6EFE3] px-3.5 py-3">
                <span className="text-sm font-semibold text-[#342D26]">
                    Total materialkostnad
                </span>
                <span
                    className={`text-right text-sm font-bold tabular-nums ${preview.totalCostIncomplete
                            ? "text-[#9B6257]"
                            : "text-[#342D26]"
                        }`}
                >
                    {preview.totalCost}
                    {preview.totalCostIncomplete && " – ofullständig"}
                </span>
            </div>

            {/* Per ljusstorlek */}
            <div className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]">
                    Per ljusstorlek
                </h3>

                {preview.sizes.map((size, index) => (
                    <div
                        key={`${size.name}-${index}`}
                        className="flex flex-col gap-2 rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3.5"
                    >
                        <div>
                            <p className="font-semibold text-[#342D26]">
                                {size.name}
                            </p>
                            <p className="text-xs text-[#6B625A]">
                                {size.meta}
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 text-sm">
                            <div className="flex items-baseline justify-between gap-3">
                                <span className="text-[#6B625A]">
                                    Kostnad per ljus
                                </span>
                                <span
                                    className={`text-right font-medium tabular-nums ${size.incomplete
                                            ? "text-[#9B6257]"
                                            : "text-[#342D26]"
                                        }`}
                                >
                                    {size.incomplete && "Minst "}
                                    {size.costPer}
                                </span>
                            </div>

                            <div className="flex items-baseline justify-between gap-3">
                                <span className="text-[#6B625A]">
                                    Prisförslag
                                </span>
                                <span className="text-right font-medium tabular-nums text-[#342D26]">
                                    {size.suggestion}
                                </span>
                            </div>

                            {size.custom && (
                                <div className="flex items-baseline justify-between gap-3">
                                    <span className="text-[#6B625A]">
                                        Eget pris
                                    </span>
                                    <span className="text-right font-semibold tabular-nums text-[#342D26]">
                                        {size.custom}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-baseline justify-between gap-3">
                                <span className="text-[#6B625A]">
                                    Belopp kvar per ljus
                                </span>
                                <span className="text-right font-semibold tabular-nums text-[#342D26]">
                                    {size.incomplete && "Högst "}
                                    {size.leftPer}
                                </span>
                            </div>
                        </div>

                        {size.incomplete && (
                            <p className="text-xs text-[#9B6257]">
                                Baserat på ofullständig materialkostnad.
                            </p>
                        )}
                    </div>
                ))}
            </div>

            {/* Status */}
            <div
                role="status"
                className="flex flex-col gap-2 rounded-xl border border-[#EADBC2] bg-[#F6EFE3] p-3"
            >
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]">
                    Status
                </h3>

                <div className="flex flex-col gap-1.5">
                    {preview.status.map((item) => (
                        <div
                            key={item.label}
                            className="flex items-baseline justify-between gap-3 text-sm"
                        >
                            <span className="text-[#6B625A]">
                                {item.label}
                            </span>
                            <span
                                className="text-right font-medium"
                                style={{ color: item.color }}
                            >
                                {item.text}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Saknad information */}
            {preview.missing.length > 0 && (
                <div className="flex gap-2 rounded-xl border border-[#E3C3BB] bg-[#F8ECE8] p-3 text-[13px] text-[#7A4A41]">
                    <CircleAlert
                        size={16}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <div>
                        <h3 className="font-semibold">
                            Det här saknas för kompletta mängder och kostnader
                        </h3>

                        <ul className="mt-1 list-disc space-y-0.5 pl-[18px]">
                            {preview.missing.map((item, index) => (
                                <li key={`${item}-${index}`}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Att notera */}
            {preview.notes.length > 0 && (
                <div className="flex gap-2 rounded-xl border border-[#E6D3B4] bg-[#F1E8DA] p-3 text-[13px] text-[#5C4630]">
                    <Info
                        size={16}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <div>
                        <h3 className="font-semibold">Att notera</h3>

                        <ul className="mt-1 list-disc space-y-0.5 pl-[18px]">
                            {preview.notes.map((item, index) => (
                                <li key={`${item}-${index}`}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Referens till sektion 6 */}
            <p className="text-xs text-[#6B625A]">
                Hela materialöversikten och prissättningen finns i sektion 6.
            </p>

            {/* Spara */}
            <div className="flex flex-col gap-3 pt-1">
                <Button variant="secondary" className="min-h-12 w-full">
                    Spara utkast
                </Button>

                <Button variant="primary" className="min-h-12 w-full">
                    Spara som Ej testat
                </Button>

                <p className="-mt-1.5 text-center text-xs text-[#6B625A]">
                    Utkastet sparas automatiskt en kort stund efter varje
                    ändring.
                </p>
            </div>
        </section>
    );
}

export default PreviewPanel;