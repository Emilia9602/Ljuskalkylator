import { useState } from "react"
import { ChevronDown } from "lucide-react"
import MaterialSelect from "../../calculator/shared/MaterialSelect"
import type { DyeFormRow } from "./template-form.types"
import type { TemplateIngredientUnit } from "../../../types/template.types"

interface DyeMaterialOption {
    id: string
    name: string
    archived: boolean
}

interface TemplateDyeSectionProps {
    rows: DyeFormRow[]
    materials: DyeMaterialOption[]
    materialsLoading?: boolean
    onAdd: () => void
    onRemove: (rowId: number) => void
    onChange: (
        rowId: number,
        updates: Partial<Omit<DyeFormRow, "rowId">>
    ) => void
}

const labelClassName =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#8C6843]"

const fieldClassName =
    "min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"

const unitOptions: Array<{
    value: TemplateIngredientUnit
    label: string
}> = [
        { value: "g", label: "g" },
        { value: "pct", label: "%" },
        { value: "ml", label: "ml" },
    ]

function TemplateDyeSection({
    rows,
    materials,
    materialsLoading = false,
    onAdd,
    onRemove,
    onChange,
}: TemplateDyeSectionProps) {
    const [confirmingRowId, setConfirmingRowId] = useState<number | null>(null)

    const confirmingRow = rows.find(
        (row) => row.rowId === confirmingRowId
    )

    const confirmingMaterial = confirmingRow
        ? materials.find(
            (material) => material.id === confirmingRow.materialId
        )
        : undefined

    function handleConfirmRemove() {
        if (confirmingRowId === null) return

        onRemove(confirmingRowId)
        setConfirmingRowId(null)
    }

    return (
        <section className="flex flex-col gap-3">
            <div>
                <h3 className="text-sm font-semibold text-[#342D26]">
                    Färgämnen
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B625A]">
                    Lägg till de färgämnen som ska ingå i mallen och ange
                    mängd och enhet för varje färgämne.
                </p>
            </div>

            {rows.length > 0 && (
                <div className="flex flex-col gap-3">
                    {rows.map((row) => (
                        <div
                            key={row.rowId}
                            className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_90px_85px_36px] sm:items-end"
                        >
                            <div className="min-w-0">
                                <MaterialSelect
                                    id={`template-dye-${row.rowId}`}
                                    label="Färgämne"
                                    value={row.materialId}
                                    materials={materials}
                                    placeholder={
                                        materialsLoading
                                            ? "Laddar material..."
                                            : "Välj färgämne"
                                    }
                                    onChange={(value) =>
                                        onChange(row.rowId, {
                                            materialId: value,
                                        })
                                    }
                                />
                            </div>

                            <div className="grid grid-cols-[minmax(0,1fr)_85px_36px] items-end gap-2 sm:contents">
                                <div className="min-w-0">
                                    <label
                                        htmlFor={`template-dye-amount-${row.rowId}`}
                                        className={labelClassName}
                                    >
                                        Mängd
                                    </label>

                                    <input
                                        id={`template-dye-amount-${row.rowId}`}
                                        type="number"
                                        min="0"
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

                                <div className="min-w-0">
                                    <label
                                        htmlFor={`template-dye-unit-${row.rowId}`}
                                        className={labelClassName}
                                    >
                                        Enhet
                                    </label>

                                    <div className="relative">
                                        <select
                                            id={`template-dye-unit-${row.rowId}`}
                                            value={row.unit}
                                            onChange={(event) =>
                                                onChange(row.rowId, {
                                                    unit: event.target.value as TemplateIngredientUnit,
                                                })
                                            }
                                            className={`${fieldClassName} appearance-none pr-10`}
                                        >
                                            {unitOptions.map((option) => (
                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={16}
                                            aria-hidden="true"
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setConfirmingRowId(row.rowId)
                                    }
                                    aria-label="Ta bort färgämne"
                                    className="mb-0.5 flex h-10 w-9 items-center justify-center rounded-lg text-lg text-[#9B6257] transition hover:bg-[#F0E2DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <button
                type="button"
                onClick={onAdd}
                className="min-h-10 self-start rounded-xl border border-dashed border-[#C8A97E] px-3 text-sm font-medium text-[#8C6843] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
            >
                + Lägg till färgämne
            </button>

            {confirmingRow && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#342D26]/45 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setConfirmingRowId(null)
                        }
                    }}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="remove-dye-title"
                        aria-describedby="remove-dye-description"
                        className="w-full max-w-[440px] rounded-2xl border border-[#E6D3B4] bg-[#FAF7F2] p-6 shadow-xl"
                    >
                        <h3
                            id="remove-dye-title"
                            className="text-lg font-semibold text-[#342D26]"
                        >
                            Ta bort färgämnet?
                        </h3>

                        <p
                            id="remove-dye-description"
                            className="mt-2 text-sm leading-relaxed text-[#6B625A]"
                        >
                            Vill du ta bort{" "}
                            <span className="font-semibold text-[#342D26]">
                                {confirmingMaterial?.name || "det här färgämnet"}
                            </span>{" "}
                            från mallen?
                        </p>

                        <div className="mt-6 flex flex-wrap justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmingRowId(null)}
                                className="min-h-11 rounded-xl border border-[#D9BE95] px-4 text-sm font-semibold text-[#5C4630] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                            >
                                Avbryt
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmRemove}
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

export default TemplateDyeSection
