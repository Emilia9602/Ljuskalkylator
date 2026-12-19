import type { CandlePart } from "../../../types/recipe.types"
import type { TemplateWithIngredients } from "../../../types/template.types"
import type {
    DyeFormRow,
    TemplateFormValues,
    WaxFormRow,
} from "./template-form.types"

function parseLocalizedNumber(value: string): number {
    return Number(value.trim().replace(",", "."))
}

export function createTemplateFormValues(): TemplateFormValues {
    return {
        name: "",
        type: "layer",
        description: "",
        referenceWeight: "",
        amountUnit: "pct",
        waxRows: [
            {
                rowId: 1,
                materialId: null,
                amount: "",
            },
        ],
        dyeRows: [],
        fragranceMode: "auto",
        fragranceValue: "",
    }
}

export function mapPartToTemplateFormValues(
    part: CandlePart
): TemplateFormValues {
    const waxRows = part.wax.map((wax, index): WaxFormRow => ({
        rowId: index + 1,
        materialId: wax.materialId,
        amount: wax.ratio,
    }))

    const dyeRows = part.dyes.map((dye, index): DyeFormRow => ({
        rowId: waxRows.length + index + 1,
        materialId: dye.materialId,
        amount: dye.amount,
        unit: dye.unit,
    }))

    return {
        name: part.name,
        type: part.type,
        description: "",
        referenceWeight: part.amount,
        amountUnit: part.unit,
        waxRows:
            waxRows.length > 0
                ? waxRows
                : [{ rowId: 1, materialId: null, amount: "" }],
        dyeRows,
        fragranceMode: part.fragranceMode,
        fragranceValue: part.fragranceValue,
    }
}

export function mapTemplateToFormValues(
    template: TemplateWithIngredients
): TemplateFormValues {
    const waxIngredients = template.ingredients
        .filter((ingredient) => ingredient.ingredient_type === "wax")
        .map((ingredient, index): WaxFormRow => ({
            rowId: index + 1,
            materialId: ingredient.material_id,
            amount: String(ingredient.amount),
        }))

    const dyeIngredients = template.ingredients
        .filter((ingredient) => ingredient.ingredient_type === "dye")
        .map((ingredient, index): DyeFormRow => ({
            rowId: waxIngredients.length + index + 1,
            materialId: ingredient.material_id,
            amount: String(ingredient.amount),
            unit: ingredient.amount_unit,
        }))

    return {
        name: template.name,
        type: template.type,
        description: template.description ?? "",
        referenceWeight: String(template.reference_weight),
        amountUnit: template.amount_unit,
        waxRows:
            waxIngredients.length > 0
                ? waxIngredients
                : [{ rowId: 1, materialId: null, amount: "" }],
        dyeRows: dyeIngredients,
        fragranceMode: template.fragrance_mode ?? "none",
        fragranceValue:
            template.fragrance_value == null
                ? ""
                : String(template.fragrance_value),
    }
}

export function getNextTemplateRowId(
    waxRows: WaxFormRow[],
    dyeRows: DyeFormRow[]
): number {
    const rowIds = [
        ...waxRows.map((row) => row.rowId),
        ...dyeRows.map((row) => row.rowId),
    ]

    return Math.max(0, ...rowIds) + 1
}

export function validateTemplateForm(
    values: TemplateFormValues
): string | null {
    if (!values.name.trim()) {
        return "Ge mallen ett namn."
    }

    const standardAmount = parseLocalizedNumber(values.referenceWeight)

    if (
        !values.referenceWeight.trim() ||
        !Number.isFinite(standardAmount) ||
        standardAmount <= 0
    ) {
        return "Ange en standardmängd som är större än 0."
    }

    if (values.waxRows.length === 0) {
        return "Lägg till minst ett vax."
    }

    const hasInvalidWaxRow = values.waxRows.some((row) => {
        const amount = parseLocalizedNumber(row.amount)

        return (
            !row.materialId ||
            !row.amount.trim() ||
            !Number.isFinite(amount) ||
            amount <= 0
        )
    })

    if (hasInvalidWaxRow) {
        return "Välj vax och ange en giltig procentandel för varje rad."
    }

    const waxTotal = values.waxRows.reduce(
        (total, row) => total + parseLocalizedNumber(row.amount),
        0
    )

    if (Math.abs(waxTotal - 100) >= 0.005) {
        return "Vaxprocenten måste tillsammans bli 100 %."
    }

    const hasInvalidDyeRow = values.dyeRows.some((row) => {
        const amount = parseLocalizedNumber(row.amount)

        return (
            !row.materialId ||
            !row.amount.trim() ||
            !Number.isFinite(amount) ||
            amount <= 0
        )
    })

    if (hasInvalidDyeRow) {
        return "Kontrollera att alla färgämnen har material och en giltig mängd."
    }

    if (
        values.fragranceMode !== "auto" &&
        values.fragranceMode !== "none"
    ) {
        const fragranceValue = parseLocalizedNumber(values.fragranceValue)

        if (
            !values.fragranceValue.trim() ||
            !Number.isFinite(fragranceValue) ||
            fragranceValue <= 0
        ) {
            return "Ange en mängd för doftfördelningen som är större än 0."
        }

        if (
            values.fragranceMode === "pct" &&
            fragranceValue > 100
        ) {
            return "Ange en procent mellan 0 och 100."
        }
    }

    return null
}
