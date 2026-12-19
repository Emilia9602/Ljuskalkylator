import { useEffect, useState } from "react"
import type { SubmitEventHandler } from "react"

import useMaterials from "../../../hooks/materials/useMaterials"
import {
    createTemplateFormValues,
    getNextTemplateRowId,
    validateTemplateForm,
    mapTemplateToFormValues,
} from "./template-form.utils"

import TemplateFormFields from "./TemplateFormFields"
import TemplateWaxSection from "./TemplateWaxSection"
import TemplateDyeSection from "./TemplateDyeSection"
import TemplateFragranceSection from "./TemplateFragranceSection"

import type {
    TemplateFormProps,
    TemplateFormValues,
} from "./template-form.types"

import type {
    TemplateIngredientInput,
} from "../../../services/template.service"

const buttonClassName =
    "inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"

function parseLocalizedNumber(value: string): number {
    return Number(value.trim().replace(",", "."))
}

function TemplateForm({
    mode,
    template,
    initialValues,
    onSave,
    onRename,
    onCancel,
}: TemplateFormProps) {
    const { data: materials = [], isLoading: materialsLoading } = useMaterials()

    const [values, setValues] = useState<TemplateFormValues>(
        createTemplateFormValues()
    )
    const [nameError, setNameError] = useState("")
    const [formError, setFormError] = useState("")
    const [fragranceValueError, setFragranceValueError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (initialValues) {
            setValues(initialValues)
        } else if (mode === "create" || !template) {
            setValues(createTemplateFormValues())
        } else {
            setValues(mapTemplateToFormValues(template))
        }

        setNameError("")
        setFormError("")
        setFragranceValueError("")
    }, [mode, template, initialValues])

    const waxMaterials = materials
        .filter((material) => material.type === "wax")
        .map((material) => ({
            id: material.id,
            name: material.name,
            archived: material.is_archived,
        }))

    const dyeMaterials = materials
        .filter((material) => material.type === "dye")
        .map((material) => ({
            id: material.id,
            name: material.name,
            archived: material.is_archived,
        }))

    function updateValues(updates: Partial<TemplateFormValues>) {
        setValues((current) => ({ ...current, ...updates }))
        setNameError("")
        setFormError("")
    }

    function handleWaxChange(
        rowId: number,
        updates: Partial<TemplateFormValues["waxRows"][number]>
    ) {
        updateValues({
            waxRows: values.waxRows.map((row) =>
                row.rowId === rowId ? { ...row, ...updates } : row
            ),
        })
    }

    function handleDyeChange(
        rowId: number,
        updates: Partial<TemplateFormValues["dyeRows"][number]>
    ) {
        updateValues({
            dyeRows: values.dyeRows.map((row) =>
                row.rowId === rowId ? { ...row, ...updates } : row
            ),
        })
    }

    function addWaxRow() {
        const rowId = getNextTemplateRowId(
            values.waxRows,
            values.dyeRows
        )

        updateValues({
            waxRows: [
                ...values.waxRows,
                { rowId, materialId: null, amount: "" },
            ],
        })
    }

    function addDyeRow() {
        const rowId = getNextTemplateRowId(
            values.waxRows,
            values.dyeRows
        )

        updateValues({
            dyeRows: [
                ...values.dyeRows,
                {
                    rowId,
                    materialId: null,
                    amount: "",
                    unit: "g",
                },
            ],
        })
    }

    function removeWaxRow(rowId: number) {
        updateValues({
            waxRows: values.waxRows.filter((row) => row.rowId !== rowId),
        })
    }

    function removeDyeRow(rowId: number) {
        updateValues({
            dyeRows: values.dyeRows.filter((row) => row.rowId !== rowId),
        })
    }

    function handleFragranceModeChange(
        fragranceMode: TemplateFormValues["fragranceMode"]
    ) {
        updateValues({
            fragranceMode,
            ...(fragranceMode === "none" || fragranceMode === "auto"
                ? { fragranceValue: "" }
                : {}),
        })

        setFragranceValueError("")
    }

    function handleFragranceValueChange(fragranceValue: string) {
        updateValues({ fragranceValue })
        setFragranceValueError("")
    }

    function validateFragranceValue(): boolean {
        const { fragranceMode, fragranceValue } = values

        if (fragranceMode !== "pct" && fragranceMode !== "g") {
            setFragranceValueError("")
            return true
        }

        if (!fragranceValue.trim()) {
            setFragranceValueError("Ange ett värde.")
            return false
        }

        const numericValue = parseLocalizedNumber(fragranceValue)

        if (!Number.isFinite(numericValue)) {
            setFragranceValueError(
                fragranceMode === "pct"
                    ? "Ange en procent mellan 0 och 100."
                    : "Ange en mängd större än 0 g."
            )
            return false
        }

        if (
            fragranceMode === "pct" &&
            (numericValue <= 0 || numericValue > 100)
        ) {
            setFragranceValueError("Ange en procent större än 0 och högst 100.")
            return false
        }

        if (fragranceMode === "g" && numericValue <= 0) {
            setFragranceValueError("Ange en mängd större än 0 g.")
            return false
        }

        setFragranceValueError("")
        return true
    }

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault()

        setNameError("")
        setFormError("")
        setFragranceValueError("")

        if (!values.name.trim()) {
            setNameError("Ge mallen ett namn.")
            return
        }

        if (mode === "rename") {
            if (!onRename) {
                setFormError("Namnändring är inte tillgänglig.")
                return
            }

            setIsSaving(true)

            try {
                await onRename(values.name.trim())
            } catch {
                setFormError("Det gick inte att byta namn på mallen.")
            } finally {
                setIsSaving(false)
            }

            return
        }

        const isFragranceValueValid = validateFragranceValue()

        if (!isFragranceValueValid) {
            return
        }

        const validationError = validateTemplateForm(values)

        if (validationError) {
            if (validationError === "Ge mallen ett namn.") {
                setNameError(validationError)
            } else {
                setFormError(validationError)
            }

            return
        }

        const ingredients: TemplateIngredientInput[] = [
            ...values.waxRows.map((row, index) => ({
                ingredient_type: "wax" as const,
                material_id: row.materialId!,
                amount: parseLocalizedNumber(row.amount),
                amount_unit: "pct" as const,
                sort_order: index,
            })),
            ...values.dyeRows.map((row, index) => ({
                ingredient_type: "dye" as const,
                material_id: row.materialId!,
                amount: parseLocalizedNumber(row.amount),
                amount_unit: row.unit,
                sort_order: values.waxRows.length + index,
            })),
        ]

        setIsSaving(true)

        try {
            await onSave(
                {
                    name: values.name.trim(),
                    type: values.type,
                    description: values.description.trim() || null,
                    reference_weight: parseLocalizedNumber(values.referenceWeight),
                    amount_unit: values.amountUnit,
                    fragrance_mode:
                        values.fragranceMode === "none"
                            ? null
                            : values.fragranceMode,
                    fragrance_value:
                        values.fragranceMode === "none" ||
                            values.fragranceMode === "auto"
                            ? null
                            : parseLocalizedNumber(values.fragranceValue),
                },
                ingredients
            )
        } catch {
            setFormError(
                mode === "create"
                    ? "Det gick inte att skapa mallen. Försök igen."
                    : "Det gick inte att spara ändringarna. Försök igen."
            )
        } finally {
            setIsSaving(false)
        }
    }

    const isRenameMode = mode === "rename"

    return (
        <form
            onSubmit={handleSubmit}
            className="flex h-full min-h-0 w-full flex-col overflow-hidden"
        >
            {/* Rullningsbart formulärinnehåll */}
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                <p className="text-[13px] text-[#6B625A]">
                    Fält med{" "}
                    <span className="font-bold text-[#9B6257]">*</span>{" "}
                    är obligatoriska.
                </p>

                <p className="text-sm leading-relaxed text-[#6B625A]">
                    {isRenameMode
                        ? "Ändra mallens namn."
                        : "Spara ett lager eller en dekoration som du kan återanvända i nya recept."}
                </p>

                {isRenameMode ? (
                    <div>
                        <label
                            htmlFor="template-name"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                        >
                            Mallnamn <span className="text-[#9B6257]">*</span>
                        </label>

                        <input
                            id="template-name"
                            value={values.name}
                            onChange={(event) =>
                                updateValues({ name: event.target.value })
                            }
                            className="min-h-[46px] w-full rounded-xl border border-[#E6D3B4] bg-[#FAF6EE] px-3 py-2 text-[15px] text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-2 focus:ring-[#8C6843]/15"
                            maxLength={100}
                            autoFocus
                        />

                        {nameError && (
                            <p className="mt-1 text-[13px] font-semibold text-[#9B6257]">
                                {nameError}
                            </p>
                        )}
                    </div>
                ) : (
                    <>
                        <TemplateFormFields
                            values={values}
                            onChange={updateValues}
                            nameError={nameError}
                        />

                        <TemplateWaxSection
                            rows={values.waxRows}
                            materials={waxMaterials}
                            materialsLoading={materialsLoading}
                            onAdd={addWaxRow}
                            onRemove={removeWaxRow}
                            onChange={handleWaxChange}
                        />

                        <TemplateDyeSection
                            rows={values.dyeRows}
                            materials={dyeMaterials}
                            materialsLoading={materialsLoading}
                            onAdd={addDyeRow}
                            onRemove={removeDyeRow}
                            onChange={handleDyeChange}
                        />

                        <TemplateFragranceSection
                            mode={values.fragranceMode}
                            value={values.fragranceValue}
                            valueError={fragranceValueError}
                            onModeChange={handleFragranceModeChange}
                            onValueChange={handleFragranceValueChange}
                        />
                    </>
                )}

                {formError && (
                    <p
                        role="alert"
                        className="rounded-xl border border-[#E3C5BD] bg-[#F7EAE6] px-3 py-2 text-sm text-[#9B6257]"
                    >
                        {formError}
                    </p>
                )}
            </div>

            {/* Fast footer med knappar */}
            <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-surface px-5 py-4 sm:px-6">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSaving}
                    className={`${buttonClassName} border border-[#D9BE95] bg-transparent text-[#5C4630] hover:bg-[#EFE4D2] disabled:opacity-60`}
                >
                    Avbryt
                </button>

                <button
                    type="submit"
                    disabled={isSaving}
                    className={`${buttonClassName} bg-[#8C6843] text-white hover:bg-[#725333] disabled:cursor-not-allowed disabled:opacity-60`}
                >
                    {isSaving
                        ? "Sparar..."
                        : mode === "create"
                            ? "Skapa mall"
                            : mode === "rename"
                                ? "Spara namn"
                                : "Spara ändringar"}
                </button>
            </div>
        </form>
    )
}

export default TemplateForm
