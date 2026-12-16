type CandleSettingsProps = {
    value: string
    onChange: (value: string) => void
    inputClass: string
    isValidNumber: (
        value: string,
        min: number,
        max: number,
        maxExclusive?: boolean
    ) => boolean
    parseNumber: (value: string) => number
    formatPrice: (value: number) => string
}

function formatVolume(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        maximumFractionDigits: 2,
    }).format(value)
}

function CandleSettings({
    value,
    onChange,
    inputClass,
    isValidNumber,
    parseNumber,
}: CandleSettingsProps) {
    const isValid = isValidNumber(value, 1, 100)

    const fillVolume = isValid
        ? formatVolume((200 * parseNumber(value)) / 100)
        : "–"

    return (
        <label
            htmlFor="default-fill"
            className="flex flex-col"
        >
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Standardfyllnadsgrad
            </span>

            <div className="flex w-full max-w-[240px] items-center gap-2">
                <input
                    id="default-fill"
                    type="text"
                    inputMode="decimal"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    aria-invalid={!isValid}
                    aria-describedby={
                        !isValid
                            ? "default-fill-error default-fill-example"
                            : "default-fill-example"
                    }
                    className={`${inputClass} min-h-[46px] w-full rounded-xl px-3 text-[15px] ${isValid
                            ? "focus:border-accent"
                            : "border-danger focus:border-danger"
                        }`}
                />

                <span className="shrink-0 text-[13px] text-muted">
                    %
                </span>
            </div>

            {!isValid && (
                <span
                    id="default-fill-error"
                    className="mt-1.5 text-xs font-semibold text-danger"
                    role="alert"
                >
                    Ange en fyllnadsgrad mellan 1 och 100 %.
                </span>
            )}

            <span
                id="default-fill-example"
                className="mt-1.5 text-xs leading-relaxed text-muted"
            >
                Exempel: en behållare på 200 ml fylls med{" "}
                <strong className="font-semibold text-foreground">
                    {fillVolume}
                </strong>{" "}
                ml.
            </span>
        </label>
    )
}

export default CandleSettings
