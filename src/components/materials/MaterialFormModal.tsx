import { useEffect } from "react"
import { X, Info, CircleAlert, ChevronDown } from "lucide-react"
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
import type { MaterialType, PurchaseUnit } from "../../types/material.types"

interface MaterialFormModalProps {
    isOpen: boolean
    material: MaterialListItem | null
    materialType: MaterialType
    onMaterialTypeChange: (type: MaterialType) => void
    purchaseUnit: PurchaseUnit
    onPurchaseUnitChange: (unit: PurchaseUnit) => void
    onClose: () => void
}

function MaterialFormModal({
    isOpen,
    material,
    materialType,
    onMaterialTypeChange,
    purchaseUnit,
    onPurchaseUnitChange,
    onClose,
}: MaterialFormModalProps) {
    useEffect(() => {
        if (!isOpen) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        return () => {
            document.body.style.overflow = previousOverflow
        }
    }, [isOpen])

    if (!isOpen) return null

    const isEditing = material !== null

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

    const formatValue = (value: number | null | undefined) =>
        value === null || value === undefined ? "" : String(value)

    const purchasePrice = material?.purchasePrice ?? null
    const purchaseQuantity = material?.purchaseQuantity ?? null

    const unitCost =
        purchasePrice !== null &&
            purchaseQuantity !== null &&
            purchaseQuantity > 0
            ? purchasePrice / purchaseQuantity
            : null

    const unitLabel = usesFixedUnit
        ? "styck"
        : purchaseUnit === "ml"
            ? "milliliter"
            : "gram"

    const formatCurrency = (value: number) =>
        `${value.toLocaleString("sv-SE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
        })} kr`

    const hasMissingCostInfo =
        missingKeys.has("price") || missingKeys.has("quantity")

    const hasMissingVolumeInfo =
        missingKeys.has("density") || missingKeys.has("volume")

    const fieldClass = (missing: boolean) =>
        `min-h-12 w-full rounded-xl border ${missing ? "border-danger-border" : "border-border"
        } bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20`

    const selectClass = (missing = false) =>
        `min-h-12 w-full appearance-none rounded-xl border ${missing ? "border-danger-border" : "border-border"
        } bg-surface px-4 py-2.5 pr-10 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20`

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/45 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <section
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
                        onClick={onClose}
                        aria-label="Stäng"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-icon-default-bg hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                {/* Formulärinnehåll */}
                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                    {isEditing && (
                        <InfoBanner>
                            <Info
                                size={18}
                                className="mt-0.5 shrink-0 text-accent"
                                aria-hidden="true"
                            />

                            <div>
                                <p className="font-semibold">
                                    Användning av materialet
                                </p>

                                <p className="mt-1">
                                    Användning i recept och mallar visas här
                                    när kopplingarna finns tillgängliga.
                                    Ändringar av materialuppgifter uppdaterar
                                    inte automatiskt redan sparade recept.
                                </p>

                                {material.isArchived && (
                                    <p className="mt-2 font-semibold">
                                        Materialet är arkiverat och kan inte
                                        väljas i nya recept.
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
                                    defaultValue={material?.name ?? ""}
                                    placeholder="Ange materialnamn"
                                    className={fieldClass(false)}
                                />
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
                                    defaultValue={formatValue(
                                        material?.purchasePrice
                                    )}
                                    placeholder="Exempelvis 149"
                                    className={fieldClass(isMissing("price"))}
                                />

                                <p className="text-xs leading-relaxed text-muted">
                                    Det senaste inköpet. Ett nytt inköp
                                    ersätter det tidigare. Lämna tomt om
                                    priset inte är känt.
                                </p>
                            </FormField>

                            <FormField
                                id="material-quantity"
                                label="Inköpt mängd"
                                required
                            >
                                <input
                                    id="material-quantity"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    defaultValue={formatValue(
                                        material?.purchaseQuantity
                                    )}
                                    placeholder="Exempelvis 1000"
                                    className={fieldClass(
                                        isMissing("quantity")
                                    )}
                                />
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
                                    defaultValue={formatValue(
                                        material?.density
                                    )}
                                    placeholder="Exempelvis 0,9"
                                    className={fieldClass(
                                        isMissing("density")
                                    )}
                                />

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
                                    defaultValue={formatValue(
                                        material?.containerVolume
                                    )}
                                    placeholder="Exempelvis 180"
                                    className={fieldClass(
                                        isMissing("volume")
                                    )}
                                />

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

                    <InfoBanner>
                        <Info
                            size={18}
                            className="mt-0.5 shrink-0 text-accent"
                            aria-hidden="true"
                        />

                        <p>
                            Formuläret visar den planerade strukturen.
                            Sparande, arkivering och borttagning kopplas in i
                            nästa utvecklingssteg.
                        </p>
                    </InfoBanner>
                </div>

                {/* Footer */}
                <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-border px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                    <Button variant="secondary" onClick={onClose}>
                        Avbryt
                    </Button>

                    <Button disabled>
                        {isEditing ? "Spara ändringar" : "Lägg till material"}
                    </Button>
                </div>
            </section>
        </div>
    )
}

export default MaterialFormModal
