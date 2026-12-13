import { useEffect, useRef, useState } from "react"
import type { SubmitEventHandler } from "react"
import {
    X,
    Info,
    CircleAlert,
    ChevronDown,
    Archive,
    RotateCcw,
    Trash2,
} from "lucide-react"
import Button from "../ui/Button"
import FormField from "../ui/FormField"
import {
    InfoBanner,
    MATERIAL_TYPES,
    getMissingInfo,
    getMissingInfoFullText,
    type MaterialListItem,
    type MissingInfoKey,
} from "./MaterialInfo"
import type {
    MaterialInsert,
    MaterialType,
    PurchaseUnit,
} from "../../types/material.types"

const MATERIAL_FORM_DRAFT_KEY = "material-register-form-draft"

interface MaterialFormDraft {
    materialId: string | null
    name: string
    purchasePrice: string
    purchaseQuantity: string
    density: string
    containerVolume: string
}

function isMaterialFormDraft(value: unknown): value is MaterialFormDraft {
    if (typeof value !== "object" || value === null) {
        return false
    }

    const draft = value as Record<string, unknown>

    return (
        (draft.materialId === null ||
            typeof draft.materialId === "string") &&
        typeof draft.name === "string" &&
        typeof draft.purchasePrice === "string" &&
        typeof draft.purchaseQuantity === "string" &&
        typeof draft.density === "string" &&
        typeof draft.containerVolume === "string"
    )
}

interface MaterialFormModalProps {
    isOpen: boolean
    material: MaterialListItem | null
    materialType: MaterialType
    onMaterialTypeChange: (type: MaterialType) => void
    purchaseUnit: PurchaseUnit
    onPurchaseUnitChange: (unit: PurchaseUnit) => void
    onSave: (values: MaterialInsert) => Promise<void>
    onArchive: () => void
    onRestore: () => void
    onDelete: () => void
    isActionLoading: boolean
    onClose: () => void
}

function MaterialFormModal({
    isOpen,
    material,
    materialType,
    onMaterialTypeChange,
    purchaseUnit,
    onPurchaseUnitChange,
    onSave,
    onArchive,
    onRestore,
    onDelete,
    isActionLoading,
    onClose,
}: MaterialFormModalProps) {
    const [name, setName] = useState("")
    const [purchasePrice, setPurchasePrice] = useState("")
    const [purchaseQuantity, setPurchaseQuantity] = useState("")
    const [density, setDensity] = useState("")
    const [containerVolume, setContainerVolume] = useState("")

    const [formError, setFormError] = useState<string | null>(null)
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [isSaving, setIsSaving] = useState(false)

    // Hindrar sparning av gamla fältvärden direkt efter att formuläret har initierats.
    const skipNextDraftSave = useRef(false)

    // Lås bakgrundens scroll när formuläret är öppet.
    useEffect(() => {
        if (!isOpen) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        return () => {
            document.body.style.overflow = previousOverflow
        }
    }, [isOpen])

    // Fyll formuläret med befintliga uppgifter eller återställ ett sparat utkast.
    useEffect(() => {
        if (!isOpen) return

        skipNextDraftSave.current = true

        let savedDraft: MaterialFormDraft | null = null

        try {
            const storedDraft = sessionStorage.getItem(
                MATERIAL_FORM_DRAFT_KEY
            )

            if (storedDraft) {
                const parsedDraft: unknown = JSON.parse(storedDraft)

                if (isMaterialFormDraft(parsedDraft)) {
                    savedDraft = parsedDraft
                } else {
                    sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY)
                }
            }
        } catch {
            sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY)
        }

        const currentMaterialId = material?.id ?? null

        // Återställ endast ett utkast som tillhör samma material.
        if (
            savedDraft &&
            savedDraft.materialId === currentMaterialId
        ) {
            setName(savedDraft.name)
            setPurchasePrice(savedDraft.purchasePrice)
            setPurchaseQuantity(savedDraft.purchaseQuantity)
            setDensity(savedDraft.density)
            setContainerVolume(savedDraft.containerVolume)
        } else {
            setName(material?.name ?? "")

            setPurchasePrice(
                material?.purchasePrice == null
                    ? ""
                    : String(material.purchasePrice)
            )

            setPurchaseQuantity(
                material?.purchaseQuantity == null
                    ? ""
                    : String(material.purchaseQuantity)
            )

            setDensity(
                material?.density == null
                    ? ""
                    : String(material.density)
            )

            setContainerVolume(
                material?.containerVolume == null
                    ? ""
                    : String(material.containerVolume)
            )
        }

        setFormError(null)
        setFieldErrors({})
    }, [isOpen, material?.id])

    // Spara formulärfälten löpande i den aktuella webbläsarfliken.
    useEffect(() => {
        if (!isOpen) return

        if (skipNextDraftSave.current) {
            skipNextDraftSave.current = false
            return
        }

        const draft: MaterialFormDraft = {
            materialId: material?.id ?? null,
            name,
            purchasePrice,
            purchaseQuantity,
            density,
            containerVolume,
        }

        try {
            sessionStorage.setItem(
                MATERIAL_FORM_DRAFT_KEY,
                JSON.stringify(draft)
            )
        } catch (error) {
            console.error("Kunde inte spara formulärutkast:", error)
        }
    }, [
        isOpen,
        material?.id,
        name,
        purchasePrice,
        purchaseQuantity,
        density,
        containerVolume,
    ])

    if (!isOpen) return null

    const isEditing = material !== null
    const isArchived = material?.isArchived ?? false
    const isBusy = isSaving || isActionLoading

    const usesDensity = ["wax", "fragrance", "dye"].includes(materialType)
    const usesContainerVolume = materialType === "container"
    const usesFixedUnit = ["wick", "container"].includes(materialType)

    const materialForMissingInfo = material
        ? { ...material, type: materialType }
        : null

    const missingInfo = materialForMissingInfo
        ? getMissingInfo(materialForMissingInfo)
        : []

    const missingKeys = new Set<MissingInfoKey>(
        missingInfo.map((item) => item.key)
    )

    const isMissing = (key: MissingInfoKey) => missingKeys.has(key)

    const unitLabel = usesFixedUnit
        ? "styck"
        : purchaseUnit === "ml"
            ? "milliliter"
            : "gram"

    const parsedPrice =
        purchasePrice.trim() === "" ? null : Number(purchasePrice)

    const parsedQuantity =
        purchaseQuantity.trim() === "" ? null : Number(purchaseQuantity)

    const unitCost =
        parsedPrice !== null &&
            parsedQuantity !== null &&
            Number.isFinite(parsedPrice) &&
            Number.isFinite(parsedQuantity) &&
            parsedPrice >= 0 &&
            parsedQuantity > 0
            ? parsedPrice / parsedQuantity
            : null

    const formatCurrency = (value: number) =>
        `${value.toLocaleString("sv-SE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
        })} kr`

    const hasMissingCostInfo =
        missingKeys.has("price") || missingKeys.has("quantity")

    const hasMissingVolumeInfo =
        missingKeys.has("density") || missingKeys.has("volume")

    const fieldClass = (missing: boolean, hasError = false) =>
        `min-h-12 w-full rounded-xl border ${missing || hasError
            ? "border-danger-border"
            : "border-border"
        } bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20`

    const selectClass = () =>
        "min-h-12 w-full appearance-none rounded-xl border border-border bg-surface px-4 py-2.5 pr-10 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"

    // Rensa utkastet när användaren uttryckligen stänger formuläret.
    const handleClose = () => {
        sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY)
        onClose()
    }

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault()

        setFormError(null)
        setFieldErrors({})

        const errors: Record<string, string> = {}

        if (!name.trim()) {
            errors.name = "Ange ett materialnamn."
        }

        const priceIsEmpty = purchasePrice.trim() === ""
        const quantityIsEmpty = purchaseQuantity.trim() === ""

        if (priceIsEmpty !== quantityIsEmpty) {
            errors.purchase =
                "Fyll i både inköpspris och inköpt mängd, eller lämna båda tomma."
        }

        if (!priceIsEmpty) {
            const price = Number(purchasePrice)

            if (!Number.isFinite(price) || price < 0) {
                errors.price =
                    "Ange ett giltigt pris som är noll eller högre."
            }
        }

        if (!quantityIsEmpty) {
            const quantity = Number(purchaseQuantity)

            if (!Number.isFinite(quantity) || quantity <= 0) {
                errors.quantity = "Ange en mängd som är större än noll."
            }
        }

        if (usesDensity && density.trim() !== "") {
            const value = Number(density)

            if (!Number.isFinite(value) || value <= 0) {
                errors.density = "Densiteten måste vara större än noll."
            }
        }

        if (usesContainerVolume && containerVolume.trim() !== "") {
            const value = Number(containerVolume)

            if (!Number.isFinite(value) || value <= 0) {
                errors.volume = "Volymen måste vara större än noll."
            }
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors)
            return
        }

        const priceValue = priceIsEmpty ? null : Number(purchasePrice)

        const quantityValue = quantityIsEmpty
            ? null
            : Number(purchaseQuantity)

        const densityValue =
            usesDensity && density.trim() !== ""
                ? Number(density)
                : null

        const volumeValue =
            usesContainerVolume && containerVolume.trim() !== ""
                ? Number(containerVolume)
                : null

        const values: MaterialInsert = {
            name: name.trim(),
            type: materialType,
            purchase_price: priceValue,
            purchase_quantity: quantityValue,
            purchase_unit: usesFixedUnit ? "pcs" : purchaseUnit,
            price_per_unit:
                priceValue !== null &&
                    quantityValue !== null &&
                    quantityValue > 0
                    ? priceValue / quantityValue
                    : null,
            density: densityValue,
            container_volume: volumeValue,
        }

        setIsSaving(true)

        try {
            await onSave(values)
            sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY)
            onClose()
        } catch (error) {
            console.error("Kunde inte spara material:", error)

            setFormError(
                error instanceof Error
                    ? error.message
                    : "Materialet kunde inte sparas. Försök igen."
            )
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/45 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !isBusy
                ) {
                    handleClose()
                }
            }}
        >
            <form
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="material-modal-title"
                className="flex max-h-[95vh] w-full max-w-[600px] flex-col overflow-hidden rounded-[20px] bg-surface shadow-xl"
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4 sm:px-6">
                    <div>
                        <h2
                            id="material-modal-title"
                            className="text-lg font-semibold text-foreground"
                        >
                            {isEditing
                                ? "Redigera material"
                                : "Lägg till material"}
                        </h2>

                        <p className="mt-1 text-sm text-muted">
                            Hantera materialets information och inköpsuppgifter.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isBusy}
                        aria-label="Stäng"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-icon-default-bg hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                {/* Formulärinnehåll */}
                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                    {formError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-danger-border bg-danger-bg p-3 text-sm text-danger"
                        >
                            {formError}
                        </div>
                    )}

                    {isEditing && (
                        <InfoBanner>
                            <Info
                                size={18}
                                className="mt-0.5 shrink-0 text-accent"
                                aria-hidden="true"
                            />

                            <div>
                                <p>
                                    Ändringar i materialregistret påverkar inte redan
                                    sparade recept. Recepten behåller de materialuppgifter
                                    som sparades när receptet skapades eller senast
                                    uppdaterades.
                                </p>

                                {isArchived && (
                                    <p className="mt-2 font-semibold">
                                        Materialet är arkiverat och kan inte väljas i nya recept.
                                    </p>
                                )}
                            </div>
                        </InfoBanner>
                    )}

                    {isEditing && missingInfo.length > 0 && (
                        <InfoBanner variant="warning">
                            <CircleAlert
                                size={18}
                                className="mt-0.5 shrink-0"
                                aria-hidden="true"
                            />

                            <p>
                                <span className="font-semibold">
                                    Uppgifter saknas:{" "}
                                    {getMissingInfoFullText(missingInfo)}.
                                </span>{" "}
                                {hasMissingCostInfo && hasMissingVolumeInfo
                                    ? "Recept som använder materialet kan få ofullständiga kostnader och volymberäkningar."
                                    : hasMissingCostInfo
                                        ? "Recept som använder materialet kan få ofullständiga kostnader."
                                        : "Volymberäkningar i recept kan bli otillgängliga eller ofullständiga."}
                            </p>
                        </InfoBanner>
                    )}

                    <p className="text-xs text-muted">
                        Fält med * är obligatoriska.
                    </p>

                    {/* Grundinformation */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                            Grundinformation
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                id="material-name"
                                label="Materialnamn"
                                required
                                className="sm:col-span-2"
                            >
                                <input
                                    id="material-name"
                                    type="text"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="Ange materialnamn"
                                    required
                                    aria-invalid={Boolean(fieldErrors.name)}
                                    className={fieldClass(
                                        false,
                                        Boolean(fieldErrors.name)
                                    )}
                                />

                                {fieldErrors.name && (
                                    <p className="text-xs text-danger">
                                        {fieldErrors.name}
                                    </p>
                                )}
                            </FormField>

                            <FormField
                                id="material-type"
                                label="Materialtyp"
                                required
                                className="sm:col-span-2"
                            >
                                <div className="relative">
                                    <select
                                        id="material-type"
                                        value={materialType}
                                        onChange={(event) =>
                                            onMaterialTypeChange(
                                                event.target.value as MaterialType
                                            )
                                        }
                                        className={selectClass()}
                                    >
                                        {MATERIAL_TYPES.map((type) => (
                                            <option
                                                key={type.value}
                                                value={type.value}
                                            >
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>

                                    <ChevronDown
                                        size={18}
                                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-accent"
                                        aria-hidden="true"
                                    />
                                </div>
                            </FormField>
                        </div>
                    </div>

                    {/* Inköpsuppgifter */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                            Inköpsuppgifter
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                id="material-price"
                                label="Inköpspris inkl. moms (kr)"
                            >
                                <input
                                    id="material-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={purchasePrice}
                                    onChange={(event) =>
                                        setPurchasePrice(event.target.value)
                                    }
                                    placeholder="Exempelvis 149"
                                    aria-invalid={Boolean(
                                        fieldErrors.price || fieldErrors.purchase
                                    )}
                                    className={fieldClass(
                                        isMissing("price"),
                                        Boolean(
                                            fieldErrors.price ||
                                            fieldErrors.purchase
                                        )
                                    )}
                                />

                                {fieldErrors.price && (
                                    <p className="text-xs text-danger">
                                        {fieldErrors.price}
                                    </p>
                                )}

                                <p className="text-xs leading-relaxed text-muted">
                                    Det senaste inköpet. Ett nytt inköp
                                    ersätter det tidigare. Lämna tomt om
                                    priset inte är känt.
                                </p>
                            </FormField>

                            <FormField
                                id="material-quantity"
                                label="Inköpt mängd"
                            >
                                <input
                                    id="material-quantity"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={purchaseQuantity}
                                    onChange={(event) =>
                                        setPurchaseQuantity(event.target.value)
                                    }
                                    placeholder="Exempelvis 1000"
                                    aria-invalid={Boolean(
                                        fieldErrors.quantity || fieldErrors.purchase
                                    )}
                                    className={fieldClass(
                                        isMissing("quantity"),
                                        Boolean(
                                            fieldErrors.quantity ||
                                            fieldErrors.purchase
                                        )
                                    )}
                                />

                                {fieldErrors.quantity && (
                                    <p className="text-xs text-danger">
                                        {fieldErrors.quantity}
                                    </p>
                                )}

                                {fieldErrors.purchase && (
                                    <p className="text-xs text-danger">
                                        {fieldErrors.purchase}
                                    </p>
                                )}
                            </FormField>

                            <FormField
                                id="material-unit"
                                label="Inköpsenhet"
                                required
                            >
                                {usesFixedUnit ? (
                                    <div
                                        id="material-unit"
                                        className="flex min-h-12 items-center rounded-xl border border-border bg-background px-4 text-sm text-foreground"
                                    >
                                        Styck (st)
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <select
                                            id="material-unit"
                                            value={purchaseUnit}
                                            onChange={(event) =>
                                                onPurchaseUnitChange(
                                                    event.target.value as PurchaseUnit
                                                )
                                            }
                                            className={selectClass()}
                                        >
                                            <option value="g">Gram (g)</option>
                                            <option value="ml">
                                                Milliliter (ml)
                                            </option>
                                        </select>

                                        <ChevronDown
                                            size={18}
                                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-accent"
                                            aria-hidden="true"
                                        />
                                    </div>
                                )}

                                <p className="text-xs leading-relaxed text-muted">
                                    {usesFixedUnit
                                        ? "Vekar och behållare räknas alltid i styck."
                                        : "Välj enheten som mängden köptes i."}
                                </p>
                            </FormField>
                        </div>
                    </div>

                    {/* Densitet */}
                    {usesDensity && (
                        <div>
                            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                                Volymberäkning
                            </p>

                            <FormField
                                id="material-density"
                                label="Densitet (g/ml)"
                            >
                                <input
                                    id="material-density"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={density}
                                    onChange={(event) =>
                                        setDensity(event.target.value)
                                    }
                                    placeholder="Exempelvis 0,9"
                                    aria-invalid={Boolean(fieldErrors.density)}
                                    className={fieldClass(
                                        isMissing("density"),
                                        Boolean(fieldErrors.density)
                                    )}
                                />

                                {fieldErrors.density && (
                                    <p className="text-xs text-danger">
                                        {fieldErrors.density}
                                    </p>
                                )}

                                <p className="text-xs leading-relaxed text-muted">
                                    Används för att räkna om mellan gram och
                                    milliliter. Lämna tomt om den inte är känd.
                                    Inget standardvärde används, och
                                    ml-beräkningar blir då inte tillgängliga
                                    i recepten.
                                </p>
                            </FormField>
                        </div>
                    )}

                    {/* Behållarvolym */}
                    {usesContainerVolume && (
                        <div>
                            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                                Behållaruppgifter
                            </p>

                            <FormField
                                id="material-volume"
                                label="Volym per behållare (ml)"
                            >
                                <input
                                    id="material-volume"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={containerVolume}
                                    onChange={(event) =>
                                        setContainerVolume(event.target.value)
                                    }
                                    placeholder="Exempelvis 180"
                                    aria-invalid={Boolean(fieldErrors.volume)}
                                    className={fieldClass(
                                        isMissing("volume"),
                                        Boolean(fieldErrors.volume)
                                    )}
                                />

                                {fieldErrors.volume && (
                                    <p className="text-xs text-danger">
                                        {fieldErrors.volume}
                                    </p>
                                )}

                                <p className="text-xs leading-relaxed text-muted">
                                    Hämtas automatiskt till receptkalkylatorn
                                    när behållaren väljs. Utan volym kan
                                    fyllnadsgrad, viktförslag och fördelning av
                                    total mängd inte räknas.
                                </p>
                            </FormField>
                        </div>
                    )}

                    {/* Kostnad */}
                    <div className="rounded-[14px] border border-border bg-icon-default-bg px-4 py-3.5">
                        <p className="text-sm font-semibold text-foreground">
                            Kostnad per {unitLabel} inkl. moms
                        </p>

                        <p className="mb-2 text-xs text-muted">
                            Räknas ut automatiskt
                        </p>

                        <p className="text-xl font-semibold tabular-nums text-foreground">
                            {unitCost !== null
                                ? formatCurrency(unitCost)
                                : "Pris saknas – kostnader blir ofullständiga"}
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex shrink-0 flex-col gap-2 border-t border-border px-4 py-3 sm:px-6 sm:py-3">
                    {isEditing && (
                        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
                            {isArchived ? (
                                <>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={onRestore}
                                        disabled={isBusy}
                                        className="!min-h-10 !px-3 !py-2 text-sm"
                                    >
                                        <RotateCcw
                                            size={15}
                                            className="mr-1.5"
                                            aria-hidden="true"
                                        />
                                        Återställ material
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={onDelete}
                                        disabled={isBusy}
                                        className="!min-h-10 !px-3 !py-2 text-sm"
                                    >
                                        <Trash2
                                            size={15}
                                            className="mr-1.5"
                                            aria-hidden="true"
                                        />
                                        Ta bort permanent
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={onArchive}
                                    disabled={isBusy}
                                    className="!min-h-10 !px-3 !py-2 text-sm"
                                >
                                    <Archive
                                        size={15}
                                        className="mr-1.5"
                                        aria-hidden="true"
                                    />
                                    Arkivera material
                                </Button>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleClose}
                            disabled={isBusy}
                            className="!min-h-10 !px-3 !py-2 text-sm"
                        >
                            Avbryt
                        </Button>

                        <Button
                            type="submit"
                            disabled={isBusy}
                            className="!min-h-10 !px-3 !py-2 text-sm"
                        >
                            {isSaving
                                ? "Sparar..."
                                : isEditing
                                    ? "Spara ändringar"
                                    : "Lägg till material"}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default MaterialFormModal
