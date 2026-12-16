import type { PricingMethod } from "../../types/settings.types"

type PricingSettingsProps = {
    pricingMethod: PricingMethod
    markup: string
    margin: string
    inputClass: string
    onPricingMethodChange: (method: PricingMethod) => void
    onMarkupChange: (value: string) => void
    onMarginChange: (value: string) => void
    parseNumber: (value: string) => number
    formatPrice: (value: number) => string
}

function PricingSettings({
    pricingMethod,
    markup,
    margin,
    inputClass,
    onPricingMethodChange,
    onMarkupChange,
    onMarginChange,
    parseNumber,
    formatPrice,
}: PricingSettingsProps) {
    const isMarkup = pricingMethod === "markup"
    const activeValue = isMarkup ? markup : margin

    const normalizedValue = activeValue.trim().replace(",", ".")
    const numericValue = Number(normalizedValue)

    const isNumericValue =
        normalizedValue !== "" &&
        Number.isFinite(numericValue)

    const isValidValue = isNumericValue &&
        (isMarkup
            ? numericValue >= 0
            : numericValue >= 0 && numericValue < 100)

    const errorMessage = !isNumericValue
        ? "Ange ett giltigt tal."
        : isMarkup
            ? numericValue < 0
                ? "Ange ett påslag på 0 % eller mer."
                : ""
            : numericValue < 0 || numericValue >= 100
                ? "Marginalen måste vara mellan 0 och 99 %."
                : ""

    const suggestedPrice = isValidValue
        ? isMarkup
            ? 20 * (1 + parseNumber(markup) / 100)
            : 20 / (1 - parseNumber(margin) / 100)
        : null

    const formattedPrice =
        suggestedPrice !== null && Number.isFinite(suggestedPrice)
            ? formatPrice(suggestedPrice)
            : "–"

    return (
        <div className="flex flex-col gap-[18px]">
            {/* Metodväljare */}
            <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                    Standardmetod
                </p>

                <div
                    role="group"
                    aria-label="Metod för prisberäkning"
                    className="inline-flex w-full gap-1.5 rounded-[14px] border border-border bg-icon-default-bg p-1.5 sm:w-auto"
                >
                    {(["markup", "margin"] as const).map((method) => {
                        const isActive = pricingMethod === method

                        return (
                            <button
                                key={method}
                                type="button"
                                onClick={() => onPricingMethodChange(method)}
                                aria-pressed={isActive}
                                className={`min-h-10 flex-1 rounded-[10px] border px-4 py-1.5 text-sm font-semibold text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none ${isActive
                                    ? "border-[#C8A97E] bg-accent-light"
                                    : "border-[#EADBC2] bg-[#F8F4EC] hover:border-accent-light hover:bg-surface"
                                    }`}
                            >
                                {method === "markup" ? "Påslag" : "Marginal"}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Värdefält */}
            <div>
                <label
                    htmlFor="default-pricing-value"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent"
                >
                    {isMarkup ? "Standardpåslag" : "Standardmarginal"}
                </label>

                <div className="flex items-center gap-2">
                    <input
                        id="default-pricing-value"
                        type="text"
                        inputMode="decimal"
                        value={activeValue}
                        onChange={(event) => {
                            if (isMarkup) {
                                onMarkupChange(event.target.value)
                            } else {
                                onMarginChange(event.target.value)
                            }
                        }}
                        aria-invalid={!isValidValue}
                        aria-describedby={
                            !isValidValue
                                ? "pricing-value-error"
                                : undefined
                        }
                        className={`${inputClass} min-h-[46px] w-full rounded-xl text-[15px] sm:max-w-[240px] ${!isValidValue
                            ? "border-danger focus:border-danger"
                            : ""
                            }`}
                    />

                    <span className="text-[13px] text-muted">%</span>
                </div>

                {!isValidValue && (
                    <p
                        id="pricing-value-error"
                        role="alert"
                        className="mt-1.5 text-xs font-semibold text-danger"
                    >
                        {errorMessage}
                    </p>
                )}
            </div>

            {/* Förklaringsrutor */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                    className={`flex flex-col gap-1 rounded-[14px] border p-[14px] sm:px-4 ${isMarkup
                        ? "border-[#C8A97E] bg-[#F6EDDF]"
                        : "border-border-soft bg-background"
                        }`}
                >
                    <p className="text-sm font-bold text-foreground">
                        Påslag
                    </p>

                    <p className="text-[13px] leading-relaxed text-muted">
                        Procent som läggs <em>ovanpå</em> materialkostnaden.
                        100 % påslag på 20 kr ger 40 kr.
                    </p>
                </div>

                <div
                    className={`flex flex-col gap-1 rounded-[14px] border p-[14px] sm:px-4 ${!isMarkup
                        ? "border-[#C8A97E] bg-[#F6EDDF]"
                        : "border-border-soft bg-background"
                        }`}
                >
                    <p className="text-sm font-bold text-foreground">
                        Marginal
                    </p>

                    <p className="text-[13px] leading-relaxed text-muted">
                        Andel av <em>försäljningspriset</em> som blir kvar
                        efter materialkostnaden. 50 % marginal på 20 kr ger
                        40 kr.
                    </p>
                </div>
            </div>

            {/* Levande exempel */}
            <p className="text-xs leading-relaxed text-muted">
                Med dina värden: materialkostnad 20 kr ger ett prisförslag på{" "}
                <strong className="font-bold text-foreground">
                    {formattedPrice} kr
                </strong>{" "}
                exkl. moms.
            </p>
        </div>
    )
}

export default PricingSettings
