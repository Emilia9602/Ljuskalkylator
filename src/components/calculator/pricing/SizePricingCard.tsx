import type {
    CandlePricing,
    CandleSize,
    CustomPriceBasis,
    PricingMethod,
} from "../../../types/recipe.types";
import type { SizeCost } from "../../../utils/calculations/calculateCosts";
import { calculatePricing } from "../../../utils/calculations/calculatePricing";
import FormField from "../../ui/FormField";
import SegmentedControl from "../../ui/SegmentedControl";

interface SizePricingCardProps {
    size: CandleSize;
    sizeCost?: SizeCost | null;
    onPricingChange: (pricing: CandlePricing) => void;
    showErrors?: boolean;
}

interface PricingDisplayResult {
    costPerText: string;
    hasKnownCost: boolean;
    incomplete: boolean;
    suggestionMainText: string;
    suggestionSubText: string;
    customPriceMainText: string;
    customPriceSubText: string;
    leftMainText: string;
    leftSubText: string;
    leftTotalText: string;
    leftIsNegative: boolean;
}

function formatCurrency(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        style: "currency",
        currency: "SEK",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatPercentage(value: number): string {
    return new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }).format(value);
}

function parseInputNumber(value: string): number {
    return Number(value.replace(",", "."));
}

function SizePricingCard({
    size,
    sizeCost = null,
    onPricingChange,
    showErrors = false,
}: SizePricingCardProps) {
    const pricing = size.pricing;

    const updatePricing = (changes: Partial<CandlePricing>) => {
        onPricingChange({
            ...pricing,
            ...changes,
        });
    };

    const methodOptions: {
        value: PricingMethod;
        label: string;
    }[] = [
            { value: "markup", label: "Påslag" },
            { value: "margin", label: "Marginal" },
        ];

    const basisOptions: {
        value: CustomPriceBasis;
        label: string;
    }[] = [
            { value: "inclVat", label: "Inkl. moms" },
            { value: "exclVat", label: "Exkl. moms" },
        ];

    const isMarkup = pricing.method === "markup";

    const pricingResult = sizeCost
        ? calculatePricing(pricing, sizeCost)
        : null;

    const result: PricingDisplayResult = {
        costPerText: "–",
        hasKnownCost: false,
        incomplete: false,
        suggestionMainText: "Kan inte beräknas än",
        suggestionSubText: "",
        customPriceMainText: "Kan inte beräknas än",
        customPriceSubText: "",
        leftMainText: "Kan inte beräknas än",
        leftSubText: "",
        leftTotalText: "Kan inte beräknas än",
        leftIsNegative: false,
    };

    if (sizeCost && pricingResult) {
        const isComplete = pricingResult.status === "complete";

        result.hasKnownCost =
            isComplete ||
            sizeCost.materials.some(
                (material) => material.costPerCandle !== null,
            ) ||
            sizeCost.parts.some((part) =>
                part.materials.some(
                    (material) => material.costPerCandle !== null,
                ),
            );

        result.incomplete = !isComplete && result.hasKnownCost;

        if (isComplete) {
            result.costPerText =
                pricingResult.costPerCandle !== null
                    ? formatCurrency(pricingResult.costPerCandle)
                    : "–";
        } else if (result.hasKnownCost) {
            result.costPerText =
                formatCurrency(sizeCost.knownCostPerCandle);
        }

        // Prisförslag
        if (
            pricingResult.recommendedPriceInclVat !== null &&
            pricingResult.recommendedPriceExclVat !== null
        ) {
            result.suggestionMainText =
                `${formatCurrency(pricingResult.recommendedPriceInclVat)} inkl. moms`;

            result.suggestionSubText =
                `${formatCurrency(pricingResult.recommendedPriceExclVat)} exkl. moms`;
        } else if (pricingResult.recommendedPriceInclVat !== null) {
            result.suggestionMainText =
                `${formatCurrency(pricingResult.recommendedPriceInclVat)} inkl. moms`;
        } else if (pricingResult.recommendedPriceExclVat !== null) {
            result.suggestionMainText =
                `${formatCurrency(pricingResult.recommendedPriceExclVat)} exkl. moms`;
        }

        // Eget försäljningspris
        if (pricingResult.usesCustomPrice) {
            const inclVat = pricingResult.sellingPriceInclVat;
            const exclVat = pricingResult.sellingPriceExclVat;

            if (pricing.customBasis === "exclVat") {
                if (exclVat !== null) {
                    result.customPriceMainText =
                        `${formatCurrency(exclVat)} exkl. moms`;
                    result.customPriceSubText =
                        inclVat !== null
                            ? `${formatCurrency(inclVat)} inkl. moms`
                            : "";
                } else if (inclVat !== null) {
                    result.customPriceMainText =
                        `${formatCurrency(inclVat)} inkl. moms`;
                }
            } else {
                if (inclVat !== null) {
                    result.customPriceMainText =
                        `${formatCurrency(inclVat)} inkl. moms`;
                    result.customPriceSubText =
                        exclVat !== null
                            ? `${formatCurrency(exclVat)} exkl. moms`
                            : "";
                } else if (exclVat !== null) {
                    result.customPriceMainText =
                        `${formatCurrency(exclVat)} exkl. moms`;
                }
            }
        }

        // Belopp kvar per ljus
        if (pricingResult.remainingAmount !== null) {
            const amount = pricingResult.remainingAmount;
            const percentage = pricingResult.remainingPercentage;

            result.leftMainText = formatCurrency(amount);

            result.leftSubText =
                percentage !== null
                    ? `${formatPercentage(percentage)} % av priset`
                    : "";

            result.leftIsNegative = amount < 0;

            result.leftTotalText = formatCurrency(
                amount * sizeCost.quantity,
            );
        } else if (pricingResult.knownRemainingAmount !== null) {
            const amount = pricingResult.knownRemainingAmount;
            const percentage = pricingResult.knownRemainingPercentage;

            result.leftMainText = `Högst ${formatCurrency(amount)}`;

            result.leftSubText =
                percentage !== null
                    ? `högst ${formatPercentage(percentage)} % av priset`
                    : "";

            result.leftIsNegative = amount < 0;

            result.leftTotalText =
                `Högst ${formatCurrency(amount * sizeCost.quantity)}`;
        }
    }

    const methodValue = isMarkup ? pricing.markup : pricing.margin;
    const methodNumber = parseInputNumber(methodValue);
    const vatNumber = parseInputNumber(pricing.vat);
    const customPrice = pricing.customPrice.trim();
    const customPriceNumber = parseInputNumber(customPrice);

    const methodError =
        showErrors &&
            (methodValue.trim() === "" ||
                !Number.isFinite(methodNumber) ||
                (isMarkup
                    ? methodNumber < 0
                    : methodNumber < 0 || methodNumber >= 100))
            ? methodValue.trim() === ""
                ? "Ange ett värde."
                : isMarkup
                    ? "Påslaget kan inte vara negativt."
                    : "Marginalen måste vara mellan 0 och 99 %."
            : "";

    const vatError =
        showErrors &&
            (pricing.vat.trim() === "" ||
                !Number.isFinite(vatNumber) ||
                vatNumber < 0)
            ? pricing.vat.trim() === ""
                ? "Ange ett värde."
                : "Momsen kan inte vara negativ."
            : "";

    const customPriceError =
        showErrors &&
            customPrice !== "" &&
            (!Number.isFinite(customPriceNumber) ||
                customPriceNumber <= 0)
            ? "Ange ett pris större än 0, eller lämna fältet tomt."
            : "";

    const labelClassName =
        "mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent";

    const fieldClassName =
        "flex min-h-11 items-center overflow-hidden rounded-xl border border-border bg-background focus-within:border-accent";

    const inputClassName =
        "w-full min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-foreground outline-none max-sm:text-[15px]";

    const unitClassName =
        "whitespace-nowrap px-3 text-[13px] text-muted";

    const errorClassName =
        "mt-1.5 text-[13px] font-semibold text-danger";

    const resultRowClassName =
        "flex items-start justify-between gap-3 text-sm";

    const resultValueClassName =
        "flex shrink-0 flex-col items-end text-right";

    const mainValueClassName =
        "whitespace-nowrap text-sm font-semibold tabular-nums text-foreground";

    const secondaryValueClassName =
        "whitespace-nowrap text-xs tabular-nums text-muted";

    return (
        <div className="flex min-w-0 flex-col gap-2.5 rounded-[14px] border border-[#EADBC2] bg-surface p-3.5">
            {/* Rubrik */}
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-sm font-semibold text-foreground">
                    {size.name}
                </h3>

                <span className="text-xs text-muted">
                    Material{" "}
                    {result.incomplete && "minst "}
                    {result.costPerText} per ljus
                </span>
            </div>

            {/* Beräkningsmetod */}
            <div>
                <span className={labelClassName}>
                    Prisförslag baseras på
                </span>

                <SegmentedControl
                    value={pricing.method}
                    onChange={(value) =>
                        updatePricing({ method: value })
                    }
                    options={methodOptions}
                    ariaLabel="Välj metod för prisförslag"
                />
            </div>

            {/* Påslag / marginal och moms */}
            <div className="grid grid-cols-2 gap-2.5">
                <FormField
                    id={`pricing-method-${size.id}`}
                    label={isMarkup ? "Påslag" : "Marginal"}
                    required
                    labelClassName={labelClassName}
                    className="gap-0"
                >
                    <div
                        className={`${fieldClassName} ${methodError ? "border-danger" : ""
                            }`}
                    >
                        <input
                            id={`pricing-method-${size.id}`}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            max={isMarkup ? undefined : "99"}
                            step="any"
                            required
                            value={methodValue}
                            onChange={(event) =>
                                updatePricing(
                                    isMarkup
                                        ? { markup: event.target.value }
                                        : { margin: event.target.value },
                                )
                            }
                            className={inputClassName}
                        />

                        <span className={unitClassName}>%</span>
                    </div>

                    {methodError && (
                        <p className={errorClassName}>{methodError}</p>
                    )}
                </FormField>

                <FormField
                    id={`pricing-vat-${size.id}`}
                    label="Moms"
                    required
                    labelClassName={labelClassName}
                    className="gap-0"
                >
                    <div
                        className={`${fieldClassName} ${vatError ? "border-danger" : ""
                            }`}
                    >
                        <input
                            id={`pricing-vat-${size.id}`}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="any"
                            required
                            value={pricing.vat}
                            onChange={(event) =>
                                updatePricing({
                                    vat: event.target.value,
                                })
                            }
                            className={inputClassName}
                        />

                        <span className={unitClassName}>%</span>
                    </div>

                    {vatError && (
                        <p className={errorClassName}>{vatError}</p>
                    )}
                </FormField>
            </div>

            {/* Eget försäljningspris */}
            <FormField
                id={`pricing-custom-${size.id}`}
                label="Eget försäljningspris (valfritt)"
                labelClassName={labelClassName}
                className="gap-0"
            >
                <div className="flex flex-wrap items-center gap-2">
                    <div className="min-w-[140px] flex-[1_1_140px]">
                        <div
                            className={`${fieldClassName} ${customPriceError ? "border-danger" : ""
                                }`}
                        >
                            <input
                                id={`pricing-custom-${size.id}`}
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="any"
                                value={pricing.customPrice}
                                onChange={(event) =>
                                    updatePricing({
                                        customPrice: event.target.value,
                                    })
                                }
                                placeholder="Prisförslaget används"
                                className={inputClassName}
                            />

                            <span className={unitClassName}>kr/st</span>
                        </div>
                    </div>

                    <div className="grid min-h-11 w-full grid-cols-2 [&>*]:col-span-2 [&>*]:w-full [&_button]:whitespace-nowrap">
                        <SegmentedControl
                            value={pricing.customBasis}
                            onChange={(value) =>
                                updatePricing({ customBasis: value })
                            }
                            options={basisOptions}
                            ariaLabel="Välj om eget pris anges inklusive eller exklusive moms"
                        />
                    </div>
                </div>

                {customPriceError && (
                    <p className={errorClassName}>
                        {customPriceError}
                    </p>
                )}
            </FormField>

            {/* Prisresultat */}
            <div className="flex flex-col gap-2 border-t border-[#EADBC2] pt-2.5">
                {/* Prisförslag */}
                <div className={resultRowClassName}>
                    <span className="min-w-0 text-foreground">
                        Prisförslag
                    </span>

                    <div className={resultValueClassName}>
                        <span className={mainValueClassName}>
                            {result.suggestionMainText}
                        </span>

                        {result.suggestionSubText && (
                            <span className={secondaryValueClassName}>
                                {result.suggestionSubText}
                            </span>
                        )}
                    </div>
                </div>

                {/* Eget pris */}
                <div className="mx-[-4px] flex flex-col gap-1 rounded-xl bg-[#F1E8DA] px-3 py-2.5 text-sm">
                    <div className="flex items-baseline gap-1.5">
                        <span className="font-semibold text-foreground">
                            Eget pris
                        </span>

                        <span className="text-xs text-muted">
                            används
                        </span>
                    </div>

                    {pricingResult?.usesCustomPrice ? (
                        <div className="flex flex-col items-start">
                            <span className={mainValueClassName}>
                                {result.customPriceMainText}
                            </span>

                            {result.customPriceSubText && (
                                <span className={secondaryValueClassName}>
                                    {result.customPriceSubText}
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="text-xs text-muted">
                            Inget – prisförslaget används
                        </span>
                    )}
                </div>

                {result.incomplete && (
                    <p className="text-xs text-danger">
                        Baserat på ofullständig materialkostnad.
                    </p>
                )}

                {/* Belopp kvar per ljus */}
                <div
                    className={`${resultRowClassName} border-t border-[#EADBC2] pt-2.5`}
                >
                    <span className="min-w-0 font-bold text-foreground">
                        Belopp kvar per ljus
                    </span>

                    <div className={resultValueClassName}>
                        <span
                            className={`whitespace-nowrap text-sm font-semibold tabular-nums ${result.leftIsNegative
                                ? "text-danger"
                                : "text-foreground"
                                }`}
                        >
                            {result.leftMainText}
                        </span>

                        {result.leftSubText && (
                            <span
                                className={`whitespace-nowrap text-xs tabular-nums ${result.leftIsNegative
                                    ? "text-danger"
                                    : "text-muted"
                                    }`}
                            >
                                {result.leftSubText}
                            </span>
                        )}
                    </div>
                </div>

                {/* För hela storleken */}
                <div className={resultRowClassName}>
                    <span className="min-w-0 text-foreground">
                        För hela storleken ({sizeCost?.quantity ?? "–"} ljus)
                    </span>

                    <div className={resultValueClassName}>
                        <span
                            className={`whitespace-nowrap text-sm font-semibold tabular-nums ${result.leftIsNegative
                                ? "text-danger"
                                : "text-foreground"
                                }`}
                        >
                            {result.leftTotalText}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SizePricingCard;
