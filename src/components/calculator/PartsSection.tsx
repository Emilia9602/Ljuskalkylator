import { useState } from "react"
import {
    Plus,
    Layers,
} from "lucide-react"
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert"
import CandleSizeSelector from "./shared/CandleSizeSelector"
import PartCard from "./parts/PartCard"
import PartsSummary from "./parts/PartsSummary"
import type {
    CandlePart,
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

    const addPart = (type: "layer" | "decoration") => {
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
                    parts.map((part) => {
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
                            <PartCard
                                key={part.id}
                                part={part}
                                isOpen={openParts.includes(part.id)}
                                isOnlyPart={parts.length === 1}
                                calculatedWeight={formatAmount(
                                    calculatedPart?.finishedWeight,
                                )}
                                partPercentage={formatAmount(partPercentage)}
                                selectedSizeId={selectedSizeId}
                                onToggle={togglePart}
                                onUpdate={updatePart}
                                onRemove={requestRemovePart}
                                openIngredients={openIngredients}
                            />
                        )
                    })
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

            <PartsSummary
                totalParts={totalParts}
                allPartsHaveAmount={allPartsHaveAmount}
            />

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    )
}

export default PartsSection