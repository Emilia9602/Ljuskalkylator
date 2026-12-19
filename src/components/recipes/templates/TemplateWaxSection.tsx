import { useState } from "react"
import MaterialSelect from "../../calculator/shared/MaterialSelect"
import type { WaxFormRow } from "./template-form.types"

interface WaxMaterialOption {
    id: string
    name: string
    archived: boolean
}

interface TemplateWaxSectionProps {
    rows: WaxFormRow[]
    materials: WaxMaterialOption[]
    materialsLoading?: boolean
    onAdd: () => void
    onRemove: (rowId: number) => void
    onChange: (
        rowId: number,
        updates: Partial<Omit<WaxFormRow, "rowId">>
    ) => void
}

const labelClassName =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#8C6843]"

const fieldClassName =
    "min-h-[46px] w-full rounded-xl border border-[#E6D3B4] bg-[#FAF6EE] px-3 py-2 text-[15px] text-[#342D26] outline-none transition focus:border-[#8C6843] focus:ring-2 focus:ring-[#8C6843]/15"

function TemplateWaxSection({
    rows,
    materials,
    materialsLoading = false,
    onAdd,
    onRemove,
    onChange,
}: TemplateWaxSectionProps) {
    const [rowToRemove, setRowToRemove] = useState<number | null>(null)

    const totalPercentage = rows.reduce((total, row) => {
        const amount = Number(row.amount)

        return total + (Number.isFinite(amount) ? amount : 0)
    }, 0)

    const hasValidRows =
        rows.length > 0 &&
        rows.every((row) => {
            const amount = Number(row.amount)

            return (
                Boolean(row.materialId) &&
                Boolean(row.amount.trim()) &&
                Number.isFinite(amount) &&
                amount > 0
            )
        })

    const isComplete =
        hasValidRows && Math.abs(totalPercentage - 100) < 0.005

    const selectedRow = rows.find(
        (row) => row.rowId === rowToRemove
    )

    const selectedMaterial = selectedRow
        ? materials.find(
            (material) => material.id === selectedRow.materialId
        )
        : undefined

    function confirmRemove() {
        if (rowToRemove === null || rows.length <= 1) return

        onRemove(rowToRemove)
        setRowToRemove(null)
    }

    return (
        <section className="flex flex-col gap-3">
            <div>
                <h3 className="text-sm font-semibold text-[#342D26]">
                    Vaxblandning
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B625A]">
                    Ange hur stor andel varje vax ska utgöra. Summan ska bli
                    100 %.
                </p>
            </div>

            <div className="flex flex-col gap-3">
                {rows.map((row) => (
                    <div
                        key={row.rowId}
                        className="grid grid-cols-[minmax(0,1fr)_100px_36px] items-end gap-2"
                    >
                        <MaterialSelect
                            id={`template-wax-${row.rowId}`}
                            label="Vax"
                            value={row.materialId}
                            materials={materials}
                            placeholder={
                                materialsLoading
                                    ? "Laddar material..."
                                    : "Välj vax"
                            }
                            onChange={(value) =>
                                onChange(row.rowId, { materialId: value })
                            }
                        />

                        <div>
                            <label
                                htmlFor={`template-wax-amount-${row.rowId}`}
                                className={labelClassName}
                            >
                                Andel %
                            </label>

                            <input
                                id={`template-wax-amount-${row.rowId}`}
                                type="number"
                                min="0.01"
                                step="any"
                                value={row.amount}
                                onChange={(event) =>
                                    onChange(row.rowId, {
                                        amount: event.target.value,
                                    })
                                }
                                className={fieldClassName}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setRowToRemove(row.rowId)}
                            disabled={rows.length === 1}
                            aria-label="Ta bort vax"
                            className="mb-0.5 flex h-10 w-9 items-center justify-center rounded-lg text-lg text-[#9B6257] transition hover:bg-[#F0E2DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                    type="button"
                    onClick={onAdd}
                    className="min-h-10 rounded-xl border border-dashed border-[#C8A97E] px-3 text-sm font-medium text-[#8C6843] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                >
                    + Lägg till vax
                </button>

                <p
                    className={`text-sm font-semibold tabular-nums ${isComplete ? "text-[#52765A]" : "text-[#9B6257]"
                        }`}
                    aria-live="polite"
                >
                    Summa:{" "}
                    {totalPercentage.toLocaleString("sv-SE", {
                        maximumFractionDigits: 2,
                    })}{" "}
                    %
                </p>
            </div>

            {rowToRemove !== null && selectedRow && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(52,45,38,0.40)] p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setRowToRemove(null)
                        }
                    }}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="remove-wax-title"
                        aria-describedby="remove-wax-description"
                        className="w-full max-w-[400px] rounded-[20px] border border-[#E6D3B4] bg-[#FAF7F2] p-6 shadow-[0_20px_50px_rgba(52,45,38,0.25)]"
                    >
                        <h3
                            id="remove-wax-title"
                            className="text-lg font-semibold text-[#342D26]"
                        >
                            Ta bort vaxsort?
                        </h3>

                        <p
                            id="remove-wax-description"
                            className="mt-2 text-sm leading-relaxed text-[#6B625A]"
                        >
                            Vill du ta bort{" "}
                            <span className="font-semibold text-[#342D26]">
                                {selectedMaterial?.name || "den här vaxsorten"}
                            </span>{" "}
                            från mallen?
                        </p>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setRowToRemove(null)}
                                className="min-h-11 rounded-xl border border-[#E6D3B4] px-4 text-sm font-semibold text-[#342D26] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                            >
                                Avbryt
                            </button>

                            <button
                                type="button"
                                onClick={confirmRemove}
                                className="min-h-11 rounded-xl bg-[#9B6257] px-4 text-sm font-semibold text-white transition hover:bg-[#855047] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                            >
                                Ta bort
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}

export default TemplateWaxSection
