import type {
    TemplateIngredientInput,
    TemplateSaveInput,
} from "../../../services/template.service"
import type {
    TemplateWithIngredients,
    TemplateType,
    TemplateFragranceMode,
    TemplateIngredientUnit,
} from "../../../types/template.types"

export type TemplateFormMode = "create" | "edit" | "rename"

export interface WaxFormRow {
    rowId: number
    materialId: string | null
    amount: string
}

export interface DyeFormRow {
    rowId: number
    materialId: string | null
    amount: string
    unit: TemplateIngredientUnit
}

export type TemplateFragranceFormMode = TemplateFragranceMode | "none"

export interface TemplateFormValues {
    name: string
    type: TemplateType
    description: string
    referenceWeight: string
    amountUnit: "g" | "pct"
    waxRows: WaxFormRow[]
    dyeRows: DyeFormRow[]
    fragranceMode: TemplateFragranceFormMode
    fragranceValue: string
}

export interface TemplateFormProps {
    mode: TemplateFormMode
    template?: TemplateWithIngredients | null
    initialValues?: TemplateFormValues
    onSave: (
        input: TemplateSaveInput,
        ingredients: TemplateIngredientInput[]
    ) => Promise<void>
    onRename?: (name: string) => Promise<void>
    onCancel: () => void
}

export interface TemplateFormErrors {
    name: string
    form: string
}
