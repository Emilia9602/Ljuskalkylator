import { ChevronDown } from "lucide-react";
import type { CandlePart, FragranceMode } from "../../../types/recipe.types";
import WaxRows from "./WaxRows";
import DyeRows from "./DyeRows";

interface PartIngredientPanelProps {
    part: CandlePart;
    hasFragrance: boolean;
    isOpen: boolean;
    onToggle: (isOpen: boolean) => void;
    onPartChange: (changes: Partial<CandlePart>) => void;
}

function PartIngredientPanel({
    part,
    hasFragrance,
    isOpen,
    onToggle,
    onPartChange,
}: PartIngredientPanelProps) {
    const updateFragrance = (changes: {
        fragranceValue?: string;
        fragranceMode?: FragranceMode;
    }) => {
        onPartChange(changes);
    };

    return (
        <div
            id={`ing-${part.id}`}
            className="scroll-mt-12 overflow-hidden rounded-2xl border border-[#E6D3B4] bg-[#FAF6EE]"
        >
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggle(!isOpen)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#FAF7F2]"
            >
                <span className="shrink-0 rounded-lg bg-[#EFE4D2] px-2.5 py-1 text-xs font-semibold text-[#8C6843]">
                    {part.type === "layer" ? "Lager" : "Dekoration"}
                </span>

                <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#342D26]">
                        {part.name || "Namnlös del"}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#6B625A]">
                        Vax: {part.wax.length} · Färgämnen: {part.dyes.length}
                    </span>
                </span>

                <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#8C6843] transition-transform ${isOpen ? "rotate-180" : ""
                        }`}
                />
            </button>

            {isOpen && (
                <div className="space-y-6 border-t border-[#E6D3B4] p-4 sm:p-5">
                    <WaxRows
                        wax={part.wax}
                        onChange={(wax) => onPartChange({ wax })}
                    />

                    <DyeRows
                        dyes={part.dyes}
                        onChange={(dyes) => onPartChange({ dyes })}
                    />

                    {hasFragrance && (
                        <section className="space-y-3">
                            <div>
                                <h4 className="text-sm font-semibold text-[#342D26]">
                                    Doft i denna del
                                </h4>
                                <p className="mt-1 text-xs text-[#6B625A]">
                                    Ange hur doften ska fördelas i delen.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
                                <div>
                                    <label
                                        htmlFor={`fragrance-value-${part.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                    >
                                        Doftmängd
                                    </label>
                                    <input
                                        id={`fragrance-value-${part.id}`}
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        disabled={part.fragranceMode === "auto"}
                                        value={part.fragranceValue}
                                        onChange={(event) =>
                                            updateFragrance({
                                                fragranceValue: event.target.value,
                                            })
                                        }
                                        placeholder={
                                            part.fragranceMode === "auto"
                                                ? "Automatisk"
                                                : "Ange mängd"
                                        }
                                        className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none placeholder:text-[#A69A8D] focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843] disabled:cursor-not-allowed disabled:bg-[#EFE4D2] disabled:text-[#A69A8D]"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor={`fragrance-mode-${part.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                    >
                                        Fördelning
                                    </label>
                                    <select
                                        id={`fragrance-mode-${part.id}`}
                                        value={part.fragranceMode}
                                        onChange={(event) => {
                                            const mode = event.target.value as FragranceMode;

                                            updateFragrance({
                                                fragranceMode: mode,
                                                ...(mode === "auto"
                                                    ? { fragranceValue: "" }
                                                    : {}),
                                            });
                                        }}
                                        className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                    >
                                        <option value="pct">Procent</option>
                                        <option value="g">Gram</option>
                                        <option value="ml">Milliliter</option>
                                        <option value="auto">Automatisk</option>
                                    </select>
                                </div>
                            </div>

                            <p className="rounded-lg border border-[#E6D3B4] bg-[#FAF7F2] px-3 py-2 text-xs text-[#6B625A]">
                                Beräknad doftmängd: – g
                            </p>
                        </section>
                    )}

                    <section className="rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] p-4">
                        <h4 className="text-sm font-semibold text-[#342D26]">
                            Sammanfattning per ljus
                        </h4>

                        <div className="mt-3 space-y-2 text-sm text-[#6B625A]">
                            <div className="flex justify-between gap-3">
                                <span>Vax</span>
                                <span>– g</span>
                            </div>

                            {hasFragrance && (
                                <div className="flex justify-between gap-3">
                                    <span>Doftolja</span>
                                    <span>– g</span>
                                </div>
                            )}

                            {part.dyes.length > 0 && (
                                <div className="flex justify-between gap-3">
                                    <span>Färgämnen</span>
                                    <span>– g</span>
                                </div>
                            )}

                            <div className="flex justify-between gap-3 border-t border-[#E6D3B4] pt-2 font-semibold text-[#342D26]">
                                <span>Materialkostnad</span>
                                <span className="text-[#8C6843]">– kr</span>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default PartIngredientPanel;
