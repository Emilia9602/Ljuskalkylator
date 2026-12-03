import type {
    CandlePricing,
    CandleSize,
    CustomPriceBasis,
    PricingMethod,
} from "../../../types/recipe.types";
import SegmentedControl from "../../ui/SegmentedControl";

interface SizePricingCardProps {
    size: CandleSize;
    onPricingChange: (pricing: CandlePricing) => void;
    showErrors?: boolean;
}

interface PricingDisplayResult {
    costPerText: string;
    suggestionText: string;
    incomplete: boolean;
    leftPerText: string;
    leftTotalText: string;
}

function SizePricingCard({
    size,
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

    // Resultatvärden fylls med riktiga beräkningar senare.
    const result: PricingDisplayResult = {
        costPerText: "–",
        suggestionText: "Kan inte beräknas än",
        incomplete: false,
        leftPerText: "Kan inte beräknas än",
        leftTotalText: "–",
    };

    const methodValue = isMarkup ? pricing.markup : pricing.margin;
    const methodNumber = Number(methodValue);
    const vatNumber = Number(pricing.vat);
    const customPrice = pricing.customPrice.trim();
    const customPriceNumber = Number(customPrice);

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
            (!Number.isFinite(customPriceNumber) || customPriceNumber <= 0)
            ? "Ange ett pris större än 0, eller lämna fältet tomt."
            : "";

    const labelClassName =
        "mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent";

    const fieldClassName =
        "flex min-h-11 items-center overflow-hidden rounded-xl border bg-background focus-within:border-accent";

    const inputClassName =
        "w-full min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-foreground outline-none max-sm:text-[15px]";

    const unitClassName =
        "whitespace-nowrap px-3 text-[13px] text-muted";

    const errorClassName =
        "mt-1.5 text-xs font-semibold text-danger";

    return (
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#EADBC2] bg-surface p-3.5">
            {/* Rubrik */}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                    {size.name}
                </h3>

                <span className="text-xs text-muted">
                    Material {result.costPerText} per ljus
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
                <div className="min-w-0">
                    <label
                        htmlFor={`pricing-method-${size.id}`}
                        className={labelClassName}
                    >
                        {isMarkup ? "Påslag" : "Marginal"}{" "}
                        <span className="font-bold text-danger">*</span>
                    </label>

                    <div
                        className={`${fieldClassName} ${methodError
                            ? "border-danger"
                            : "border-border"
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
                </div>

                <div className="min-w-0">
                    <label
                        htmlFor={`pricing-vat-${size.id}`}
                        className={labelClassName}
                    >
                        Moms{" "}
                        <span className="font-bold text-danger">*</span>
                    </label>

                    <div
                        className={`${fieldClassName} ${vatError
                            ? "border-danger"
                            : "border-border"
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
                </div>
            </div>

            {/* Eget försäljningspris */}
            <div>
                <label
                    htmlFor={`pricing-custom-${size.id}`}
                    className={labelClassName}
                >
                    Eget försäljningspris (valfritt)
                </label>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                        <div
                            className={`${fieldClassName} ${customPriceError
                                ? "border-danger"
                                : "border-border"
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

                        {customPriceError && (
                            <p className={errorClassName}>
                                {customPriceError}
                            </p>
                        )}
                    </div>

                    <div className="flex min-h-11 items-center sm:shrink-0">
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
            </div>

            {/* Prisresultat */}
            <div className="flex flex-col gap-2 border-t border-[#EADBC2] pt-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm text-foreground">
                        Prisförslag
                    </span>

                    <span className="text-sm font-semibold text-foreground">
                        {result.suggestionText}
                    </span>
                </div>

                {customPrice !== "" && (
                    <div className="-mx-1 flex flex-wrap items-baseline justify-between gap-2 rounded-[10px] bg-status-draft-bg px-2.5 py-2">
                        <span className="text-sm font-semibold text-foreground">
                            Eget pris{" "}
                            <span className="text-xs font-normal text-muted">
                                används
                            </span>
                        </span>

                        <span className="text-sm font-semibold text-foreground">
                            Kan inte beräknas än
                        </span>
                    </div>
                )}

                {result.incomplete && (
                    <p className="text-xs text-danger">
                        Baserat på ofullständig materialkostnad.
                    </p>
                )}

                <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-foreground">
                        Belopp kvar efter materialkostnad, per ljus
                    </span>

                    <span className="shrink-0 text-sm font-semibold text-foreground">
                        {result.leftPerText}
                    </span>
                </div>

                <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-foreground">
                        För hela storleken
                    </span>

                    <span className="shrink-0 text-sm font-semibold text-foreground">
                        {result.leftTotalText}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default SizePricingCard;