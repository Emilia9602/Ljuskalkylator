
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
    suggestionText: string;
    incomplete: boolean;
    leftPerText: string;
    leftTotalText: string;
    customPriceText: string;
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

function formatPricePair(
    inclVat: number | null,
    exclVat: number | null,
): string {
    if (inclVat !== null && exclVat !== null) {
        return `${formatCurrency(inclVat)} inkl. · ${formatCurrency(exclVat)} exkl. moms`;
    }

    if (exclVat !== null) {
        return `${formatCurrency(exclVat)} exkl. moms`;
    }

    if (inclVat !== null) {
        return `${formatCurrency(inclVat)} inkl. moms`;
    }

    return "Kan inte beräknas än";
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
        suggestionText: "Kan inte beräknas än",
        incomplete: false,
        leftPerText: "Kan inte beräknas än",
        leftTotalText: "–",
        customPriceText: "Kan inte beräknas än",
        leftIsNegative: false,
    };

    if (sizeCost && pricingResult) {
        const isComplete = pricingResult.status === "complete";

        result.hasKnownCost =
            isComplete ||
            sizeCost.materials.some(
                (material) => material.costPerCandle !== null,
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

        result.suggestionText = formatPricePair(
            pricingResult.recommendedPriceInclVat,
            pricingResult.recommendedPriceExclVat,
        );

        if (pricingResult.usesCustomPrice) {
            result.customPriceText = formatPricePair(
                pricingResult.sellingPriceInclVat,
                pricingResult.sellingPriceExclVat,
            );
        }

        if (pricingResult.remainingAmount !== null) {
            const amount = pricingResult.remainingAmount;
            const percentage = pricingResult.remainingPercentage;

            result.leftPerText =
                percentage !== null
                    ? `${formatCurrency(amount)} (${formatPercentage(percentage)} %)`
                    : formatCurrency(amount);

            result.leftIsNegative = amount < 0;

            result.leftTotalText =
                `${formatCurrency(amount * sizeCost.quantity)} för ${sizeCost.quantity} ljus`;
        } else if (pricingResult.knownRemainingAmount !== null) {
            const amount = pricingResult.knownRemainingAmount;
            const percentage = pricingResult.knownRemainingPercentage;

            result.leftPerText =
                percentage !== null
                    ? `Högst ${formatCurrency(amount)} (högst ${formatPercentage(percentage)} %)`
                    : `Högst ${formatCurrency(amount)}`;

            result.leftIsNegative = amount < 0;

            result.leftTotalText =
                `Högst ${formatCurrency(amount * sizeCost.quantity)} för ${sizeCost.quantity} ljus`;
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

    const leftValueClassName =
        `max-w-[45%] text-right text-sm font-semibold tabular-nums ${result.leftIsNegative ? "text-danger" : "text-foreground"
        }`;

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

                    <div className="flex min-h-11 shrink-0 items-center">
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
                <div className="flex items-baseline justify-between gap-3">
                    <span className="max-w-[55%] text-sm text-foreground">
                        Prisförslag
                    </span>

                    <span className="max-w-[45%] text-right text-sm font-semibold tabular-nums text-foreground">
                        {result.suggestionText}
                    </span>
                </div>

                {pricingResult?.usesCustomPrice && (
                    <div className="-mx-1 flex flex-wrap items-baseline justify-between gap-2 rounded-[10px] bg-[#F1E8DA] px-2.5 py-2">
                        <span className="text-sm font-semibold text-foreground">
                            Eget pris{" "}
                            <span className="text-xs font-normal text-muted">
                                används
                            </span>
                        </span>

                        <span className="text-right text-sm font-semibold tabular-nums text-foreground">
                            {result.customPriceText}
                        </span>
                    </div>
                )}

                {result.incomplete && (
                    <p className="text-xs text-danger">
                        Baserat på ofullständig materialkostnad.
                    </p>
                )}

                <div className="flex items-baseline justify-between gap-3">
                    <span className="max-w-[55%] text-sm font-bold text-foreground">
                        Belopp kvar efter materialkostnad, per ljus
                    </span>

                    <span className={leftValueClassName}>
                        {result.leftPerText}
                    </span>
                </div>

                <div className="flex items-baseline justify-between gap-3">
                    <span className="max-w-[55%] text-sm text-foreground">
                        För hela storleken
                    </span>

                    <span
                        className={`max-w-[45%] text-right text-sm font-semibold tabular-nums ${result.leftIsNegative
                            ? "text-danger"
                            : "text-foreground"
                            }`}
                    >
                        {result.leftTotalText}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default SizePricingCard;
