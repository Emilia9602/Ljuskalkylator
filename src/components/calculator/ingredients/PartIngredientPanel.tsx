import { ChevronDown } from "lucide-react";
import type { CandlePart, FragranceMode } from "../../../types/recipe.types";
import type { CalculatedPartWeight } from "../../../utils/calculations/calculatePartWaxWeights";
import type { PartCost } from "../../../utils/calculations/calculateCosts";
import WaxRows from "./WaxRows";
import DyeRows from "./DyeRows";

interface PartIngredientPanelProps {
    part: CandlePart;
    calculatedPart: CalculatedPartWeight | null;
    partCost: PartCost | null;
    hasFragrance: boolean;
    isOpen: boolean;
    onToggle: (isOpen: boolean) => void;
    onPartChange: (changes: Partial<CandlePart>) => void;
}

function formatAmount(value: number | null | undefined): string {
    if (
        value === null ||
        value === undefined ||
        !Number.isFinite(value)
    ) {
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

function getPartCostDisplay(partCost: PartCost | null): string {
    if (!partCost) return "–";

    if (
        partCost.status === "complete" &&
        partCost.costPerCandle !== null
    ) {
        return formatCost(partCost.costPerCandle);
    }

    const knownCost = partCost.materials.reduce(
        (total, material) =>
            total + (material.costPerCandle ?? 0),
        0,
    );

    if (knownCost > 0) {
        return `Minst ${formatCost(knownCost)}`;
    }

    return "Ofullständig";
}

function PartIngredientPanel({
    part,
    calculatedPart,
    partCost,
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
            className="scroll-mt-12 overflow-hidden rounded-2xl border border-border bg-background"
        >
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggle(!isOpen)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface"
            >
                <span className="shrink-0 rounded-lg bg-icon-default-bg px-2.5 py-1 text-xs font-semibold text-accent">
                    {part.type === "layer" ? "Lager" : "Dekoration"}
                </span>

                <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">
                        {part.name || "Namnlös del"}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                        Vax: {part.wax.length} · Färgämnen: {part.dyes.length}
                    </span>
                </span>

                <ChevronDown
                    size={18}
                    className={`shrink-0 text-accent transition-transform ${isOpen ? "rotate-180" : ""
                        }`}
                />
            </button>

            {isOpen && (
                <div className="space-y-6 border-t border-border p-4 sm:p-5">
                    <WaxRows
                        wax={part.wax}
                        calculatedPart={calculatedPart}
                        onChange={(wax) => onPartChange({ wax })}
                    />

                    <DyeRows
                        dyes={part.dyes}
                        calculatedPart={calculatedPart}
                        onChange={(dyes) => onPartChange({ dyes })}
                    />

                    {hasFragrance && (
                        <section className="space-y-3">
                            <div>
                                <h4 className="text-sm font-semibold text-foreground">
                                    Doft i denna del
                                </h4>
                                <p className="mt-1 text-xs text-muted">
                                    Ange hur doften ska fördelas i delen.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
                                <div>
                                    <label
                                        htmlFor={`fragrance-value-${part.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-accent"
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
                                        className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none placeholder:text-[#A69A8D] focus:border-accent focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:bg-icon-default-bg disabled:text-[#A69A8D]"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor={`fragrance-mode-${part.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-accent"
                                    >
                                        Fördelning
                                    </label>
                                    <div className="relative">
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
                                            className="min-h-11 w-full appearance-none rounded-xl border border-border bg-surface px-3 py-2 pr-10 text-sm text-foreground outline-none transition-colors focus:border-accent"
                                        >
                                            <option value="pct">Procent</option>
                                            <option value="g">Gram</option>
                                            <option value="ml">Milliliter</option>
                                            <option value="auto">Automatisk</option>
                                        </select>

                                        <ChevronDown
                                            size={16}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C6843]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <p className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted">
                                Beräknad doftmängd:{" "}
                                {formatAmount(calculatedPart?.fragranceWeight)} g
                            </p>
                        </section>
                    )}

                    <section className="rounded-xl border border-border bg-surface p-4">
                        <h4 className="text-sm font-semibold text-foreground">
                            Sammanfattning per ljus
                        </h4>

                        <div className="mt-3 space-y-2 text-sm text-muted">
                            <div className="flex justify-between gap-3">
                                <span>Vax</span>
                                <span>
                                    {formatAmount(calculatedPart?.waxWeight)} g
                                </span>
                            </div>

                            {hasFragrance && (
                                <div className="flex justify-between gap-3">
                                    <span>Doftolja</span>
                                    <span>
                                        {formatAmount(calculatedPart?.fragranceWeight)} g
                                    </span>
                                </div>
                            )}

                            {part.dyes.length > 0 && (
                                <div className="flex justify-between gap-3">
                                    <span>Färgämnen</span>
                                    <span>
                                        {formatAmount(calculatedPart?.dyeWeight)} g
                                    </span>
                                </div>
                            )}

                            <div className="flex justify-between gap-3 border-t border-border pt-2 font-semibold text-foreground">
                                <span>Materialkostnad</span>
                                <span className="text-accent">
                                    {getPartCostDisplay(partCost)}
                                </span>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default PartIngredientPanel;
