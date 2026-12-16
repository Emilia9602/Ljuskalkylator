import { ChevronDown, Info } from "lucide-react"
import type { TemplateFragranceFormMode } from "./template-form.types"

interface TemplateFragranceSectionProps {
    mode: TemplateFragranceFormMode
    value: string
    valueError?: string
    onModeChange: (mode: TemplateFragranceFormMode) => void
    onValueChange: (value: string) => void
}

const labelClassName =
    "mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-[#8C6843]"

const fieldClassName =
    "min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"

const fragranceOptions: Array<{
    value: TemplateFragranceFormMode
    label: string
}> = [
        {
            value: "none",
            label: "Ingen sparad – delen får Auto",
        },
        {
            value: "auto",
            label: "Auto (efter färdig vikt)",
        },
        {
            value: "pct",
            label: "Procent av storlekens doft",
        },
        {
            value: "g",
            label: "Fast mängd i gram",
        },
    ]

function TemplateFragranceSection({
    mode,
    value,
    valueError,
    onModeChange,
    onValueChange,
}: TemplateFragranceSectionProps) {
    const hasFixedValue = mode === "pct" || mode === "g"

    function handleModeChange(nextMode: TemplateFragranceFormMode) {
        onModeChange(nextMode)

        if (nextMode === "none" || nextMode === "auto") {
            onValueChange("")
        }
    }

    return (
        <section className="flex flex-col gap-3">
            <div>
                <label
                    htmlFor="template-fragrance-mode"
                    className={labelClassName}
                >
                    Doftfördelning (referens)
                </label>

                <div className="flex flex-wrap gap-2">
                    <div className="relative min-w-0 flex-[1_1_220px]">
                        <select
                            id="template-fragrance-mode"
                            value={mode}
                            onChange={(event) =>
                                handleModeChange(
                                    event.target.value as TemplateFragranceFormMode
                                )
                            }
                            aria-label="Doftfördelning"
                            className={`${fieldClassName} appearance-none pr-10`}
                        >
                            {fragranceOptions.map((option) => (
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

                    {hasFixedValue && (
                        <div
                            className={`flex min-h-11 flex-[0_0_140px] items-center overflow-hidden rounded-xl border bg-surface transition focus-within:border-accent focus-within:ring-1 focus-within:ring-accent ${valueError
                                    ? "border-[#9B6257]"
                                    : "border-border"
                                }`}
                        >
                            <input
                                id="template-fragrance-value"
                                type="text"
                                inputMode="decimal"
                                value={value}
                                onChange={(event) =>
                                    onValueChange(event.target.value)
                                }
                                placeholder="0"
                                aria-label="Värde för doftfördelning"
                                aria-invalid={Boolean(valueError)}
                                aria-describedby={
                                    valueError
                                        ? "template-fragrance-error"
                                        : undefined
                                }
                                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted"
                            />

                            <span
                                aria-hidden="true"
                                className="px-3 text-[13px] font-semibold text-muted"
                            >
                                {mode === "pct" ? "%" : "g"}
                            </span>
                        </div>
                    )}
                </div>

                {valueError && hasFixedValue && (
                    <p
                        id="template-fragrance-error"
                        role="alert"
                        className="mt-1.5 text-xs font-semibold text-[#9B6257]"
                    >
                        {valueError}
                    </p>
                )}
            </div>

            <div className="flex gap-2.5 rounded-[14px] border border-[#E6D3B4] bg-[#EFE4D2] px-4 py-3">
                <Info
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#8C6843]"
                />

                <p className="text-sm leading-relaxed text-[#5C4630]">
                    Mallen sparar bara delens doftfördelning. Receptets
                    doftolja och doftprocenten per ljusstorlek sparas inte
                    i mallen och ändras aldrig av den.
                </p>
            </div>
        </section>
    )
}

export default TemplateFragranceSection
