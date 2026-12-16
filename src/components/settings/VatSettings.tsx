import { Percent } from "lucide-react"

type VatSettingsProps = {
    value: string
    onChange: (value: string) => void
    inputClass: string
    isValidNumber: (
        value: string,
        min: number,
        max: number,
        maxExclusive?: boolean
    ) => boolean
}

function VatSettings({
    value,
    onChange,
    inputClass,
    isValidNumber,
}: VatSettingsProps) {
    const isValid = isValidNumber(value, 0, 100)

    return (
        <div className="flex flex-col gap-[18px]">
            <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-icon-surface text-accent">
                    <Percent
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div>
                    <h2 className="text-lg font-semibold leading-tight text-foreground">
                        Moms
                    </h2>

                    <p className="mt-1 text-sm leading-relaxed text-muted">
                        Används för att visa priser både inklusive och exklusive moms.
                    </p>
                </div>
            </div>

            <label
                htmlFor="default-vat"
                className="block"
            >
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                    Standardmomssats
                </span>

                <span className="flex items-center gap-2">
                    <input
                        id="default-vat"
                        type="text"
                        inputMode="decimal"
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                        aria-invalid={!isValid}
                        aria-describedby="default-vat-error default-vat-help"
                        className={`${inputClass} min-h-[46px] w-full rounded-xl text-[15px] sm:max-w-[240px] ${isValid
                                ? ""
                                : "border-danger focus:border-danger"
                            }`}
                    />

                    <span className="text-[13px] text-muted">%</span>
                </span>

                {!isValid && (
                    <span
                        id="default-vat-error"
                        className="mt-1.5 block text-xs font-semibold text-danger"
                    >
                        Ange en momssats mellan 0 och 100 %.
                    </span>
                )}

                <span
                    id="default-vat-help"
                    className="mt-2 block text-xs leading-relaxed text-muted"
                >
                    I Sverige är normalskattesatsen 25 %.
                </span>
            </label>
        </div>
    )
}

export default VatSettings
