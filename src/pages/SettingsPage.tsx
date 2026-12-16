import { useEffect, useMemo, useState } from "react"
import { Archive, Droplet, Info, Tag } from "lucide-react"
import PageHeader from "../components/ui/PageHeader"
import Card from "../components/ui/Card"
import ErrorState from "../components/ui/ErrorState"
import FragranceSettings from "../components/settings/FragranceSettings"
import WaxDistributionSettings from "../components/settings/WaxDistributionSettings"
import CandleSettings from "../components/settings/CandleSettings"
import PricingSettings from "../components/settings/PricingSettings"
import VatSettings from "../components/settings/VatSettings"
import SettingsSaveBar from "../components/settings/SettingsSaveBar"
import type { WaxRow } from "../components/settings/WaxDistributionSettings"
import useSettings from "../hooks/settings/useSettings"
import useSettingWaxRatios from "../hooks/settings/useSettingWaxRatios"
import useSettingsMutations from "../hooks/settings/useSettingsMutations"
import useMaterials from "../hooks/materials/useMaterials"
import type { PricingMethod } from "../types/settings.types"

type SettingsFormValues = {
    default_fragrance_percentage: string
    default_fill_percentage: string
    pricing_method: PricingMethod
    default_markup: string
    default_margin: string
    default_vat: string
}

const inputClass =
    "min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"

function parseNumber(value: string): number {
    return Number(value.trim().replace(",", "."))
}

function isValidNumber(
    value: string,
    min: number,
    max: number,
    maxExclusive = false
): boolean {
    if (value.trim() === "") return false

    const number = parseNumber(value)

    if (!Number.isFinite(number)) return false
    if (number < min) return false

    return maxExclusive ? number < max : number <= max
}

function formatPrice(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)
}

function SettingsPage() {
    const {
        data: settings,
        isLoading: isLoadingSettings,
        isError: isSettingsError,
        isFetching: isFetchingSettings,
        refetch: refetchSettings,
    } = useSettings()

    const {
        data: waxRatios = [],
        isLoading: isLoadingWaxRatios,
        isError: isWaxRatiosError,
        isFetching: isFetchingWaxRatios,
        refetch: refetchWaxRatios,
    } = useSettingWaxRatios()

    const {
        data: materials = [],
        isLoading: isLoadingMaterials,
        isError: isMaterialsError,
        isFetching: isFetchingMaterials,
        refetch: refetchMaterials,
    } = useMaterials()

    const {
        updateSettingsMutation,
        saveSettingWaxRatiosMutation,
    } = useSettingsMutations()

    const [formValues, setFormValues] =
        useState<SettingsFormValues | null>(null)
    const [waxRows, setWaxRows] = useState<WaxRow[]>([])
    const [saveError, setSaveError] = useState("")
    const [hasSaved, setHasSaved] = useState(false)

    useEffect(() => {
        if (!settings) return

        setFormValues({
            default_fragrance_percentage: String(
                settings.default_fragrance_percentage
            ),
            default_fill_percentage: String(
                settings.default_fill_percentage
            ),
            pricing_method: settings.pricing_method as PricingMethod,
            default_markup: String(settings.default_markup),
            default_margin: String(settings.default_margin),
            default_vat: String(settings.default_vat),
        })

        setWaxRows(
            waxRatios.map((ratio) => ({
                wax_material_id: ratio.wax_material_id,
                percentage: String(ratio.percentage),
            }))
        )

        setHasSaved(false)
    }, [settings, waxRatios])

    const isLoading =
        isLoadingSettings ||
        isLoadingWaxRatios ||
        isLoadingMaterials

    const hasError =
        isSettingsError ||
        isWaxRatiosError ||
        isMaterialsError

    const isFetching =
        isFetchingSettings ||
        isFetchingWaxRatios ||
        isFetchingMaterials

    const activeWaxes = materials.filter(
        (material) =>
            material.type === "wax" &&
            !material.is_archived
    )

    const waxById = useMemo(
        () => new Map(materials.map((material) => [material.id, material])),
        [materials]
    )

    const waxTotal = waxRows.reduce((total, row) => {
        const percentage = parseNumber(row.percentage)

        return total + (
            Number.isFinite(percentage) ? percentage : 0
        )
    }, 0)

    const archivedWaxExists = waxRows.some((row) => {
        const material = waxById.get(row.wax_material_id)

        return (
            !material ||
            material.type !== "wax" ||
            material.is_archived
        )
    })

    const waxIds = waxRows.map((row) => row.wax_material_id)

    const hasDuplicateWaxes = waxIds.some(
        (id, index) =>
            id !== "" &&
            waxIds.indexOf(id) !== index
    )

    const waxRowsValid = waxRows.length > 0 && waxRows.every((row) => {
        return (
            row.wax_material_id !== "" &&
            isValidNumber(row.percentage, 0, 100)
        )
    })

    const waxDistributionValid =
        waxRowsValid &&
        !archivedWaxExists &&
        !hasDuplicateWaxes &&
        Math.abs(waxTotal - 100) < 0.000001

    const pricingValuesValid = formValues !== null && (
        isValidNumber(formValues.default_markup, 0, Infinity) &&
        isValidNumber(formValues.default_margin, 0, 100, true)
    )

    const formValid = formValues !== null && (
        isValidNumber(
            formValues.default_fragrance_percentage,
            0,
            100
        ) &&
        isValidNumber(
            formValues.default_fill_percentage,
            1,
            100
        ) &&
        pricingValuesValid &&
        isValidNumber(formValues.default_vat, 0, 100) &&
        waxDistributionValid
    )

    const isSaving =
        updateSettingsMutation.isPending ||
        saveSettingWaxRatiosMutation.isPending

    const isDirty = useMemo(() => {
        if (!settings || !formValues) return false

        const settingsChanged =
            parseNumber(formValues.default_fragrance_percentage) !==
            settings.default_fragrance_percentage ||
            parseNumber(formValues.default_fill_percentage) !==
            settings.default_fill_percentage ||
            formValues.pricing_method !== settings.pricing_method ||
            parseNumber(formValues.default_markup) !== settings.default_markup ||
            parseNumber(formValues.default_margin) !== settings.default_margin ||
            parseNumber(formValues.default_vat) !== settings.default_vat

        const ratiosChanged =
            waxRows.length !== waxRatios.length ||
            waxRows.some((row, index) => {
                const original = waxRatios[index]

                return (
                    !original ||
                    row.wax_material_id !== original.wax_material_id ||
                    parseNumber(row.percentage) !== original.percentage
                )
            })

        return settingsChanged || ratiosChanged
    }, [settings, formValues, waxRows, waxRatios])

    const updateField = <K extends keyof SettingsFormValues>(
        field: K,
        value: SettingsFormValues[K]
    ) => {
        setFormValues((current) =>
            current
                ? { ...current, [field]: value }
                : current
        )
        setHasSaved(false)
        setSaveError("")
    }

    const updateWaxRow = (
        index: number,
        field: keyof WaxRow,
        value: string
    ) => {
        setWaxRows((current) =>
            current.map((row, rowIndex) =>
                rowIndex === index
                    ? { ...row, [field]: value }
                    : row
            )
        )
        setHasSaved(false)
        setSaveError("")
    }

    const addWaxRow = () => {
        const availableWax = activeWaxes.find(
            (wax) =>
                !waxRows.some(
                    (row) => row.wax_material_id === wax.id
                )
        )

        if (!availableWax) return

        setWaxRows((current) => [
            ...current,
            {
                wax_material_id: availableWax.id,
                percentage: "0",
            },
        ])

        setHasSaved(false)
        setSaveError("")
    }

    const removeWaxRow = (index: number) => {
        setWaxRows((current) =>
            current.filter((_, rowIndex) => rowIndex !== index)
        )
        setHasSaved(false)
        setSaveError("")
    }

    const handleRetry = () => {
        void refetchSettings()
        void refetchWaxRatios()
        void refetchMaterials()
    }

    const handleSave = async () => {
        if (!settings || !formValues || !formValid || !isDirty) return

        setSaveError("")
        setHasSaved(false)

        try {
            await updateSettingsMutation.mutateAsync({
                id: settings.id,
                updates: {
                    default_fragrance_percentage: parseNumber(
                        formValues.default_fragrance_percentage
                    ),
                    default_fill_percentage: parseNumber(
                        formValues.default_fill_percentage
                    ),
                    pricing_method: formValues.pricing_method,
                    default_markup: parseNumber(formValues.default_markup),
                    default_margin: parseNumber(formValues.default_margin),
                    default_vat: parseNumber(formValues.default_vat),
                },
            })

            await saveSettingWaxRatiosMutation.mutateAsync(
                waxRows.map((row, index) => ({
                    wax_material_id: row.wax_material_id,
                    percentage: parseNumber(row.percentage),
                    sort_order: index,
                }))
            )

            setHasSaved(true)
        } catch {
            setSaveError(
                "Inställningarna kunde inte sparas. Kontrollera anslutningen och försök igen."
            )
        }
    }

    if (isLoading || !formValues) {
        return (
            <section>
                <PageHeader
                    title="Inställningar"
                    description="Anpassa standardvärden för dina ljusrecept."
                />

                <Card>
                    <p className="text-sm text-muted">
                        Hämtar inställningar…
                    </p>
                </Card>
            </section>
        )
    }

    if (hasError || !settings) {
        return (
            <section>
                <PageHeader
                    title="Inställningar"
                    description="Anpassa standardvärden för dina ljusrecept."
                />

                <Card className="overflow-hidden !p-0">
                    <ErrorState
                        message="Inställningarna kunde inte hämtas. Kontrollera anslutningen och försök igen."
                        onRetry={handleRetry}
                        isRetrying={isFetching}
                    />
                </Card>
            </section>
        )
    }

    return (
        <section className="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-20">
            <header className="mb-0">
                <h1 className="text-[26px] font-bold leading-tight text-foreground sm:text-[30px]">
                    Inställningar
                </h1>

                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                    Anpassa standardvärden för dina ljusrecept.
                </p>
            </header>

            <div className="flex items-start gap-2.5 rounded-[14px] border border-border bg-icon-surface px-4 py-3 text-sm text-status-pending-text">
                <Info
                    size={18}
                    strokeWidth={1.8}
                    className="mt-px shrink-0 text-accent"
                    aria-hidden="true"
                />

                <span>
                    Ändringar här gäller bara <b>nya</b> recept. Redan sparade
                    recept behåller sina egna värden, och i varje recept kan
                    du ändra värdena utan att påverka inställningarna.
                </span>
            </div>

            <Card className="!rounded-[20px] !p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] sm:!p-6">
                <div className="mb-[18px] flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-icon-surface text-accent">
                        <Droplet
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold leading-tight text-foreground">
                            Doft och ingredienser
                        </h2>

                        <p className="mt-1 text-sm leading-relaxed text-muted">
                            Doftprocent och vaxblandning som nya recept börjar med.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-[18px]">
                    <FragranceSettings
                        value={formValues.default_fragrance_percentage}
                        onChange={(value) =>
                            updateField("default_fragrance_percentage", value)
                        }
                        inputClass={inputClass}
                    />

                    <WaxDistributionSettings
                        waxRows={waxRows}
                        activeWaxes={activeWaxes}
                        materials={materials}
                        waxTotal={waxTotal}
                        waxDistributionValid={waxDistributionValid}
                        hasDuplicateWaxes={hasDuplicateWaxes}
                        inputClass={inputClass}
                        onUpdateWaxRow={updateWaxRow}
                        onAddWaxRow={addWaxRow}
                        onRemoveWaxRow={removeWaxRow}
                    />
                </div>
            </Card>

            <Card className="!rounded-[20px] !p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] sm:!p-6">
                <div className="mb-[18px] flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-icon-surface text-accent">
                        <Archive
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold leading-tight text-foreground">
                            Ljusinställningar
                        </h2>

                        <p className="mt-1 text-sm leading-relaxed text-muted">
                            Hur mycket av behållarens volym som fylls med ljusmassa.
                        </p>
                    </div>
                </div>

                <CandleSettings
                    value={formValues.default_fill_percentage}
                    onChange={(value) =>
                        updateField("default_fill_percentage", value)
                    }
                    inputClass={inputClass}
                    isValidNumber={isValidNumber}
                    parseNumber={parseNumber}
                    formatPrice={formatPrice}
                />
            </Card>

            <Card className="!rounded-[20px] !p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] sm:!p-6">
                <div className="mb-[18px] flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-icon-surface text-accent">
                        <Tag
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold leading-tight text-foreground">
                            Kostnader och priser
                        </h2>

                        <p className="mt-1 text-sm leading-relaxed text-muted">
                            Bestäm hur rekommenderade försäljningspriser ska beräknas.
                        </p>
                    </div>
                </div>

                <PricingSettings
                    pricingMethod={formValues.pricing_method}
                    markup={formValues.default_markup}
                    margin={formValues.default_margin}
                    inputClass={inputClass}
                    onPricingMethodChange={(value) =>
                        updateField("pricing_method", value)
                    }
                    onMarkupChange={(value) =>
                        updateField("default_markup", value)
                    }
                    onMarginChange={(value) =>
                        updateField("default_margin", value)
                    }
                    parseNumber={parseNumber}
                    formatPrice={formatPrice}
                />
            </Card>

            <Card className="!rounded-[20px] !p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] sm:!p-6">
                <VatSettings
                    value={formValues.default_vat}
                    onChange={(value) =>
                        updateField("default_vat", value)
                    }
                    inputClass={inputClass}
                    isValidNumber={isValidNumber}
                />
            </Card>

            <SettingsSaveBar
                saveError={saveError}
                hasSaved={hasSaved}
                isDirty={isDirty}
                isValid={formValid}
                isSaving={isSaving}
                onSave={() => void handleSave()}
            />
        </section>
    )
}

export default SettingsPage
