import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import useMaterials from "../../../hooks/materials/useMaterials"
import type {
    IngredientUnit,
    PartDye,
} from "../../../types/recipe.types"
import type { CalculatedPartWeight } from "../../../utils/calculations/calculatePartWaxWeights"
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert"
import MaterialSelect from "../shared/MaterialSelect"
import UnitSelect from "./UnitSelect"

const dyeUnitOptions: {
    value: IngredientUnit
    label: string
}[] = [
        { value: "pct", label: "% av vax" },
        { value: "g", label: "gram" },
        { value: "ml", label: "ml" },
    ]

interface DyeRowsProps {
    dyes: PartDye[]
    calculatedPart: CalculatedPartWeight | null
    onChange: (dyes: PartDye[]) => void
}

function formatAmount(value: number | null | undefined): string {
    if (
        value === null ||
        value === undefined ||
        !Number.isFinite(value)
    ) {
        return "–"
    }

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    })
}

function DyeRows({
    dyes,
    calculatedPart,
    onChange,
}: DyeRowsProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null)

    const { data: materials = [] } = useMaterials()

    // Hämta färgämnen från Supabase.
    const availableMaterials = materials.filter(
        (material) => material.type === "dye",
    )

    const updateDye = (id: string, changes: Partial<PartDye>) => {
        onChange(
            dyes.map((row) =>
                row.id === id ? { ...row, ...changes } : row,
            ),
        )
    }

    const addDye = () => {
        onChange([
            ...dyes,
            {
                id: crypto.randomUUID(),
                materialId: null,
                amount: "",
                unit: "pct",
            },
        ])
    }

    const removeDye = (id: string) => {
        onChange(dyes.filter((row) => row.id !== id))
    }

    const confirmRemoveDye = (id: string) => {
        setModal({
            type: "confirm",
            title: "Ta bort färgämne?",
            message: "Färgämnet tas bort från den här delen av receptet.",
            confirmText: "Ta bort",
            onConfirm: () => {
                removeDye(id)
                setModal(null)
            },
        })
    }

    return (
        <section className="mt-3 space-y-3 border-t border-border pt-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Färgämnen
            </h4>

            {dyes.length === 0 ? (
                <p className="text-xs text-muted">
                    Inga färgämnen i delen.
                </p>
            ) : (
                <div className="space-y-3">
                    {dyes.map((row) => {
                        const availableDyes = availableMaterials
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

                        const calculatedDye =
                            calculatedPart?.dyeAmounts.find(
                                (item) => item.id === row.id,
                            )

                        const calculatedAmount = calculatedDye
                            ? `${formatAmount(calculatedDye.weight)} g · ${calculatedDye.volume !== null
                                ? `${formatAmount(calculatedDye.volume)} ml`
                                : "ml ej tillgänglig"
                            }`
                            : "– g · – ml"

                        return (
                            <div key={row.id} className="space-y-1">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <MaterialSelect
                                            id={`dye-material-${row.id}`}
                                            label="Färgämne"
                                            labelClassName="sr-only"
                                            value={row.materialId}
                                            materials={availableDyes}
                                            placeholder="Välj färgämne"
                                            onChange={(materialId) =>
                                                updateDye(row.id, {
                                                    materialId,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="flex min-w-0 items-center gap-2 sm:contents">
                                        <div className="min-w-0 flex-1 sm:w-[220px] sm:flex-none">
                                            <UnitSelect
                                                id={`dye-unit-${row.id}`}
                                                value={row.unit}
                                                amount={row.amount}
                                                options={dyeUnitOptions}
                                                onAmountChange={(amount) =>
                                                    updateDye(row.id, {
                                                        amount,
                                                    })
                                                }
                                                onChange={(unit) =>
                                                    updateDye(row.id, {
                                                        unit,
                                                    })
                                                }
                                                amountPlaceholder="0"
                                                amountAriaLabel="Mängd färgämne"
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                confirmRemoveDye(row.id)
                                            }
                                            aria-label="Ta bort färgämne"
                                            title="Ta bort färgämne"
                                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition hover:border-accent-light hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger sm:w-11"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>

                                <p className="mt-1 text-xs text-muted">
                                    = {calculatedAmount} ·{" "}
                                    {row.unit === "pct"
                                        ? "följer delens vaxmängd"
                                        : "fast mängd"}
                                </p>
                            </div>
                        )
                    })}
                </div>
            )}

            <button
                type="button"
                onClick={addDye}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-accent-light bg-surface px-3 py-2 text-sm font-semibold text-accent transition hover:bg-icon-default-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <Plus size={16} />
                Lägg till färgämne
            </button>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </section>
    )
}

export default DyeRows
