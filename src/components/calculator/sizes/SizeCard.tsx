import {
    ChevronDown,
    Info,
    Trash2,
} from "lucide-react"
import { Link } from "react-router-dom"
import Button from "../../ui/Button"
import FormField from "../../ui/FormField"
import SizeField from "./SizeField"
import type { CandleSize } from "../../../types/recipe.types"
import type { SuggestedCandleWeightResult } from "../../../utils/calculations/calculateSuggestedCandleWeight"

interface SizeContainer {
    id: string
    name: string
    volume: number | null
    archived: boolean
}

interface CalculatedSizeWeight {
    sizeId: string
    finishedWeightPerCandle: number
    finishedWeightTotal: number
}

type SuggestedWeightError = Extract<
    SuggestedCandleWeightResult,
    { weight: null }
>["error"] & {
    materialNames?: string[]
}

interface SizeCardProps {
    size: CandleSize
    sizeIndex: number
    sizeCount: number
    calculationMode: "perCandle" | "totalMass"
    isOpen: boolean
    isIncomplete: boolean
    container?: SizeContainer
    availableContainers: SizeContainer[]
    weight: string
    calculatedSizeWeight: CalculatedSizeWeight | null
    sizeShare: number | null
    suggestedWeightText: string
    suggestedWeightError: SuggestedWeightError | null
    actualFillPercentage: number | null
    isManual: boolean
    isLocked: boolean
    isArchivedContainer: boolean
    weightError?: string
    quantityError?: string
    containerError?: string
    fillPercentageError?: string
    summary: string
    onToggle: (sizeId: string) => void
    onRemove: (size: CandleSize) => void
    onUpdateSize: (
        sizeId: string,
        changes: Partial<CandleSize>,
    ) => void
    onUpdateWeight: (sizeId: string, value: string) => void
    formatAmount: (value: number | null | undefined) => string
}

function SizeCard({
    size,
    sizeCount,
    calculationMode,
    isOpen,
    isIncomplete,
    container,
    availableContainers,
    weight,
    calculatedSizeWeight,
    sizeShare,
    suggestedWeightText,
    suggestedWeightError,
    actualFillPercentage,
    isManual,
    isLocked,
    isArchivedContainer,
    weightError,
    quantityError,
    containerError,
    fillPercentageError,
    summary,
    onToggle,
    onRemove,
    onUpdateSize,
    onUpdateWeight,
    formatAmount,
}: SizeCardProps) {
    return (
        <article className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4">
            {/* Mobilrubrik */}
            <button
                type="button"
                onClick={() => onToggle(size.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 text-left lg:hidden"
            >
                <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold text-foreground">
                            {size.name}
                        </span>
                        {isIncomplete && (
                            <span className="rounded-full border border-dashed border-accent-light px-2 py-0.5 text-[10px] text-accent">
                                Ej påbörjad
                            </span>
                        )}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                        {summary}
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

                {isIncomplete && (
                    <span className="rounded-full border border-dashed border-accent-light px-3 py-1 text-xs text-accent">
                        Ej påbörjad
                    </span>
                )}

                <button
                    type="button"
                    onClick={() => onRemove(size)}
                    disabled={sizeCount === 1}
                    title={
                        sizeCount === 1
                            ? "Den sista ljusstorleken kan inte tas bort"
                            : `Ta bort ${size.name}`
                    }
                    aria-label={
                        sizeCount === 1
                            ? "Den sista ljusstorleken kan inte tas bort"
                            : `Ta bort ${size.name}`
                    }
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition hover:border-accent-light hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-surface"
                >
                    <Trash2 size={17} aria-hidden="true" />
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
                                onUpdateSize(size.id, {
                                    name: event.target.value,
                                })
                            }
                            className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                        />
                    </FormField>

                    <SizeField
                        label="Antal ljus"
                        id={`size-quantity-${size.id}`}
                        value={size.quantity}
                        onChange={(value) =>
                            onUpdateSize(size.id, {
                                quantity: value,
                            })
                        }
                        unit="st"
                        type="number"
                        required
                        error={quantityError}
                    />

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
                                    aria-invalid={Boolean(containerError)}
                                    aria-describedby={
                                        containerError
                                            ? `size-container-${size.id}-error`
                                            : undefined
                                    }
                                    onChange={(event) =>
                                        onUpdateSize(size.id, {
                                            containerId:
                                                event.target.value || null,
                                        })
                                    }
                                    className={`min-h-11 w-full appearance-none rounded-xl border bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:ring-1 ${containerError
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

                            {containerError && (
                                <p
                                    id={`size-container-${size.id}-error`}
                                    role="alert"
                                    className="text-xs font-semibold text-danger"
                                >
                                    {containerError}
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
                                    <Link
                                        to="/materials"
                                        className="text-xs font-semibold text-accent underline underline-offset-2"
                                    >
                                        Till materialregistret
                                    </Link>
                                </>
                            ) : (
                                <span className="text-sm text-muted">
                                    Välj behållare först
                                </span>
                            )}
                        </div>
                    </div>

                    <SizeField
                        label="Fyllnadsgrad"
                        id={`size-fill-${size.id}`}
                        value={size.fillPercentage}
                        onChange={(value) =>
                            onUpdateSize(size.id, {
                                fillPercentage: value,
                            })
                        }
                        unit="%"
                        type="number"
                        required
                        error={fillPercentageError}
                    />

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
                                    aria-describedby={[
                                        weightError &&
                                        `size-weight-${size.id}-error`,
                                        isLocked &&
                                        `size-weight-${size.id}-locked-mobile`,
                                        isLocked &&
                                        `size-weight-${size.id}-locked-desktop`,
                                    ]
                                        .filter(Boolean)
                                        .join(" ") || undefined}
                                    onChange={(event) =>
                                        onUpdateWeight(
                                            size.id,
                                            event.target.value,
                                        )
                                    }
                                    className={`min-h-11 w-full appearance-none rounded-xl border bg-surface px-3 py-2 pr-9 text-sm text-foreground outline-none focus:ring-1 disabled:cursor-not-allowed disabled:border-dashed disabled:border-accent-light disabled:bg-icon-default-bg disabled:text-muted disabled:opacity-100 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${weightError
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

                            {isLocked && (
                                <>
                                    {/* Fullständig förklaring på mobil */}
                                    <div
                                        id={`size-weight-${size.id}-locked-mobile`}
                                        className="flex items-start gap-1.5 text-xs leading-relaxed text-muted lg:hidden"
                                    >
                                        <Info
                                            size={14}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <span>
                                            Vikten beräknas automatiskt utifrån
                                            den totala ljusmassan eftersom
                                            receptet bara har en storlek.
                                        </span>
                                    </div>

                                    {/* Kort förklaring på desktop */}
                                    <p
                                        id={`size-weight-${size.id}-locked-desktop`}
                                        className="hidden text-xs text-muted lg:block"
                                    >
                                        Beräknas från totalmängden
                                    </p>
                                </>
                            )}
                        </div>
                    </FormField>
                </div>

                <div className="flex flex-col gap-2 border-t border-border pt-3 text-[13px] text-status-pending-text">
                    {calculationMode === "perCandle" ? (
                        <>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                    Föreslagen vikt: {suggestedWeightText} g per ljus
                                </span>
                            </div>

                            {suggestedWeightError && (
                                <p
                                    role="status"
                                    className="rounded-xl border border-accent-light bg-status-draft-bg p-3 text-xs leading-relaxed text-status-pending-text"
                                >
                                    Viktförslag kan inte beräknas. Kontrollera dina ingredienser och materialuppgifter.
                                </p>
                            )}
                        </>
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
                                            onUpdateSize(size.id, {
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
                        onClick={() => onRemove(size)}
                        disabled={sizeCount === 1}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-transparent px-4 text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                        <Trash2
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                        Ta bort storleken
                    </button>
                    {sizeCount === 1 && (
                        <p className="mt-2 text-center text-xs text-muted">
                            Ett recept måste ha minst en
                            ljusstorlek.
                        </p>
                    )}
                </div>
            </div>
        </article>
    )
}

export default SizeCard
