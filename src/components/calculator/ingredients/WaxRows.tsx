import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import useMaterials from "../../../hooks/materials/useMaterials"
import type { PartWax } from "../../../types/recipe.types"
import type { CalculatedPartWeight } from "../../../utils/calculations/calculatePartWaxWeights"
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert"
import MaterialSelect from "../shared/MaterialSelect"

interface WaxRowsProps {
    wax: PartWax[]
    calculatedPart: CalculatedPartWeight | null
    onChange: (wax: PartWax[]) => void
}

function formatAmount(value: number): string {
    return Number(value.toFixed(2)).toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    })
}

function WaxRows({
    wax,
    calculatedPart,
    onChange,
}: WaxRowsProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null)

    const { data: materials = [] } = useMaterials()

    // Hämta vaxsorter från Supabase.
    const waxes = materials.filter(
        (material) => material.type === "wax",
    )

    const updateWax = (id: string, changes: Partial<PartWax>) => {
        onChange(
            wax.map((row) =>
                row.id === id ? { ...row, ...changes } : row,
            ),
        )
    }

    const addWax = () => {
        onChange([
            ...wax,
            {
                id: crypto.randomUUID(),
                materialId: null,
                ratio: "",
            },
        ])
    }

    const removeWax = (id: string) => {
        onChange(wax.filter((row) => row.id !== id))
    }

    const confirmRemoveWax = (id: string) => {
        setModal({
            type: "confirm",
            title: "Ta bort vax?",
            message: "Vaxet tas bort från den här delen av receptet.",
            confirmText: "Ta bort",
            onConfirm: () => {
                removeWax(id)
                setModal(null)
            },
        })
    }

    const totalRatio = wax.reduce((total, row) => {
        if (row.ratio.trim() === "") return total

        const ratio = Number(row.ratio)

        return Number.isFinite(ratio) ? total + ratio : total
    }, 0)

    const isTotalValid = Math.abs(totalRatio - 100) < 0.0001

    const totalPillClassName = isTotalValid
        ? "bg-success-bg text-success"
        : "bg-status-pending-bg text-status-pending-text"

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                    Vaxblandning
                </h4>

                <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${totalPillClassName}`}
                >
                    {isTotalValid ? "✓ " : ""}
                    Summa {formatAmount(totalRatio)} %
                </span>
            </div>

            <div className="space-y-2">
                {wax.map((row) => {
                    const availableWaxes = waxes
                        .filter(
                            (material) =>
                                !material.is_archived ||
                                material.id === row.materialId,
                        )
                        .map((material) => ({
                            ...material,
                            archived: material.is_archived,
                            disabled:
                                material.is_archived &&
                                material.id === row.materialId,
                        }))

                    const calculatedAmount =
                        calculatedPart?.waxAmounts.find(
                            (item) => item.id === row.id,
                        )?.amount

                    const displayedAmount =
                        calculatedAmount !== null &&
                            calculatedAmount !== undefined &&
                            Number.isFinite(calculatedAmount)
                            ? `${formatAmount(calculatedAmount)} g`
                            : "– g"

                    return (
                        <div
                            key={row.id}
                            className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2"
                        >
                            <div className="min-w-0 sm:order-0 sm:flex-1">
                                <MaterialSelect
                                    id={`wax-material-${row.id}`}
                                    label="Vaxsort"
                                    labelClassName="sr-only"
                                    value={row.materialId}
                                    materials={availableWaxes}
                                    placeholder="Välj vax"
                                    onChange={(materialId) =>
                                        updateWax(row.id, { materialId })
                                    }
                                />
                            </div>

                            <div className="flex items-center gap-2 sm:contents">
                                <div className="min-w-0 flex-1 sm:order-1 sm:w-[120px] sm:flex-none">
                                    <div className="relative">
                                        <input
                                            id={`wax-ratio-${row.id}`}
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            value={row.ratio}
                                            onChange={(event) =>
                                                updateWax(row.id, {
                                                    ratio: event.target.value,
                                                })
                                            }
                                            placeholder="0"
                                            aria-label="Andel av vaxblandningen"
                                            className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 pr-8 text-sm text-foreground placeholder:text-muted outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                                        />

                                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
                                            %
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => confirmRemoveWax(row.id)}
                                    disabled={wax.length === 1}
                                    aria-label="Ta bort vaxsort"
                                    title="Ta bort vaxsort"
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition hover:border-accent-light hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-surface sm:order-3"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>

                            <div className="text-xs leading-5 text-muted tabular-nums sm:order-2 sm:w-[80px] sm:shrink-0 sm:text-right">
                                {displayedAmount}
                            </div>
                        </div>
                    )
                })}
            </div>

            <button
                type="button"
                onClick={addWax}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-accent-light bg-surface px-3 py-2 text-sm font-semibold text-accent transition hover:bg-icon-default-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <Plus size={16} />
                Lägg till vaxsort
            </button>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </section>
    )
}

export default WaxRows