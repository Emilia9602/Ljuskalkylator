import { ChevronDown } from "lucide-react"
import type { TemplateFormValues } from "./template-form.types"

type EditableTemplateFields = Pick<
    TemplateFormValues,
    "name" | "type" | "description" | "referenceWeight" | "amountUnit"
>

interface TemplateFormFieldsProps {
    values: EditableTemplateFields
    onChange: (updates: Partial<EditableTemplateFields>) => void
    nameError?: string
}

const labelClassName =
    "mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]"

const fieldClassName =
    "min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"

function TemplateFormFields({
    values,
    onChange,
    nameError,
}: TemplateFormFieldsProps) {
    return (
        <div className="flex flex-col gap-5">
            {/* Mallnamn */}
            <div className="flex flex-col gap-1.5">
                <label htmlFor="template-name" className={labelClassName}>
                    Mallnamn{" "}
                    <span
                        className="font-bold text-[#9B6257]"
                        aria-hidden="true"
                    >
                        *
                    </span>
                </label>

                <input
                    id="template-name"
                    type="text"
                    value={values.name}
                    onChange={(event) =>
                        onChange({ name: event.target.value })
                    }
                    className={fieldClassName}
                    placeholder="T.ex. toppdekoration"
                    maxLength={100}
                    required
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={
                        nameError ? "template-name-error" : undefined
                    }
                />

                {nameError && (
                    <p
                        id="template-name-error"
                        role="alert"
                        className="-mt-1.5 text-[13px] font-semibold text-[#9B6257]"
                    >
                        {nameError}
                    </p>
                )}
            </div>

            {/* Typ */}
            <div>
                <span className={labelClassName}>Typ</span>

                <div
                    role="group"
                    aria-label="Typ av del"
                    className="inline-flex gap-1.5 rounded-[14px] border border-[#E6D3B4] bg-[#EFE4D2] p-1.5"
                >
                    <button
                        type="button"
                        onClick={() => onChange({ type: "layer" })}
                        aria-pressed={values.type === "layer"}
                        className={`min-h-10 whitespace-nowrap rounded-[10px] border px-[14px] text-sm font-semibold text-[#342D26] transition ${values.type === "layer"
                                ? "border-[#C8A97E] bg-[#D9BE95]"
                                : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                            }`}
                    >
                        Lager
                    </button>

                    <button
                        type="button"
                        onClick={() => onChange({ type: "decoration" })}
                        aria-pressed={values.type === "decoration"}
                        className={`min-h-10 whitespace-nowrap rounded-[10px] border px-[14px] text-sm font-semibold text-[#342D26] transition ${values.type === "decoration"
                                ? "border-[#C8A97E] bg-[#D9BE95]"
                                : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                            }`}
                    >
                        Dekoration
                    </button>
                </div>
            </div>

            {/* Beskrivning */}
            <div>
                <label
                    htmlFor="template-description"
                    className={labelClassName}
                >
                    Beskrivning
                </label>

                <textarea
                    id="template-description"
                    value={values.description}
                    onChange={(event) =>
                        onChange({ description: event.target.value })
                    }
                    className={`${fieldClassName} min-h-20 resize-y py-2.5`}
                    placeholder="Valfri beskrivning"
                    rows={3}
                />
            </div>

            {/* Standardmängd */}
            <div>
                <label
                    htmlFor="template-reference-weight"
                    className={labelClassName}
                >
                    Standardmängd{" "}
                    <span
                        className="font-bold text-[#9B6257]"
                        aria-hidden="true"
                    >
                        *
                    </span>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                    <input
                        id="template-reference-weight"
                        type="number"
                        min="0.01"
                        step="any"
                        value={values.referenceWeight}
                        onChange={(event) =>
                            onChange({
                                referenceWeight: event.target.value,
                            })
                        }
                        className={fieldClassName}
                        aria-label="Standardmängd"
                        placeholder="Mängd"
                    />

                    <div className="relative">
                        <select
                            id="template-amount-unit"
                            value={values.amountUnit}
                            onChange={(event) =>
                                onChange({
                                    amountUnit: event.target.value as "g" | "pct",
                                })
                            }
                            className={`${fieldClassName} appearance-none pr-10`}
                            aria-label="Enhet för standardmängd"
                        >
                            <option value="pct">% av ljuset</option>
                            <option value="g">gram</option>
                        </select>

                        <ChevronDown
                            size={16}
                            aria-hidden="true"
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"
                        />
                    </div>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-[#6B625A]">
                    Mängden anpassas automatiskt efter ljusets storlek när
                    mallen används.
                </p>
            </div>
        </div>
    )
}

export default TemplateFormFields
