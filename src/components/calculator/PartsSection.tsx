import { useEffect, useState } from "react"
import {
    Plus,
    Layers,
    X,
} from "lucide-react"
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert"
import CandleSizeSelector from "./shared/CandleSizeSelector"
import PartCard from "./parts/PartCard"
import PartsSummary from "./parts/PartsSummary"
import useTemplates from "../../hooks/templates/useTemplates"
import type {
    CandlePart,
    SizesRecipe,
} from "../../types/recipe.types"
import type { TemplateWithIngredients } from "../../types/template.types"
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients"
import TemplateForm from "../recipes/templates/TemplateForm"
import TemplateFormModal from "../recipes/templates/TemplateFormModal"
import TemplateSavedBanner from "../recipes/templates/TemplateSavedBanner"
import { mapPartToTemplateFormValues } from "../recipes/templates/template-form.utils"
import type { TemplateFormValues } from "../recipes/templates/template-form.types"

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

function createPartFromTemplate(
    template: TemplateWithIngredients,
): CandlePart {
    const waxIngredients = template.ingredients.filter(
        (ingredient) => ingredient.ingredient_type === "wax",
    )

    const dyeIngredients = template.ingredients.filter(
        (ingredient) => ingredient.ingredient_type === "dye",
    )

    return {
        id: crypto.randomUUID(),
        name: template.name,
        type: template.type,
        amount: String(template.reference_weight),
        unit: template.amount_unit,
        sourceTemplateId: template.id,
        sourceTemplateName: template.name,
        wax: waxIngredients.map((ingredient) => ({
            id: crypto.randomUUID(),
            materialId: ingredient.material_id,
            ratio: String(ingredient.amount),
        })),
        dyes: dyeIngredients.map((ingredient) => ({
            id: crypto.randomUUID(),
            materialId: ingredient.material_id,
            amount: String(ingredient.amount),
            unit: ingredient.amount_unit,
        })),
        fragranceValue:
            template.fragrance_value === null
                ? ""
                : String(template.fragrance_value),
        fragranceMode: template.fragrance_mode ?? "auto",
    }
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
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
    const [partToSaveAsTemplate, setPartToSaveAsTemplate] =
        useState<TemplateFormValues | null>(null)
    const [showTemplateSaved, setShowTemplateSaved] = useState(false)

    const {
        data: templates = [],
        isLoading: templatesLoading,
        isError: templatesError,
        createTemplateMutation,
    } = useTemplates()

    useEffect(() => {
        if (!showTemplateSaved) return

        const timeoutId = window.setTimeout(() => {
            setShowTemplateSaved(false)
        }, 5000)

        return () => window.clearTimeout(timeoutId)
    }, [showTemplateSaved])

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
        Math.abs(totalPercentage - 100) < 0.005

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

    const addTemplate = (template: TemplateWithIngredients) => {
        const newPart = createPartFromTemplate(template)

        updateParts([...parts, newPart])
        setOpenParts((current) => [...current, newPart.id])
        setIsTemplateModalOpen(false)
    }

    const openSaveAsTemplate = (part: CandlePart) => {
        setPartToSaveAsTemplate(mapPartToTemplateFormValues(part))
    }

    const closeSaveAsTemplate = () => {
        setPartToSaveAsTemplate(null)
    }

    const savePartAsTemplate = async (
        template: Parameters<
            typeof createTemplateMutation.mutateAsync
        >[0]["template"],
        ingredients: Parameters<
            typeof createTemplateMutation.mutateAsync
        >[0]["ingredients"],
    ) => {
        setShowTemplateSaved(false)

        await createTemplateMutation.mutateAsync({
            template,
            ingredients,
        })

        closeSaveAsTemplate()
        setShowTemplateSaved(true)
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

    // Minst ett lager måste finnas kvar.
    // Den sista delen i storleken får inte heller tas bort.
    const canRemovePart = (part: CandlePart) => {
        if (parts.length <= 1) {
            return false
        }

        if (part.type === "layer") {
            const layerCount = parts.filter(
                (item) => item.type === "layer",
            ).length

            return layerCount > 1
        }

        return true
    }

    const removePart = (partId: string) => {
        const part = parts.find((item) => item.id === partId)

        if (!part || !canRemovePart(part)) return

        updateParts(parts.filter((item) => item.id !== partId))

        setOpenParts((current) =>
            current.filter((id) => id !== partId),
        )

        setModal(null)
    }

    const requestRemovePart = (part: CandlePart) => {
        if (!canRemovePart(part)) return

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
            {showTemplateSaved && <TemplateSavedBanner />}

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
                                isOnlyPart={!canRemovePart(part)}
                                calculatedWeight={formatAmount(
                                    calculatedPart?.finishedWeight,
                                )}
                                partPercentage={formatAmount(partPercentage)}
                                selectedSizeId={selectedSizeId}
                                onToggle={togglePart}
                                onUpdate={updatePart}
                                onRemove={requestRemovePart}
                                onSaveAsTemplate={openSaveAsTemplate}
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
                    onClick={() => setIsTemplateModalOpen(true)}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-accent-light px-4 text-sm font-semibold text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    Hämta från mall
                </button>
            </div>

            <PartsSummary
                totalParts={totalParts}
                allPartsHaveAmount={allPartsHaveAmount}
            />

            {isTemplateModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsTemplateModalOpen(false)
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="template-picker-title"
                        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <div>
                                <h2
                                    id="template-picker-title"
                                    className="text-base font-semibold text-foreground"
                                >
                                    Hämta från mall
                                </h2>
                                <p className="mt-1 text-sm text-muted">
                                    Välj ett lager eller en dekoration att lägga till.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsTemplateModalOpen(false)}
                                aria-label="Stäng"
                                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-foreground"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-2 overflow-y-auto p-5">
                            {templatesLoading ? (
                                <p className="py-6 text-center text-sm text-muted">
                                    Hämtar mallar...
                                </p>
                            ) : templatesError ? (
                                <p className="py-6 text-center text-sm text-danger">
                                    Det gick inte att hämta mallarna. Försök igen.
                                </p>
                            ) : templates.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted">
                                    Du har inga sparade mallar ännu.
                                </p>
                            ) : (
                                templates.map((template) => (
                                    <button
                                        key={template.id}
                                        type="button"
                                        onClick={() => addTemplate(template)}
                                        className="flex flex-col gap-1 rounded-xl border border-border bg-background p-4 text-left transition-colors hover:border-accent-light hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        <span className="text-xs font-semibold text-accent">
                                            {template.type === "layer"
                                                ? "Lager"
                                                : "Dekoration"}
                                        </span>
                                        <span className="text-sm font-semibold text-foreground">
                                            {template.name}
                                        </span>
                                        {template.description && (
                                            <span className="text-xs text-muted">
                                                {template.description}
                                            </span>
                                        )}
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {partToSaveAsTemplate && (
                <TemplateFormModal
                    title="Spara som mall"
                    onClose={closeSaveAsTemplate}
                >
                    <TemplateForm
                        mode="create"
                        initialValues={partToSaveAsTemplate}
                        onSave={savePartAsTemplate}
                        onRename={async () => { }}
                        onCancel={closeSaveAsTemplate}
                    />
                </TemplateFormModal>
            )}

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    )
}

export default PartsSection
