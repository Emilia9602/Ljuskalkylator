import { ChevronDown } from "lucide-react"
import FormField from "../../ui/FormField"
import { MATERIAL_TYPES } from "../MaterialInfo"
import type { MaterialType } from "../../../types/material.types"

interface MaterialBasicInfoProps {
    name: string
    onNameChange: (value: string) => void
    materialType: MaterialType
    onMaterialTypeChange: (type: MaterialType) => void
    fieldErrors: Record<string, string>
    fieldClass: (missing: boolean, hasError?: boolean) => string
    selectClass: () => string
}

function MaterialBasicInfo({
    name,
    onNameChange,
    materialType,
    onMaterialTypeChange,
    fieldErrors,
    fieldClass,
    selectClass,
}: MaterialBasicInfoProps) {
    return (
        <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                Grundinformation
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                    id="material-name"
                    label="Materialnamn"
                    required
                    className="sm:col-span-2"
                >
                    <input
                        id="material-name"
                        type="text"
                        value={name}
                        onChange={(event) => onNameChange(event.target.value)}
                        placeholder="Ange materialnamn"
                        required
                        aria-invalid={Boolean(fieldErrors.name)}
                        className={fieldClass(
                            false,
                            Boolean(fieldErrors.name)
                        )}
                    />

                    {fieldErrors.name && (
                        <p className="text-xs text-danger">
                            {fieldErrors.name}
                        </p>
                    )}
                </FormField>

                <FormField
                    id="material-type"
                    label="Materialtyp"
                    required
                    className="sm:col-span-2"
                >
                    <div className="relative">
                        <select
                            id="material-type"
                            value={materialType}
                            onChange={(event) => {
                                const selectedType = MATERIAL_TYPES.find(
                                    (type) =>
                                        type.value === event.target.value
                                )

                                if (selectedType) {
                                    onMaterialTypeChange(selectedType.value)
                                }
                            }}
                            className={selectClass()}
                        >
                            {MATERIAL_TYPES.map((type) => (
                                <option
                                    key={type.value}
                                    value={type.value}
                                >
                                    {type.label}
                                </option>
                            ))}
                        </select>

                        <ChevronDown
                            size={18}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-accent"
                            aria-hidden="true"
                        />
                    </div>
                </FormField>
            </div>
        </div>
    )
}

export default MaterialBasicInfo
