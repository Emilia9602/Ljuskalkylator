import { useState } from "react"
import { AlertCircle, Check, ChevronDown, Plus, Trash2 } from "lucide-react"
import type { Material } from "../../types/material.types"
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert"

export type WaxRow = {
    wax_material_id: string
    percentage: string
}

type WaxDistributionSettingsProps = {
    waxRows: WaxRow[]
    activeWaxes: Material[]
    materials: Material[]
    waxTotal: number
    waxDistributionValid: boolean
    hasDuplicateWaxes: boolean
    inputClass: string
    onUpdateWaxRow: (
        index: number,
        field: keyof WaxRow,
        value: string
    ) => void
    onAddWaxRow: () => void
    onRemoveWaxRow: (index: number) => void
}

function formatPercentage(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        maximumFractionDigits: 2,
    }).format(value)
}

function getTotalMessage(total: number): string {
    if (total < 100) {
        return `Summa ${formatPercentage(total)} % – ${formatPercentage(100 - total)} % kvar`
    }

    return `Summa ${formatPercentage(total)} % – ${formatPercentage(total - 100)} % för mycket`
}

function WaxDistributionSettings({
    waxRows,
    activeWaxes,
    materials,
    waxTotal,
    waxDistributionValid,
    hasDuplicateWaxes,
    inputClass,
    onUpdateWaxRow,
    onAddWaxRow,
    onRemoveWaxRow,
}: WaxDistributionSettingsProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null)

    const waxById = new Map(
        materials.map((material) => [material.id, material])
    )

    const hasValidTotal = Math.abs(waxTotal - 100) < 0.000001
    const hasNoActiveWaxes = activeWaxes.length === 0

    const availableWaxesToAdd = activeWaxes.filter(
        (wax) =>
            !waxRows.some((row) => row.wax_material_id === wax.id)
    )

    const hasNoAvailableWaxes = availableWaxesToAdd.length === 0

    const handleRemoveWax = (index: number) => {
        setModal({
            type: "confirm",
            title: "Ta bort vaxtyp?",
            message:
                "Är du säker på att du vill ta bort den här vaxtypen från standardfördelningen?",
            confirmText: "Ta bort",
            confirmVariant: "destructive",
            onConfirm: () => {
                onRemoveWaxRow(index)
                setModal(null)
            },
        })
    }

    return (
        <>
            <div className="flex flex-col gap-[10px] border-t border-border-soft pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Standardfördelning av vax
                    </h3>

                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${hasValidTotal
                                ? "bg-success-bg text-success"
                                : "bg-danger-soft text-[#8A5248]"
                            }`}
                    >
                        {hasValidTotal ? (
                            <>
                                <Check
                                    size={14}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                Summa 100 %
                            </>
                        ) : (
                            <>
                                <AlertCircle
                                    size={14}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                {getTotalMessage(waxTotal)}
                            </>
                        )}
                    </span>
                </div>

                {waxRows.length === 0 && (
                    <p className="rounded-xl border border-dashed border-border-accent bg-background p-4 text-sm text-muted">
                        Ingen standardfördelning har angetts ännu.
                    </p>
                )}

                <div className="flex flex-col gap-3">
                    {waxRows.map((row, index) => {
                        const selectedMaterial = waxById.get(
                            row.wax_material_id
                        )

                        const isArchived = Boolean(
                            selectedMaterial?.is_archived
                        )

                        const isDuplicate =
                            row.wax_material_id !== "" &&
                            waxRows.some(
                                (otherRow, otherIndex) =>
                                    otherIndex !== index &&
                                    otherRow.wax_material_id === row.wax_material_id
                            )

                        const availableWaxes = activeWaxes.filter(
                            (wax) =>
                                !waxRows.some(
                                    (otherRow, otherIndex) =>
                                        otherIndex !== index &&
                                        otherRow.wax_material_id === wax.id
                                )
                        )

                        const options = selectedMaterial
                            ? [
                                ...availableWaxes.filter(
                                    (wax) => wax.id !== selectedMaterial.id
                                ),
                                selectedMaterial,
                            ]
                            : availableWaxes

                        return (
                            <div
                                key={`${row.wax_material_id}-${index}`}
                                className="flex flex-col gap-1.5"
                            >
                                <div className="flex items-center gap-2">
                                    <div className="relative min-w-0 flex-1">
                                        <select
                                            value={row.wax_material_id}
                                            onChange={(event) =>
                                                onUpdateWaxRow(
                                                    index,
                                                    "wax_material_id",
                                                    event.target.value
                                                )
                                            }
                                            aria-label="Vaxtyp"
                                            className={`${inputClass} min-h-[46px] w-full min-w-0 appearance-none rounded-xl py-2 pl-3 pr-10 text-[15px]`}
                                        >
                                            <option value="">
                                                Välj vax
                                            </option>

                                            {options.map((wax) => (
                                                <option
                                                    key={wax.id}
                                                    value={wax.id}
                                                >
                                                    {wax.name}
                                                    {wax.is_archived
                                                        ? " – arkiverat"
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={18}
                                            strokeWidth={1.8}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <div className="relative w-[104px] shrink-0 sm:w-[130px]">
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.percentage}
                                            onChange={(event) =>
                                                onUpdateWaxRow(
                                                    index,
                                                    "percentage",
                                                    event.target.value
                                                )
                                            }
                                            aria-label="Andel"
                                            className={`${inputClass} min-h-[46px] w-full rounded-xl px-3 pr-8 text-center text-[15px]`}
                                        />

                                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-muted">
                                            %
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleRemoveWax(index)}
                                        aria-label="Ta bort vaxtyp"
                                        title="Ta bort vaxtyp"
                                        className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition-colors hover:bg-danger-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        <Trash2
                                            size={18}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    </button>
                                </div>

                                {isArchived && (
                                    <p className="text-xs font-semibold text-danger">
                                        Arkiverat – välj ett annat vax
                                    </p>
                                )}

                                {isDuplicate && (
                                    <p className="text-xs font-semibold text-danger">
                                        Vaxet finns redan i listan.
                                    </p>
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                        type="button"
                        onClick={onAddWaxRow}
                        disabled={hasNoAvailableWaxes}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D9BE95] bg-transparent px-3.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                        Lägg till vaxtyp
                    </button>

                    <p className="text-xs leading-relaxed text-muted">
                        Vaxtyperna hämtas från aktiva vax i materialregistret.
                    </p>
                </div>

                {hasNoActiveWaxes ? (
                    <p className="text-xs text-muted">
                        Det finns inga aktiva vax i materialregistret.
                    </p>
                ) : hasNoAvailableWaxes ? (
                    <p className="text-xs text-muted">
                        Alla aktiva vaxtyper har redan lagts till.
                    </p>
                ) : null}

                {waxRows.length > 0 &&
                    !waxDistributionValid &&
                    !hasDuplicateWaxes &&
                    !waxRows.some((row) =>
                        waxById.get(row.wax_material_id)?.is_archived
                    ) &&
                    hasValidTotal && (
                        <p className="text-xs font-semibold text-danger">
                            Kontrollera att alla vaxrader har giltiga värden.
                        </p>
                    )}
            </div>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </>
    )
}

export default WaxDistributionSettings
