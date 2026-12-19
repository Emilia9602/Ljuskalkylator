import { useState } from "react"
import { Plus } from "lucide-react"
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert"
import useMaterials from "../../hooks/materials/useMaterials"
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types"
import {
    calculateSuggestedCandleWeight,
    calculateSuggestedCandleWeightDetailed,
} from "../../utils/calculations/calculateSuggestedCandleWeight"
import type { MaterialDensities } from "../../utils/calculations/calculatePartWaxWeights"
import { calculateSizeWeights } from "../../utils/calculations/calculateSizeWeights"
import type { RecipeValidationError } from "../../utils/validation/validateRecipe"
import SizeCard from "./sizes/SizeCard"
import TotalMassSummary from "./sizes/TotalMassSummary"

interface SizesSectionProps {
    recipe: SizesRecipe
    densities: MaterialDensities
    validationErrors?: RecipeValidationError[]
    onRecipeChange: (recipe: SizesRecipe) => void
}

function createDefaultPart(): CandlePart {
    return {
        id: crypto.randomUUID(),
        name: "Huvudlager",
        type: "layer",
        amount: "100",
        unit: "pct",
        sourceTemplateId: null,
        sourceTemplateName: null,
        wax: [
            {
                id: crypto.randomUUID(),
                materialId: null,
                ratio: "100",
            },
        ],
        dyes: [],
        fragranceValue: "",
        fragranceMode: "auto",
    }
}

function SizesSection({
    recipe,
    densities,
    validationErrors = [],
    onRecipeChange,
}: SizesSectionProps) {
    const { data: materials = [] } = useMaterials()

    const containers = materials
        .filter((material) => material.type === "container")
        .map((material) => ({
            id: material.id,
            name: material.name,
            volume: material.container_volume,
            archived: material.is_archived,
        }))

    const [openSizes, setOpenSizes] = useState<string[]>([
        recipe.sizes[0]?.id,
    ].filter(Boolean))

    const [modal, setModal] = useState<ModalAlertData | null>(null)

    const getFieldError = (path: (string | number)[]) =>
        validationErrors.find(
            (error) =>
                error.path.length === path.length &&
                error.path.every((part, index) => part === path[index]),
        )?.text

    // Aktiva behållare som kan väljas i receptet
    const availableContainers = containers.filter(
        (container) => !container.archived,
    )

    const calculatedSizeWeights =
        recipe.calculationMode === "totalMass"
            ? calculateSizeWeights(recipe, containers)
            : null

    const totalCalculatedWeight = calculatedSizeWeights?.reduce(
        (total, size) => total + size.finishedWeightTotal,
        0,
    ) ?? null

    const totalMassValue = Number(recipe.totalMass)

    const validTotalMass =
        recipe.totalMass.trim() !== "" &&
            Number.isFinite(totalMassValue) &&
            totalMassValue > 0
            ? totalMassValue
            : null

    const manualWeightDifference = (() => {
        if (
            recipe.calculationMode !== "totalMass" ||
            validTotalMass === null
        ) {
            return null
        }

        let manualTotal = 0
        let hasManualWeight = false

        for (const size of recipe.sizes) {
            const manualInput = size.manualWeightTotalMode?.trim()

            if (!manualInput) continue

            const manualWeight = Number(manualInput)
            const quantity = Number(size.quantity)

            if (
                !Number.isFinite(manualWeight) ||
                manualWeight <= 0 ||
                !Number.isFinite(quantity) ||
                quantity <= 0
            ) {
                return null
            }

            manualTotal += manualWeight * quantity
            hasManualWeight = true
        }

        if (!hasManualWeight) return null

        return validTotalMass - manualTotal
    })()

    const formatAmount = (value: number | null | undefined) =>
        value === null || value === undefined || !Number.isFinite(value)
            ? "–"
            : value.toLocaleString("sv-SE", {
                maximumFractionDigits: 2,
            })

    const getCalculatedSizeWeight = (sizeId: string) =>
        calculatedSizeWeights?.find(
            (item) => item.sizeId === sizeId,
        ) ?? null

    const updateSize = (
        sizeId: string,
        changes: Partial<CandleSize>,
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId ? { ...size, ...changes } : size,
            ),
        })
    }

    const updateRecipe = (changes: Partial<SizesRecipe>) => {
        onRecipeChange({
            ...recipe,
            ...changes,
        })
    }

    const addSize = () => {
        const usedNames = recipe.sizes.map((size) => size.name)
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
        const nextLetter = letters.find(
            (letter) => !usedNames.includes(`Storlek ${letter}`),
        )

        const newSize: CandleSize = {
            id: crypto.randomUUID(),
            name: `Storlek ${nextLetter ?? recipe.sizes.length + 1}`,
            quantity: "",
            containerId: null,
            fillPercentage: "90",
            weightPerCandle: "",
            manualWeightTotalMode: null,
            fragrancePercentage: "8",
            parts: [createDefaultPart()],
            wicks: [
                {
                    id: crypto.randomUUID(),
                    materialId: null,
                    quantity: "",
                },
            ],
            pricing: {
                method: "markup",
                markup: "50",
                margin: "30",
                vat: "25",
                customPrice: "",
                customBasis: "inclVat",
            },
        }

        onRecipeChange({
            ...recipe,
            sizes: [...recipe.sizes, newSize],
        })

        setOpenSizes((current) => [...current, newSize.id])
    }

    const toggleSize = (sizeId: string) => {
        setOpenSizes((current) =>
            current.includes(sizeId)
                ? current.filter((id) => id !== sizeId)
                : [...current, sizeId],
        )
    }

    const confirmRemoveSize = (size: CandleSize) => {
        if (recipe.sizes.length <= 1) return

        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.filter(
                (item) => item.id !== size.id,
            ),
        })

        setOpenSizes((current) =>
            current.filter((id) => id !== size.id),
        )

        setModal(null)
    }

    const requestRemoveSize = (size: CandleSize) => {
        setModal({
            type: "confirm",
            title: `Ta bort ${size.name}?`,
            message: `${size.name} tas bort tillsammans med storlekens lager, dekorationer, ingredienser, doftinställningar och vekar.`,
            confirmText: "Ta bort storlek",
            onConfirm: () => confirmRemoveSize(size),
        })
    }

    // Arkiverade behållare visas fortfarande i befintliga recept.
    const getContainer = (containerId: string | null) => {
        if (!containerId) return undefined

        return containers.find(
            (container) => container.id === containerId,
        )
    }

    const getWeight = (size: CandleSize) =>
        recipe.calculationMode === "perCandle"
            ? size.weightPerCandle
            : size.manualWeightTotalMode ?? ""

    const updateWeight = (sizeId: string, value: string) => {
        if (recipe.calculationMode === "perCandle") {
            updateSize(sizeId, { weightPerCandle: value })
        } else {
            updateSize(sizeId, { manualWeightTotalMode: value })
        }
    }

    const isSizeIncomplete = (size: CandleSize) =>
        !size.quantity.trim() && !size.containerId

    const getSizeSummary = (size: CandleSize) => {
        const container = getContainer(size.containerId)
        const weight = getWeight(size)

        return `${size.quantity || "–"} st · ${container?.volume
            ? `${container.volume} ml`
            : "ingen behållare"
            } · ${weight ? `${weight} g per ljus` : "vikt saknas"}`
    }

    return (
        <div className="flex flex-col gap-5">
            {/* Beräkningssätt */}
            <div className="flex flex-col gap-3">
                <label className="text-xs font-semibold uppercase tracking-wide text-accent">
                    Beräkna utifrån
                </label>

                <div
                    role="group"
                    aria-label="Beräkningssätt"
                    className="flex gap-1.5 rounded-xl border border-border bg-icon-default-bg p-1.5 lg:inline-flex lg:self-start"
                >
                    <button
                        type="button"
                        onClick={() =>
                            updateRecipe({ calculationMode: "perCandle" })
                        }
                        aria-pressed={recipe.calculationMode === "perCandle"}
                        className={`min-h-11 flex-1 rounded-[9px] border px-2.5 py-1.5 text-sm font-semibold leading-tight text-foreground transition-colors lg:flex-none lg:px-3.5 ${recipe.calculationMode === "perCandle"
                            ? "border-accent-soft bg-accent-light"
                            : "border-border bg-row-hover hover:border-accent-light hover:bg-shortcut"
                            }`}
                    >
                        Antal ljus och vikt
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            updateRecipe({ calculationMode: "totalMass" })
                        }
                        aria-pressed={recipe.calculationMode === "totalMass"}
                        className={`min-h-11 flex-1 rounded-[9px] border px-5 py-1.5 text-sm font-semibold leading-tight text-foreground transition-colors lg:flex-none lg:px-6 ${recipe.calculationMode === "totalMass"
                            ? "border-accent-soft bg-accent-light"
                            : "border-border bg-row-hover hover:border-accent-light hover:bg-shortcut"
                            }`}
                    >
                        Total mängd ljusmassa
                    </button>
                </div>

                <p className="text-xs leading-relaxed text-muted">
                    {recipe.calculationMode === "perCandle"
                        ? "Ange vikt per ljus för varje storlek. Manuella vikter i läget Total mängd sparas separat och påverkas inte."
                        : "Vikterna du har angett i läget Antal ljus och vikt sparas och kommer tillbaka om du byter tillbaka."}
                </p>
            </div>

            {/* Total mängd */}
            {recipe.calculationMode === "totalMass" && (
                <TotalMassSummary
                    totalMass={recipe.totalMass}
                    sizes={recipe.sizes}
                    totalCalculatedWeight={totalCalculatedWeight}
                    validTotalMass={validTotalMass}
                    manualWeightDifference={manualWeightDifference}
                    calculatedSizeWeights={calculatedSizeWeights}
                    totalMassError={getFieldError(["totalMass"])}
                    onTotalMassChange={(value) =>
                        updateRecipe({ totalMass: value })
                    }
                />
            )}

            <p className="text-xs leading-relaxed text-muted">
                Vikten per ljus föreslås utifrån volym, fyllnadsgrad och
                ljusmassans densitet. Densiteten styrs av vaxblandningen i
                sektion 4.
            </p>

            {/* Storlekskort */}
            <div className="flex flex-col gap-4">
                {recipe.sizes.map((size, sizeIndex) => {
                    const container = getContainer(size.containerId)
                    const containerVolume = container?.volume ?? null
                    const isOpen = openSizes.includes(size.id)
                    const weight = getWeight(size)

                    const getSizeError = (field: string) =>
                        getFieldError(["sizes", sizeIndex, field])

                    const calculatedSizeWeight =
                        recipe.calculationMode === "totalMass"
                            ? getCalculatedSizeWeight(size.id)
                            : null

                    const sizeShare =
                        calculatedSizeWeight &&
                            totalCalculatedWeight !== null &&
                            totalCalculatedWeight > 0
                            ? (calculatedSizeWeight.finishedWeightTotal / totalCalculatedWeight) * 100
                            : null

                    const suggestedWeightResult =
                        recipe.calculationMode === "perCandle"
                            ? calculateSuggestedCandleWeightDetailed(
                                size,
                                densities,
                                containerVolume,
                            )
                            : null

                    const suggestedWeight =
                        suggestedWeightResult?.weight ?? null

                    const suggestedWeightError = (() => {
                        const error = suggestedWeightResult?.error

                        // En ny receptdel saknar ofta vaxmaterial innan
                        // användaren har hunnit välja vax. Det är inte ett
                        // fel som behöver visas som en varning här.
                        if (
                            !error ||
                            error.type === "missing-wax-material"
                        ) {
                            return null
                        }

                        if (error.type === "missing-wax-density") {
                            return {
                                ...error,
                                materialNames: error.materialIds.map(
                                    (materialId) =>
                                        materials.find(
                                            (material) => material.id === materialId,
                                        )?.name ?? "Okänt vax",
                                ),
                            }
                        }

                        return error
                    })()

                    const suggestedWeightText =
                        suggestedWeight === null
                            ? "–"
                            : suggestedWeight.toLocaleString("sv-SE", {
                                maximumFractionDigits: 2,
                            })

                    const actualWeight =
                        recipe.calculationMode === "perCandle"
                            ? Number(size.weightPerCandle)
                            : calculatedSizeWeight?.finishedWeightPerCandle ?? null

                    const fullContainerWeight = calculateSuggestedCandleWeight(
                        {
                            ...size,
                            fillPercentage: "100",
                        },
                        densities,
                        containerVolume,
                    )

                    const actualFillPercentage =
                        actualWeight !== null &&
                            Number.isFinite(actualWeight) &&
                            actualWeight > 0 &&
                            fullContainerWeight !== null
                            ? (actualWeight / fullContainerWeight) * 100
                            : null

                    const isManual =
                        recipe.calculationMode === "totalMass" &&
                        size.manualWeightTotalMode !== null

                    const isLocked =
                        recipe.calculationMode === "totalMass" &&
                        recipe.sizes.length === 1

                    const weightError = getSizeError(
                        recipe.calculationMode === "perCandle"
                            ? "weightPerCandle"
                            : "manualWeightTotalMode",
                    )

                    const isArchivedContainer =
                        container?.archived === true

                    return (
                        <SizeCard
                            key={size.id}
                            size={size}
                            sizeIndex={sizeIndex}
                            sizeCount={recipe.sizes.length}
                            calculationMode={recipe.calculationMode}
                            isOpen={isOpen}
                            isIncomplete={isSizeIncomplete(size)}
                            container={container}
                            availableContainers={availableContainers}
                            weight={weight}
                            calculatedSizeWeight={calculatedSizeWeight}
                            sizeShare={sizeShare}
                            suggestedWeightText={suggestedWeightText}
                            suggestedWeightError={suggestedWeightError}
                            actualFillPercentage={actualFillPercentage}
                            isManual={isManual}
                            isLocked={isLocked}
                            isArchivedContainer={isArchivedContainer}
                            weightError={weightError}
                            quantityError={getSizeError("quantity")}
                            containerError={getSizeError("containerId")}
                            fillPercentageError={getSizeError("fillPercentage")}
                            summary={getSizeSummary(size)}
                            onToggle={toggleSize}
                            onRemove={requestRemoveSize}
                            onUpdateSize={updateSize}
                            onUpdateWeight={updateWeight}
                            formatAmount={formatAmount}
                        />
                    )
                })}
            </div>

            {/* Lägg till storlek */}
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                <button
                    type="button"
                    onClick={addSize}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-accent-light px-4 text-sm font-semibold text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <Plus size={18} />
                    Lägg till ljusstorlek
                </button>

                {recipe.sizes.length === 1 && (
                    <p className="hidden text-xs text-muted lg:block">
                        Ett recept måste ha minst en ljusstorlek, därför kan
                        den sista inte tas bort.
                    </p>
                )}
            </div>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    )
}

export default SizesSection
