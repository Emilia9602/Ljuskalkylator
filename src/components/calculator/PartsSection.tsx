import { useState } from "react";
import {
    ChevronDown,
    Plus,
    Trash2,
    Layers,
    Sparkles,
} from "lucide-react";
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert";
import type {
    CandlePart,
    PartType,
    PartUnit,
    SizesRecipe,
} from "../../types/recipe.types";

interface PartsSectionProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
    selectedSizeId: string;
    setSelectedSizeId: (sizeId: string) => void;
}

function PartsSection({
    recipe,
    onRecipeChange,
    selectedSizeId,
    setSelectedSizeId,
}: PartsSectionProps) {
    const [openParts, setOpenParts] = useState<string[]>([]);
    const [modal, setModal] = useState<ModalAlertData | null>(null);

    const selectedSize = recipe.sizes.find(
        (size) => size.id === selectedSizeId,
    );

    const parts = selectedSize?.parts ?? [];

    const updateParts = (updatedParts: CandlePart[]) => {
        if (!selectedSize) return;

        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === selectedSize.id
                    ? { ...size, parts: updatedParts }
                    : size,
            ),
        });
    };

    const addPart = (type: PartType) => {
        if (!selectedSize) return;

        const newPart: CandlePart = {
            id: crypto.randomUUID(),
            name: type === "layer" ? "Nytt lager" : "Ny dekoration",
            type,
            amount: "",
            unit: "pct",
            sourceTemplateId: null,
            sourceTemplateName: null,
        };

        updateParts([...parts, newPart]);
        setOpenParts((current) => [...current, newPart.id]);
    };

    const updatePart = (
        partId: string,
        changes: Partial<CandlePart>,
    ) => {
        updateParts(
            parts.map((part) =>
                part.id === partId
                    ? { ...part, ...changes }
                    : part,
            ),
        );
    };

    const removePart = (partId: string) => {
        updateParts(parts.filter((part) => part.id !== partId));

        setOpenParts((current) =>
            current.filter((id) => id !== partId),
        );

        setModal(null);
    };

    const requestRemovePart = (part: CandlePart) => {
        setModal({
            type: "confirm",
            title: `Ta bort ${part.name}?`,
            message: "Delen tas bort från den valda ljusstorleken.",
            confirmText: "Ta bort",
            onConfirm: () => removePart(part.id),
        });
    };

    const togglePart = (partId: string) => {
        setOpenParts((current) =>
            current.includes(partId)
                ? current.filter((id) => id !== partId)
                : [...current, partId],
        );
    };

    const totalParts = recipe.sizes.reduce(
        (total, size) => total + size.parts.length,
        0,
    );

    const allPartsHaveAmount = recipe.sizes.every((size) =>
        size.parts.every((part) => Number(part.amount) > 0),
    );

    const renderSizeSelector = () => {
        if (recipe.sizes.length > 3) {
            return (
                <>
                    <div className="hidden flex-wrap gap-2 lg:flex">
                        {recipe.sizes.map((size) => (
                            <button
                                key={size.id}
                                type="button"
                                onClick={() => setSelectedSizeId(size.id)}
                                aria-pressed={selectedSizeId === size.id}
                                className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${selectedSizeId === size.id
                                        ? "border-[#C8A97E] bg-[#D9BE95] text-[#342D26]"
                                        : "border-[#E6D3B4] bg-[#FAF7F2] text-[#6B625A] hover:bg-[#EFE4D2]"
                                    }`}
                            >
                                {size.name}
                            </button>
                        ))}
                    </div>

                    <div className="lg:hidden">
                        <select
                            value={selectedSizeId}
                            onChange={(event) =>
                                setSelectedSizeId(event.target.value)
                            }
                            className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843]"
                        >
                            {recipe.sizes.map((size) => (
                                <option key={size.id} value={size.id}>
                                    {size.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </>
            );
        }

        return (
            <div className="flex flex-wrap gap-2">
                {recipe.sizes.map((size) => (
                    <button
                        key={size.id}
                        type="button"
                        onClick={() => setSelectedSizeId(size.id)}
                        aria-pressed={selectedSizeId === size.id}
                        className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${selectedSizeId === size.id
                                ? "border-[#C8A97E] bg-[#D9BE95] text-[#342D26]"
                                : "border-[#E6D3B4] bg-[#FAF7F2] text-[#6B625A] hover:bg-[#EFE4D2]"
                            }`}
                    >
                        {size.name}
                    </button>
                ))}
            </div>
        );
    };

    const renderPart = (part: CandlePart, index: number) => {
        const isOpen = openParts.includes(part.id);
        const isLastPart = parts.length === 1;

        return (
            <article
                key={part.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-[#FAF6EE] p-4"
            >
                <button
                    type="button"
                    onClick={() => togglePart(part.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 text-left"
                >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFE4D2] text-[#8C6843]">
                        {part.type === "layer" ? (
                            <Layers size={18} />
                        ) : (
                            <Sparkles size={18} />
                        )}
                    </span>

                    <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#8C6843]">
                            {part.type === "layer" ? "Lager" : "Dekoration"}{" "}
                            {index + 1}
                        </span>
                        <span className="block truncate text-[15px] font-semibold text-[#342D26]">
                            {part.name || "Namnlös del"}
                        </span>
                    </span>

                    <ChevronDown
                        size={20}
                        className={`shrink-0 text-[#8C6843] transition-transform ${isOpen ? "rotate-180" : ""
                            }`}
                    />
                </button>

                <div className={`${isOpen ? "flex" : "hidden"} flex-col gap-4`}>
                    {part.sourceTemplateName && (
                        <p className="text-xs text-[#6B625A]">
                            Baserad på mallen: {part.sourceTemplateName}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor={`part-name-${part.id}`}
                                className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                            >
                                Namn
                            </label>
                            <input
                                id={`part-name-${part.id}`}
                                value={part.name}
                                onChange={(event) =>
                                    updatePart(part.id, {
                                        name: event.target.value,
                                    })
                                }
                                className="min-h-11 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor={`part-type-${part.id}`}
                                className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                            >
                                Typ
                            </label>
                            <select
                                id={`part-type-${part.id}`}
                                value={part.type}
                                onChange={(event) =>
                                    updatePart(part.id, {
                                        type: event.target.value as PartType,
                                    })
                                }
                                className="min-h-11 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843]"
                            >
                                <option value="layer">Lager</option>
                                <option value="decoration">Dekoration</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor={`part-amount-${part.id}`}
                                className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                            >
                                Mängd
                            </label>
                            <input
                                id={`part-amount-${part.id}`}
                                type="number"
                                min="0"
                                value={part.amount}
                                onChange={(event) =>
                                    updatePart(part.id, {
                                        amount: event.target.value,
                                    })
                                }
                                placeholder="Ange mängd"
                                className="min-h-11 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor={`part-unit-${part.id}`}
                                className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                            >
                                Enhet
                            </label>
                            <select
                                id={`part-unit-${part.id}`}
                                value={part.unit}
                                onChange={(event) =>
                                    updatePart(part.id, {
                                        unit: event.target.value as PartUnit,
                                    })
                                }
                                className="min-h-11 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843]"
                            >
                                <option value="pct">Procent (%)</option>
                                <option value="g">Gram (g)</option>
                            </select>
                        </div>
                    </div>

                    <div className="rounded-xl border border-dashed border-[#D9BE95] bg-[#F8F4EC] p-3">
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-[#6B625A]">
                            <span>Beräknad mängd</span>
                            <span className="font-semibold text-[#342D26]">–</span>
                        </div>
                        <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[#6B625A]">
                            <span>Andel av ljuset</span>
                            <span className="font-semibold text-[#342D26]">–</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-[#E6D3B4] pt-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            disabled={isLastPart}
                            onClick={() => requestRemovePart(part)}
                            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[#D9BE95] px-4 text-sm font-semibold text-[#9B6257] hover:bg-[#F3E3DE] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Trash2 size={16} />
                            Ta bort
                        </button>

                        <button
                            type="button"
                            disabled
                            title="Mallhantering byggs i nästa del av sektionen"
                            className="min-h-11 rounded-xl border border-[#E6D3B4] bg-[#F1E8DA] px-4 text-sm font-semibold text-[#8C6843] opacity-60"
                        >
                            Spara som mall
                        </button>
                    </div>

                    {isLastPart && (
                        <p className="text-xs text-[#6B625A]">
                            Minst en del behöver finnas kvar i storleken.
                        </p>
                    )}
                </div>
            </article>
        );
    };

    if (!selectedSize) {
        return (
            <p className="text-sm text-[#6B625A]">
                Lägg till en ljusstorlek i sektion 2 först.
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
                <p className="text-sm leading-relaxed text-[#6B625A]">
                    Dela upp ljuset i olika lager och dekorationer. Varje
                    ljusstorlek har sina egna delar.
                </p>
                {renderSizeSelector()}
            </div>

            <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-semibold text-[#342D26]">
                            {selectedSize.name}
                        </h3>
                        <p className="text-xs text-[#6B625A]">
                            {parts.length} {parts.length === 1 ? "del" : "delar"}
                        </p>
                    </div>
                </div>

                {parts.length > 0 ? (
                    parts.map((part, index) => renderPart(part, index))
                ) : (
                    <div className="rounded-2xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-4 py-8 text-center">
                        <Layers
                            size={28}
                            className="mx-auto mb-3 text-[#B99A70]"
                        />
                        <p className="text-sm font-semibold text-[#342D26]">
                            Inga lager eller dekorationer ännu
                        </p>
                        <p className="mt-1 text-xs text-[#6B625A]">
                            Lägg till en del eller välj en mall för att börja.
                        </p>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                    type="button"
                    onClick={() => addPart("layer")}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[#D9BE95] px-4 text-sm font-semibold text-[#8C6843] transition-colors hover:bg-[#FAF6EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                >
                    <Plus size={18} />
                    Lägg till lager
                </button>

                <button
                    type="button"
                    onClick={() => addPart("decoration")}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[#D9BE95] px-4 text-sm font-semibold text-[#8C6843] transition-colors hover:bg-[#FAF6EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                >
                    <Plus size={18} />
                    Lägg till dekoration
                </button>
            </div>

            <div className="rounded-xl border border-[#E6D3B4] bg-[#F8F4EC] p-3">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-semibold text-[#342D26]">
                        Totalt antal delar i receptet
                    </span>
                    <span className="font-semibold text-[#8C6843]">
                        {totalParts}
                    </span>
                </div>
                <p className="mt-1 text-xs text-[#6B625A]">
                    {allPartsHaveAmount
                        ? "Alla delar har en angiven mängd."
                        : "Mängder och beräknade värden visas när de fylls i."}
                </p>
            </div>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    );
}

export default PartsSection;
