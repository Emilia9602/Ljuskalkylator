import { ChevronDown, Info } from "lucide-react";
import { mockWicks } from "../../data/mockMaterials";
import type {
    CandleSize,
    CandleWick,
    SizesRecipe,
} from "../../types/recipe.types";

interface WicksSectionProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
}

function WicksSection({ recipe, onRecipeChange }: WicksSectionProps) {
    const updateWick = (
        size: CandleSize,
        changes: Partial<CandleWick>,
    ) => {
        const currentWick = size.wicks?.[0];

        const updatedWick: CandleWick = {
            id: currentWick?.id ?? crypto.randomUUID(),
            materialId: currentWick?.materialId ?? null,
            quantity: currentWick?.quantity ?? "",
            ...changes,
        };

        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((item) =>
                item.id === size.id
                    ? { ...item, wicks: [updatedWick] }
                    : item,
            ),
        });
    };

    const getWickName = (materialId: string | null) => {
        if (!materialId) return undefined;
        return mockWicks.find((wick) => wick.id === materialId);
    };

    const isValidWick = (wick: CandleWick | undefined) => {
        if (!wick) return false;

        const quantity = Number(wick.quantity);

        return (
            Boolean(wick.materialId) &&
            wick.quantity.trim() !== "" &&
            Number.isInteger(quantity) &&
            quantity >= 1
        );
    };

    const getRowSummary = (wick: CandleWick, size: CandleSize) => {
        if (!isValidWick(wick)) return "Ej angivet";

        const quantity = Number(wick.quantity);
        const candleCount = Number(size.quantity);

        if (
            !size.quantity.trim() ||
            !Number.isFinite(candleCount) ||
            candleCount <= 0
        ) {
            return `${quantity} per ljus · totalt ej angivet`;
        }

        return `${quantity} per ljus · ${quantity * candleCount} totalt`;
    };

    const getSizeSummary = (size: CandleSize) => {
        const wick = size.wicks?.[0];

        if (!isValidWick(wick)) {
            return {
                text: "Ej angivet",
                complete: false,
            };
        }

        const quantity = Number(wick.quantity);
        const candleCount = Number(size.quantity);
        const hasCandleCount =
            size.quantity.trim() !== "" &&
            Number.isFinite(candleCount) &&
            candleCount > 0;

        return {
            text: hasCandleCount
                ? `${quantity} vekar per ljus · ${quantity * candleCount} totalt för ${candleCount} ljus`
                : `${quantity} vekar per ljus · totalt ej angivet`,
            complete: true,
        };
    };

    return (
        <div className="flex flex-col gap-4">
            <p className="text-xs leading-relaxed text-[#6B625A]">
                Välj en typ av veke per ljusstorlek. Ange hur många vekar av
                den valda typen som behövs per ljus. Totalen räknas fram från
                antalet ljus i sektion 2. Behållaren väljs också i sektion 2.
            </p>

            <div className="grid grid-cols-1 gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))]">
                {recipe.sizes.map((size) => {
                    const wick = size.wicks?.[0] ?? {
                        id: "",
                        materialId: null,
                        quantity: "",
                    };

                    const selectedWick = getWickName(wick.materialId);
                    const isArchived = selectedWick?.archived ?? false;
                    const summary = getSizeSummary(size);

                    return (
                        <article
                            key={size.id}
                            className="flex flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-[#FAF6EE] p-4"
                        >
                            <h3 className="text-[15px] font-semibold text-[#342D26]">
                                {size.name}
                            </h3>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                <div className="flex min-w-0 flex-1 flex-col gap-2">
                                    <label
                                        htmlFor={`wick-material-${size.id}`}
                                        className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                                    >
                                        Veke
                                    </label>

                                    <div className="relative">
                                        <select
                                            id={`wick-material-${size.id}`}
                                            value={wick.materialId ?? ""}
                                            onChange={(event) => {
                                                const materialId =
                                                    event.target.value || null;

                                                updateWick(size, {
                                                    materialId,
                                                    quantity:
                                                        materialId &&
                                                            !wick.quantity.trim()
                                                            ? "1"
                                                            : wick.quantity,
                                                });
                                            }}
                                            className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 py-2 pr-10 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                        >
                                            <option value="">
                                                Välj veke…
                                            </option>

                                            {mockWicks.map((item) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                    disabled={
                                                        item.archived &&
                                                        item.id !== wick.materialId
                                                    }
                                                >
                                                    {item.name}
                                                    {item.archived
                                                        ? " (arkiverad)"
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>

                                        <span className="pointer-events-none absolute right-3 top-1/2 flex h-11 -translate-y-1/2 items-center text-[#8C6843]">
                                            <ChevronDown
                                                size={16}
                                                strokeWidth={1.8}
                                            />
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 sm:w-36 sm:shrink-0">
                                    <label
                                        htmlFor={`wick-quantity-${size.id}`}
                                        className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                                    >
                                        Antal per ljus
                                    </label>

                                    <input
                                        id={`wick-quantity-${size.id}`}
                                        type="number"
                                        min="1"
                                        step="1"
                                        inputMode="numeric"
                                        placeholder="–"
                                        value={wick.quantity}
                                        onChange={(event) =>
                                            updateWick(size, {
                                                quantity: event.target.value,
                                            })
                                        }
                                        className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 py-2 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    />
                                </div>
                            </div>

                            <p className="text-xs text-[#6B625A]">
                                {getRowSummary(wick, size)}
                            </p>

                            {isArchived && (
                                <div className="flex items-start gap-2 rounded-xl border border-[#E6D3B4] bg-[#F1E8DA] p-3 text-[13px] leading-relaxed text-[#5C4630]">
                                    <Info
                                        size={17}
                                        className="mt-0.5 shrink-0"
                                    />
                                    <p>
                                        Arkiverad – veken finns kvar i
                                        receptet och kan behållas, men kan
                                        inte väljas för nya val.
                                    </p>
                                </div>
                            )}

                            <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#EADBC2] pt-3">
                                <span className="text-sm font-semibold text-[#342D26]">
                                    Totalt
                                </span>

                                <span
                                    className={`text-xs leading-relaxed ${summary.complete
                                            ? "text-[#342D26]"
                                            : "text-[#6B625A]"
                                        }`}
                                >
                                    {summary.text}
                                </span>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}

export default WicksSection;
