import { useState } from "react"
import {
    ChevronDown,
    Info,
    Plus,
    Trash2,
} from "lucide-react"
import Button from "../ui/Button"
import FormField from "../ui/FormField"
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert"
import { mockMaterials } from "../../data/mockMaterials"
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types"
import { calculateSuggestedCandleWeight } from "../../utils/calculations/calculateSuggestedCandleWeight"
import type { MaterialDensities } from "../../utils/calculations/calculatePartWaxWeights"
import { calculateSizeWeights } from "../../utils/calculations/calculateSizeWeights"
import type { RecipeValidationError } from "../../utils/validation/validateRecipe"

// Behållare hämtas från den gemensamma materiallistan
// och mappas till det format som komponenten använder.
const mockContainers = mockMaterials
    .filter((material) => material.type === "container")
    .map((material) => ({
        id: material.id,
        name: material.name,
        volume: material.container_volume,
        archived: material.is_archived,
    }))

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
    const availableContainers = mockContainers.filter(
        (container) => !container.archived,
    )

    const calculatedSizeWeights =
        recipe.calculationMode === "totalMass"
            ? calculateSizeWeights(recipe)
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

    // Sök bland alla behållare så att arkiverade behållare
    // fortfarande kan visas i redan sparade recept.
    const getContainer = (containerId: string | null) => {
        if (!containerId) return undefined

        return mockContainers.find(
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

    const renderField = (
        label: string,
        id: string,
        value: string,
        onChange: (value: string) => void,
        unit?: string,
        type: "text" | "number" = "text",
        disabled = false,
        required = false,
        error?: string,
    ) => (
        <FormField
            id={id}
            label={label}
            required={required}
        >
            <div className="flex flex-col gap-1.5">
                <div className="relative">
                    <input
                        id={id}
                        type={type}
                        inputMode={type === "number" ? "decimal" : undefined}
                        min={type === "number" ? 0 : undefined}
                        value={value}
                        disabled={disabled}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `${id}-error` : undefined}
                        onChange={(event) => onChange(event.target.value)}
                        className={`min-h-11 w-full appearance-none rounded-xl border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${error
                            ? "border-danger-border focus:border-danger focus:ring-danger"
                            : "border-border focus:border-accent focus:ring-accent"
                            }`}
                    />
                    {unit && (
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
                            {unit}
                        </span>
                    )}
                </div>

                {error && (
                    <p
                        id={`${id}-error`}
                        role="alert"
                        className="text-xs font-semibold text-danger"
                    >
                        {error}
                    </p>
                )}
            </div>
        </FormField>
    )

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
                            : "border-border bg-row-hover hover:border-accent-light hover:bg-[#F8F4EC]"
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
                            : "border-border bg-row-hover hover:border-accent-light hover:bg-[#F8F4EC]"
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
                <div className="flex flex-col gap-4">
                    <div className="max-w-[320px]">
                        {renderField(
                            "Total mängd ljusmassa",
                            "total-mass",
                            recipe.totalMass,
                            (value) => updateRecipe({ totalMass: value }),
                            "g",
                            "number",
                            false,
                            false,
                            getFieldError(["totalMass"]),
                        )}
                        <p className="mt-2 text-xs text-danger">*</p>
                    </div>

                    <p className="text-xs leading-relaxed text-muted">
                        Fördelas efter antal ljus, behållarvolym och fyllnadsgrad.
                        Ändrar du vikten per ljus för en storlek blir den manuell
                        och behåller sin vikt, medan övriga storlekar räknas om.
                    </p>

                    <div className="overflow-hidden rounded-xl border border-border">
                        <div className="grid grid-cols-4 gap-2 bg-row-hover px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-accent sm:text-[11px]">
                            <span>Storlek</span>
                            <span>Per ljus</span>
                            <span>Andel</span>
                            <span>Totalt</span>
                        </div>

                        {recipe.sizes.map((size) => {
                            const calculated = getCalculatedSizeWeight(size.id)

                            const share =
                                calculated && totalCalculatedWeight !== null &&
                                    totalCalculatedWeight > 0
                                    ? (calculated.finishedWeightTotal / totalCalculatedWeight) * 100
                                    : null

                            return (
                                <div
                                    key={size.id}
                                    className="grid grid-cols-4 gap-2 border-t border-icon-default-bg px-3 py-3 text-xs text-foreground sm:text-[13px]"
                                >
                                    <span className="min-w-0">
                                        <span className="block font-medium">
                                            {size.name}
                                        </span>
                                        <span className="text-[11px] text-muted">
                                            · {size.quantity || "–"} st
                                        </span>
                                    </span>

                                    <span>
                                        {formatAmount(calculated?.finishedWeightPerCandle)} g
                                    </span>

                                    <span>
                                        {formatAmount(share)} %
                                    </span>

                                    <span>
                                        {formatAmount(calculated?.finishedWeightTotal)} g
                                    </span>
                                </div>
                            )
                        })}

                        <div className="grid grid-cols-4 gap-2 border-t border-border bg-background px-3 py-3 text-xs font-semibold text-foreground">
                            <span>Summa</span>
                            <span>–</span>
                            <span>
                                {totalCalculatedWeight !== null
                                    ? formatAmount(
                                        (totalCalculatedWeight / totalCalculatedWeight) * 100,
                                    )
                                    : "–"} %
                            </span>
                            <span>{formatAmount(totalCalculatedWeight)} g</span>
                        </div>
                    </div>

                    <p className="text-xs text-muted">
                        Summa {formatAmount(totalCalculatedWeight)} g av{" "}
                        {formatAmount(validTotalMass)} g
                    </p>

                    {manualWeightDifference !== null && (
                        <>
                            {manualWeightDifference < -0.000001 && (
                                <span
                                    role="alert"
                                    className="inline-flex items-center rounded-full border border-danger bg-danger-bg px-3 py-1 text-xs font-semibold text-danger"
                                >
                                    Överskrider med {formatAmount(Math.abs(manualWeightDifference))} g
                                </span>
                            )}

                            {manualWeightDifference > 0.000001 && (
                                <span
                                    role="status"
                                    className="inline-flex items-center rounded-full border border-status-draft-border bg-status-draft-bg px-3 py-1 text-xs font-semibold text-status-draft"
                                >
                                    Återstår {formatAmount(manualWeightDifference)} g
                                </span>
                            )}
                        </>
                    )}
                </div>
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

                    const suggestedWeight =
                        recipe.calculationMode === "perCandle"
                            ? calculateSuggestedCandleWeight(size, densities)
                            : null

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
                        <article
                            key={size.id}
                            className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4"
                        >
                            {/* Mobilrubrik */}
                            <button
                                type="button"
                                onClick={() => toggleSize(size.id)}
                                aria-expanded={isOpen}
                                className="flex w-full items-center gap-3 text-left lg:hidden"
                            >
                                <span className="min-w-0 flex-1">
                                    <span className="flex flex-wrap items-center gap-2">
                                        <span className="text-[15px] font-semibold text-foreground">
                                            {size.name}
                                        </span>
                                        {isSizeIncomplete(size) && (
                                            <span className="rounded-full border border-dashed border-accent-light px-2 py-0.5 text-[10px] text-accent">
                                                Ej påbörjad
                                            </span>
                                        )}
                                    </span>
                                    <span className="mt-1 block text-xs text-muted">
                                        {getSizeSummary(size)}
                                    </span>
                                </span>

                                <ChevronDown
                                    size={20}
                                    className={`shrink-0 text-accent transition-transform ${isOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {/* Datorrubrik */}
                            <div className="hidden items-center gap-3 lg:flex">
                                <h3 className="flex-1 text-[15px] font-semibold text-foreground">
                                    {size.name}
                                </h3>

                                {isSizeIncomplete(size) && (
                                    <span className="rounded-full border border-dashed border-accent-light px-3 py-1 text-xs text-accent">
                                        Ej påbörjad
                                    </span>
                                )}

                                <button
                                    type="button"
                                    onClick={() => requestRemoveSize(size)}
                                    disabled={recipe.sizes.length === 1}
                                    title={
                                        recipe.sizes.length === 1
                                            ? "Den sista ljusstorleken kan inte tas bort"
                                            : `Ta bort ${size.name}`
                                    }
                                    aria-label={
                                        recipe.sizes.length === 1
                                            ? "Den sista ljusstorleken kan inte tas bort"
                                            : `Ta bort ${size.name}`
                                    }
                                    className="flex h-11 w-11 items-center justify-center rounded-xl text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent"
                                >
                                    <Trash2 size={19} />
                                </button>
                            </div>

                            {/* Innehåll */}
                            <div
                                className={`flex flex-col gap-3 lg:flex ${isOpen ? "flex" : "hidden"
                                    }`}
                            >
                                <div className="mb-3 rounded-xl border border-border bg-status-draft-bg p-3">
                                    <div className="flex items-start gap-2 text-[13px] leading-relaxed text-status-pending-text">
                                        <Info
                                            size={17}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <p>
                                            Ny storlek: fyllnadsgrad och
                                            doftprocent ({size.fragrancePercentage}
                                            %) hämtas från Inställningar. Ett
                                            lager, ”Helt ljus” 100 %, har
                                            skapats automatiskt.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
                                    <FormField
                                        id={`size-name-${size.id}`}
                                        label="Namn"
                                    >
                                        <input
                                            id={`size-name-${size.id}`}
                                            value={size.name}
                                            onChange={(event) =>
                                                updateSize(size.id, {
                                                    name: event.target.value,
                                                })
                                            }
                                            className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                                        />
                                    </FormField>

                                    {renderField(
                                        "Antal ljus",
                                        `size-quantity-${size.id}`,
                                        size.quantity,
                                        (value) =>
                                            updateSize(size.id, {
                                                quantity: value,
                                            }),
                                        "st",
                                        "number",
                                        false,
                                        true,
                                        getSizeError("quantity"),
                                    )}

                                    {/* Behållare */}
                                    <FormField
                                        id={`size-container-${size.id}`}
                                        label="Behållare"
                                        required
                                    >
                                        <div className="flex flex-col gap-1.5">
                                            <div className="relative">
                                                <select
                                                    id={`size-container-${size.id}`}
                                                    value={size.containerId ?? ""}
                                                    aria-invalid={Boolean(
                                                        getSizeError("containerId"),
                                                    )}
                                                    aria-describedby={
                                                        getSizeError("containerId")
                                                            ? `size-container-${size.id}-error`
                                                            : undefined
                                                    }
                                                    onChange={(event) =>
                                                        updateSize(size.id, {
                                                            containerId:
                                                                event.target.value || null,
                                                        })
                                                    }
                                                    className={`min-h-11 w-full appearance-none rounded-xl border bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:ring-1 ${getSizeError("containerId")
                                                        ? "border-danger-border focus:border-danger focus:ring-danger"
                                                        : "border-accent-light/50 focus:border-accent"
                                                        }`}
                                                >
                                                    <option value="">
                                                        Välj behållare…
                                                    </option>

                                                    {availableContainers.map((item) => (
                                                        <option
                                                            key={item.id}
                                                            value={item.id}
                                                        >
                                                            {item.name}
                                                        </option>
                                                    ))}

                                                    {isArchivedContainer && container && (
                                                        <option
                                                            value={container.id}
                                                            disabled
                                                        >
                                                            {container.name} (arkiverad)
                                                        </option>
                                                    )}
                                                </select>

                                                <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-accent">
                                                    <ChevronDown
                                                        size={16}
                                                        strokeWidth={1.8}
                                                    />
                                                </span>
                                            </div>

                                            {getSizeError("containerId") && (
                                                <p
                                                    id={`size-container-${size.id}-error`}
                                                    role="alert"
                                                    className="text-xs font-semibold text-danger"
                                                >
                                                    {getSizeError("containerId")}
                                                </p>
                                            )}

                                            {isArchivedContainer && (
                                                <p className="text-xs text-muted">
                                                    Den här behållaren är arkiverad
                                                    och kan inte väljas i nya recept.
                                                </p>
                                            )}
                                        </div>
                                    </FormField>

                                    <div className="flex flex-col gap-2">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-accent">
                                            Volym
                                        </span>
                                        <div className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-dashed border-accent-light bg-surface px-3">
                                            {container?.volume ? (
                                                <span className="text-sm font-medium text-foreground">
                                                    {container.volume} ml
                                                    <span className="ml-1 text-xs font-normal text-muted">
                                                        från behållaren
                                                    </span>
                                                </span>
                                            ) : container ? (
                                                <>
                                                    <span className="text-sm text-danger">
                                                        Volym saknas
                                                    </span>
                                                    <a
                                                        href="/material"
                                                        className="text-xs font-semibold text-accent underline underline-offset-2"
                                                    >
                                                        Till materialregistret
                                                    </a>
                                                </>
                                            ) : (
                                                <span className="text-sm text-muted">
                                                    Välj behållare först
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {renderField(
                                        "Fyllnadsgrad",
                                        `size-fill-${size.id}`,
                                        size.fillPercentage,
                                        (value) =>
                                            updateSize(size.id, {
                                                fillPercentage: value,
                                            }),
                                        "%",
                                        "number",
                                        false,
                                        true,
                                        getSizeError("fillPercentage"),
                                    )}

                                    <FormField
                                        id={`size-weight-${size.id}`}
                                        label="Vikt per ljus"
                                    >
                                        <div className="flex flex-col gap-1.5">
                                            <div className="relative">
                                                <input
                                                    id={`size-weight-${size.id}`}
                                                    type="number"
                                                    inputMode="decimal"
                                                    value={weight}
                                                    disabled={isLocked}
                                                    aria-invalid={Boolean(weightError)}
                                                    aria-describedby={
                                                        weightError
                                                            ? `size-weight-${size.id}-error`
                                                            : undefined
                                                    }
                                                    onChange={(event) =>
                                                        updateWeight(
                                                            size.id,
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={`min-h-11 w-full appearance-none rounded-xl border bg-surface px-3 py-2 pr-9 text-sm text-foreground outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${weightError
                                                        ? "border-danger-border focus:border-danger focus:ring-danger"
                                                        : "border-border focus:border-accent focus:ring-accent"
                                                        }`}
                                                />
                                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
                                                    g
                                                </span>
                                            </div>

                                            {weightError && (
                                                <p
                                                    id={`size-weight-${size.id}-error`}
                                                    role="alert"
                                                    className="text-xs font-semibold text-danger"
                                                >
                                                    {weightError}
                                                </p>
                                            )}
                                        </div>
                                    </FormField>

                                    {isLocked && (
                                        <p className="text-xs text-muted">
                                            Låst – med en storlek bestäms
                                            vikten av totalmängden.
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2 border-t border-border pt-3 text-[13px] text-status-pending-text">
                                    {recipe.calculationMode === "perCandle" ? (
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span>
                                                Föreslagen vikt: {suggestedWeightText} g per ljus
                                            </span>

                                            <Button
                                                variant="secondary"
                                                disabled={suggestedWeight === null}
                                                onClick={() => {
                                                    if (suggestedWeight === null) return

                                                    updateSize(size.id, {
                                                        weightPerCandle: String(suggestedWeight),
                                                    })
                                                }}
                                            >
                                                Använd förslaget
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span>
                                                Andel {formatAmount(sizeShare)} % av totalen · totalt{" "}
                                                {formatAmount(calculatedSizeWeight?.finishedWeightTotal)} g
                                            </span>

                                            {isManual && (
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full bg-status-pending-bg px-2 py-1 text-xs font-semibold">
                                                        Manuell
                                                    </span>
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() =>
                                                            updateSize(size.id, {
                                                                manualWeightTotalMode: null,
                                                            })
                                                        }
                                                    >
                                                        Återställ
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <span>
                                        Fyllnadsgrad: inställd{" "}
                                        {size.fillPercentage || "–"} % · faktisk{" "}
                                        {actualFillPercentage !== null
                                            ? `${formatAmount(actualFillPercentage)} %`
                                            : "–"}
                                    </span>
                                </div>

                                {/* Ta bort på mobil */}
                                <div className="lg:hidden">
                                    <button
                                        type="button"
                                        onClick={() => requestRemoveSize(size)}
                                        disabled={recipe.sizes.length === 1}
                                        className="min-h-11 w-full rounded-xl border border-dashed border-accent-light px-3 text-sm font-semibold text-danger disabled:cursor-not-allowed disabled:text-muted"
                                    >
                                        Ta bort storleken
                                    </button>
                                    {recipe.sizes.length === 1 && (
                                        <p className="mt-2 text-center text-xs text-muted">
                                            Ett recept måste ha minst en
                                            ljusstorlek.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </article>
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