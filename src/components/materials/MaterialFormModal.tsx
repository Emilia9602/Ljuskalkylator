import { useEffect, useRef, useState } from "react"
import type { SubmitEventHandler } from "react"
import {
    X,
    Info,
    CircleAlert,
} from "lucide-react"
import {
    InfoBanner,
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
import MaterialBasicInfo from "./material-form/MaterialBasicInfo"
import MaterialPurchaseInfo from "./material-form/MaterialPurchaseInfo"
import MaterialConversionInfo from "./material-form/MaterialConversionInfo"
import MaterialCostSummary from "./material-form/MaterialCostSummary"
import MaterialFormFooter from "./material-form/MaterialFormFooter"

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

function removeMaterialFormDraft() {
    try {
        sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY)
    } catch {
        // Formuläret ska fortfarande kunna stängas om lagring inte är tillgänglig.
    }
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
                    removeMaterialFormDraft()
                }
            }
        } catch {
            removeMaterialFormDraft()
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
        // Fyll bara formuläret när modalen öppnas eller ett annat material väljs,
        // så att inmatningen inte skrivs över när materialdatan hämtas om.
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
        })}\u00A0kr`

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
        removeMaterialFormDraft()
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
            removeMaterialFormDraft()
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

                    <MaterialBasicInfo
                        name={name}
                        onNameChange={setName}
                        materialType={materialType}
                        onMaterialTypeChange={onMaterialTypeChange}
                        fieldErrors={fieldErrors}
                        fieldClass={fieldClass}
                        selectClass={selectClass}
                    />

                    <MaterialPurchaseInfo
                        purchasePrice={purchasePrice}
                        onPurchasePriceChange={setPurchasePrice}
                        purchaseQuantity={purchaseQuantity}
                        onPurchaseQuantityChange={setPurchaseQuantity}
                        purchaseUnit={purchaseUnit}
                        onPurchaseUnitChange={onPurchaseUnitChange}
                        usesFixedUnit={usesFixedUnit}
                        isMissingPrice={isMissing("price")}
                        isMissingQuantity={isMissing("quantity")}
                        fieldErrors={fieldErrors}
                        fieldClass={fieldClass}
                        selectClass={selectClass}
                    />

                    <MaterialConversionInfo
                        usesDensity={usesDensity}
                        usesContainerVolume={usesContainerVolume}
                        density={density}
                        onDensityChange={setDensity}
                        containerVolume={containerVolume}
                        onContainerVolumeChange={setContainerVolume}
                        isMissingDensity={isMissing("density")}
                        isMissingVolume={isMissing("volume")}
                        fieldErrors={fieldErrors}
                        fieldClass={fieldClass}
                    />

                    <MaterialCostSummary
                        unitLabel={unitLabel}
                        unitCost={unitCost}
                        formatCurrency={formatCurrency}
                    />
                </div>

                <MaterialFormFooter
                    isEditing={isEditing}
                    isArchived={isArchived}
                    isBusy={isBusy}
                    isSaving={isSaving}
                    onArchive={onArchive}
                    onRestore={onRestore}
                    onDelete={onDelete}
                    onClose={handleClose}
                />
            </form>
        </div>
    )
}

export default MaterialFormModal