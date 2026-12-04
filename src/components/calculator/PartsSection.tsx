import { useState } from "react"
import {
    ChevronDown,
    Plus,
    Trash2,
    Layers,
} from "lucide-react"
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert"
import FormField from "../ui/FormField"
import CandleSizeSelector from "./shared/CandleSizeSelector"
import type {
    CandlePart,
    PartType,
    PartUnit,
    SizesRecipe,
} from "../../types/recipe.types"
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients"

interface PartsSectionProps {
    recipe: SizesRecipe
    calculatedRecipe: CalculatedRecipeIngredients | null
    onRecipeChange: (recipe: SizesRecipe) => void
    selectedSizeId: string
    setSelectedSizeId: (sizeId: string) => void
    openIngredients: (sizeId: string, partId: string) => void
}

function formatAmount(value: number | null | undefined): string {
    if (
        value === null ||
        value === undefined ||
        !Number.isFinite(value)
    ) {
        return "–"
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    })
}

function PartsSection({
    recipe,
    calculatedRecipe,
    onRecipeChange,
    selectedSizeId,
    setSelectedSizeId,
    openIngredients,
}: PartsSectionProps) {
    const [openParts, setOpenParts] = useState<string[]>([])
    const [modal, setModal] = useState<ModalAlertData | null>(null)

    const selectedSize = recipe.sizes.find(
        (size) => size.id === selectedSizeId,
    )

    const parts = selectedSize?.parts ?? []

    const calculatedSize = calculatedRecipe?.sizes.find(
        (size) => size.sizeId === selectedSizeId,
    ) ?? null

    const totalPercentage =
        calculatedSize && calculatedSize.finishedWeightPerCandle > 0
            ? (
                calculatedSize.parts.reduce(
                    (total, part) => total + part.finishedWeight,
                    0,
                ) / calculatedSize.finishedWeightPerCandle
            ) * 100
            : null

    const isTotalValid =
        totalPercentage !== null &&
        Math.abs(totalPercentage - 100) < 0.0001

    const updateParts = (updatedParts: CandlePart[]) => {
        if (!selectedSize) return

        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === selectedSize.id
                    ? { ...size, parts: updatedParts }
                    : size,
            ),
        })
    }

    const addPart = (type: PartType) => {
        if (!selectedSize) return

        const newPart: CandlePart = {
            id: crypto.randomUUID(),
            name: type === "layer" ? "Nytt lager" : "Ny dekoration",
            type,
            amount: "",
            unit: "pct",
            sourceTemplateId: null,
            sourceTemplateName: null,
            wax: [
                {
                    id: crypto.randomUUID(),
                    materialId: null,
                    ratio: "",
                },
            ],
            dyes: [],
            fragranceValue: "",
            fragranceMode: "auto",
        }

        updateParts([...parts, newPart])
        setOpenParts((current) => [...current, newPart.id])
    }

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
        )
    }

    const removePart = (partId: string) => {
        updateParts(parts.filter((part) => part.id !== partId))

        setOpenParts((current) =>
            current.filter((id) => id !== partId),
        )

        setModal(null)
    }

    const requestRemovePart = (part: CandlePart) => {
        if (parts.length <= 1) return

        setModal({
            type: "confirm",
            title: `Ta bort ${part.name}?`,
            message: "Delen tas bort från den valda ljusstorleken.",
            confirmText: "Ta bort",
            onConfirm: () => removePart(part.id),
        })
    }

    const togglePart = (partId: string) => {
        setOpenParts((current) =>
            current.includes(partId)
                ? current.filter((id) => id !== partId)
                : [...current, partId],
        )
    }

    const totalParts = recipe.sizes.reduce(
        (total, size) => total + size.parts.length,
        0,
    )

    const allPartsHaveAmount = recipe.sizes.every((size) =>
        size.parts.every((part) => Number(part.amount) > 0),
    )

    const renderPart = (part: CandlePart) => {
        const isOpen = openParts.includes(part.id)
        const isOnlyPart = parts.length === 1

        const isLastPartMessage =
            "Den sista delen i en storlek kan inte tas bort."

        const deleteLabel = isOnlyPart
            ? "Den sista delen i en storlek kan inte tas bort"
            : `Ta bort ${part.name}`

        const calculatedPart = calculatedSize?.parts.find(
            (item) => item.partId === part.id,
        ) ?? null

        const partPercentage =
            calculatedPart &&
                calculatedSize &&
                calculatedSize.finishedWeightPerCandle > 0
                ? (
                    calculatedPart.finishedWeight /
                    calculatedSize.finishedWeightPerCandle
                ) * 100
                : null

        return (
            <article
                key={part.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4"
            >
                <div className="flex flex-wrap items-center gap-2.5">
                    <span
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${part.type === "layer"
                            ? "bg-icon-default-bg text-accent"
                            : "bg-status-draft-bg text-accent"
                            }`}
                    >
                        {part.type === "layer" ? "Lager" : "Dekoration"}
                    </span>

                    <button
                        type="button"
                        onClick={() => togglePart(part.id)}
                        aria-expanded={isOpen}
                        className="flex min-w-0 flex-auto items-center gap-2 text-left"
                    >
                        <span className="truncate text-[15px] font-semibold text-foreground">
                            {part.name || "Namnlös del"}
                        </span>

                        <ChevronDown
                            size={18}
                            className={`shrink-0 text-accent transition-transform ${isOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    <div className="hidden items-center gap-2.5 lg:flex">
                        <button
                            type="button"
                            onClick={() =>
                                openIngredients(selectedSizeId, part.id)
                            }
                            className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent hover:bg-icon-default-bg"
                        >
                            Ingredienser →
                        </button>

                        <button
                            type="button"
                            disabled
                            title="Mallhantering byggs i ett senare moment"
                            className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent opacity-60"
                        >
                            Spara som mall
                        </button>

                        <button
                            type="button"
                            onClick={() => requestRemovePart(part)}
                            disabled={isOnlyPart}
                            aria-label={deleteLabel}
                            title={deleteLabel}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger hover:bg-danger-soft disabled:cursor-not-allowed disabled:bg-background disabled:text-muted"
                        >
                            <Trash2
                                size={18}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </div>

                {isOpen && (
                    <div className="flex flex-col gap-4">
                        {part.sourceTemplateName && (
                            <p className="text-xs text-muted">
                                Baserad på mallen: {part.sourceTemplateName}
                            </p>
                        )}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FormField
                                id={`part-name-${part.id}`}
                                label="Namn"
                            >
                                <input
                                    id={`part-name-${part.id}`}
                                    value={part.name}
                                    onChange={(event) =>
                                        updatePart(part.id, {
                                            name: event.target.value,
                                        })
                                    }
                                    className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                                />
                            </FormField>

                            <FormField
                                id={`part-type-${part.id}`}
                                label="Typ"
                            >
                                <div className="relative">
                                    <select
                                        id={`part-type-${part.id}`}
                                        value={part.type}
                                        onChange={(event) => {
                                            const newType =
                                                event.target.value as PartType

                                            const defaultNames = [
                                                "Nytt lager",
                                                "Ny dekoration",
                                            ]

                                            const shouldUpdateName =
                                                defaultNames.includes(part.name)

                                            updatePart(part.id, {
                                                type: newType,
                                                ...(shouldUpdateName && {
                                                    name:
                                                        newType === "layer"
                                                            ? "Nytt lager"
                                                            : "Ny dekoration",
                                                }),
                                            })
                                        }}
                                        className="min-h-11 w-full appearance-none rounded-xl border border-accent-light/50 bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:border-accent"
                                    >
                                        <option value="layer">Lager</option>
                                        <option value="decoration">
                                            Dekoration
                                        </option>
                                    </select>

                                    <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-accent">
                                        <ChevronDown
                                            size={16}
                                            strokeWidth={1.8}
                                        />
                                    </span>
                                </div>
                            </FormField>

                            <FormField
                                id={`part-amount-${part.id}`}
                                label="Mängd"
                            >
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
                                    className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                                />
                            </FormField>

                            <FormField
                                id={`part-unit-${part.id}`}
                                label="Enhet"
                            >
                                <div className="relative">
                                    <select
                                        id={`part-unit-${part.id}`}
                                        value={part.unit}
                                        onChange={(event) =>
                                            updatePart(part.id, {
                                                unit: event.target.value as PartUnit,
                                            })
                                        }
                                        className="min-h-11 w-full appearance-none rounded-xl border border-accent-light/50 bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:border-accent"
                                    >
                                        <option value="pct">
                                            Procent (%)
                                        </option>
                                        <option value="g">Gram (g)</option>
                                    </select>

                                    <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-accent">
                                        <ChevronDown
                                            size={16}
                                            strokeWidth={1.8}
                                        />
                                    </span>
                                </div>
                            </FormField>
                        </div>

                        <div className="rounded-xl border border-dashed border-accent-light bg-row-hover p-3">
                            <div className="flex flex-wrap justify-between gap-2 text-xs text-muted">
                                <span>Beräknad mängd</span>
                                <span className="font-semibold text-foreground tabular-nums">
                                    {formatAmount(calculatedPart?.finishedWeight)} g
                                </span>
                            </div>

                            <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted">
                                <span>Andel av ljuset</span>
                                <span className="font-semibold text-foreground tabular-nums">
                                    {formatAmount(partPercentage)} %
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-border pt-3 lg:hidden">
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        openIngredients(selectedSizeId, part.id)
                                    }
                                    className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent hover:bg-icon-default-bg"
                                >
                                    Ingredienser →
                                </button>

                                <button
                                    type="button"
                                    disabled
                                    title="Mallhantering byggs i ett senare moment"
                                    className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent opacity-60"
                                >
                                    Spara som mall
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => requestRemovePart(part)}
                                disabled={isOnlyPart}
                                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-transparent px-4 text-sm font-semibold text-danger hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Trash2
                                    size={17}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                                Ta bort delen
                            </button>

                            {isOnlyPart && (
                                <p className="text-center text-xs text-muted">
                                    {isLastPartMessage}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </article>
        )
    }

    if (!selectedSize) {
        return (
            <p className="text-sm text-muted">
                Lägg till en ljusstorlek i sektion 2 först.
            </p>
        )
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
                <p className="text-sm leading-relaxed text-muted">
                    Dela upp ljuset i olika lager och dekorationer. Varje
                    ljusstorlek har sina egna delar.
                </p>

                <CandleSizeSelector
                    sizes={recipe.sizes}
                    selectedSizeId={selectedSizeId}
                    onSelect={setSelectedSizeId}
                    selectId="selected-candle-size"
                    activeBorderClassName="border-accent-soft"
                    selectBorderClassName="border-accent-light/50"
                />
            </div>

            <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            {selectedSize.name}
                        </h3>
                        <p className="text-xs text-muted">
                            {parts.length}{" "}
                            {parts.length === 1 ? "del" : "delar"}
                        </p>
                    </div>

                    {parts.length > 0 && (
                        <span
                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${isTotalValid
                                ? "bg-success/10 text-success"
                                : totalPercentage !== null && totalPercentage > 100
                                    ? "bg-danger-bg text-danger"
                                    : "bg-status-pending-bg text-status-pending-text"
                                }`}
                        >
                            Summa: {formatAmount(totalPercentage)} %
                        </span>
                    )}
                </div>

                {parts.length > 0 ? (
                    parts.map((part) => renderPart(part))
                ) : (
                    <div className="rounded-2xl border border-dashed border-accent-light bg-surface px-4 py-8 text-center">
                        <Layers
                            size={28}
                            className="mx-auto mb-3 text-accent-light"
                        />
                        <p className="text-sm font-semibold text-foreground">
                            Inga lager eller dekorationer ännu
                        </p>
                        <p className="mt-1 text-xs text-muted">
                            Lägg till en del eller välj en mall för att börja.
                        </p>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                    type="button"
                    onClick={() => addPart("layer")}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-accent-light px-4 text-sm font-semibold text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <Plus size={18} />
                    Lägg till lager
                </button>

                <button
                    type="button"
                    onClick={() => addPart("decoration")}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-accent-light px-4 text-sm font-semibold text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <Plus size={18} />
                    Lägg till dekoration
                </button>

                <button
                    type="button"
                    disabled
                    title="Mallhantering byggs i ett senare moment"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-accent-light px-4 text-sm font-semibold text-accent opacity-60"
                >
                    Hämta från mall
                </button>
            </div>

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

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    )
}

export default PartsSection