import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Archive, Droplet, Info, Tag } from "lucide-react"
import PageHeader from "../components/ui/PageHeader"
import Card from "../components/ui/Card"
import ErrorState from "../components/ui/ErrorState"
import UnsavedChangesModal from "../components/ui/UnsavedChangesModal"
import FragranceSettings from "../components/settings/FragranceSettings"
import WaxDistributionSettings from "../components/settings/WaxDistributionSettings"
import CandleSettings from "../components/settings/CandleSettings"
import PricingSettings from "../components/settings/PricingSettings"
import VatSettings from "../components/settings/VatSettings"
import SettingsSaveBar from "../components/settings/SettingsSaveBar"
import useSettings from "../hooks/settings/useSettings"
import useSettingWaxRatios from "../hooks/settings/useSettingWaxRatios"
import useSettingsForm from "../hooks/settings/useSettingsForm"
import useMaterials from "../hooks/materials/useMaterials"

function formatPrice(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)
}

function SettingsPage() {
    const navigate = useNavigate()

    const [pendingNavigation, setPendingNavigation] =
        useState<string | null>(null)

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

    const {
        formValues,
        waxRows,
        waxTotal,
        waxDistributionValid,
        hasDuplicateWaxes,
        formValid,
        isDirty,
        isSaving,
        saveError,
        hasSaved,
        parseNumber,
        isValidNumber,
        updateField,
        updateWaxRow,
        addWaxRow,
        removeWaxRow,
        handleSave,
    } = useSettingsForm({
        settings,
        waxRatios,
        materials,
        activeWaxes,
    })

    useEffect(() => {
        if (!isDirty || isSaving) {
            return
        }

        const handleNavigationClick = (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return
            }

            const target = event.target

            if (!(target instanceof Element)) {
                return
            }

            const link = target.closest<HTMLAnchorElement>("a[href]")

            if (!link || link.target || link.hasAttribute("download")) {
                return
            }

            const destination = new URL(link.href, window.location.href)
            const current = new URL(window.location.href)

            if (
                destination.origin !== current.origin ||
                (destination.pathname === current.pathname &&
                    destination.search === current.search &&
                    destination.hash === current.hash)
            ) {
                return
            }

            event.preventDefault()

            setPendingNavigation(
                destination.pathname + destination.search + destination.hash
            )
        }

        document.addEventListener("click", handleNavigationClick, true)

        return () => {
            document.removeEventListener(
                "click",
                handleNavigationClick,
                true
            )
        }
    }, [isDirty, isSaving])

    const handleRetry = () => {
        void refetchSettings()
        void refetchWaxRatios()
        void refetchMaterials()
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
            <UnsavedChangesModal
                isOpen={pendingNavigation !== null}
                onStay={() => setPendingNavigation(null)}
                onLeave={() => {
                    if (pendingNavigation) {
                        navigate(pendingNavigation)
                        setPendingNavigation(null)
                    }
                }}
            />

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
                        inputClass="min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                    />

                    <WaxDistributionSettings
                        waxRows={waxRows}
                        activeWaxes={activeWaxes}
                        materials={materials}
                        waxTotal={waxTotal}
                        waxDistributionValid={waxDistributionValid}
                        hasDuplicateWaxes={hasDuplicateWaxes}
                        inputClass="min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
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
                    inputClass="min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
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
                    inputClass="min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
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
                    inputClass="min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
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
