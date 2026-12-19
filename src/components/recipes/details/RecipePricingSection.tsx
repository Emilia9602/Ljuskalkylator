import { Info } from "lucide-react"
import type { CandleSize } from "../../../types/recipe.types"
import type { SizeCost } from "../../../utils/calculations/calculateCosts"
import { calculatePricing } from "../../../utils/calculations/calculatePricing"
import {
    formatMoney,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"
import RecipeDetailsSection from "./RecipeDetailsSection"

type RecipePricingSectionProps = {
    sizes: CandleSize[]
    sizeCosts: SizeCost[]
    isOpen: boolean
    onToggle: () => void
}

function RecipePricingSection({
    sizes,
    sizeCosts,
    isOpen,
    onToggle,
}: RecipePricingSectionProps) {
    const customPriceCount = sizes.filter(
        (size) => size.pricing.customPrice.trim() !== "",
    ).length

    const summary =
        sizes.length === 0
            ? "Inga storlekar"
            : customPriceCount > 0
                ? `Eget pris i ${customPriceCount} av ${sizes.length} storlekar`
                : "Prisförslag används i alla storlekar"

    return (
        <RecipeDetailsSection
            id="recipe-pricing"
            number={5}
            title="Försäljningspris"
            summary={summary}
            isOpen={isOpen}
            onToggle={onToggle}
        >
            <p className="m-0 text-[13px] leading-relaxed text-muted">
                Prisinställningarna gäller per ljusstorlek och är sparade med
                receptet.
            </p>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-3.5">
                {sizes.map((size) => {
                    const sizeCost = sizeCosts.find(
                        (item) => item.sizeId === size.id,
                    )

                    if (!sizeCost) {
                        return (
                            <div
                                key={size.id}
                                className="flex flex-col gap-2 rounded-2xl border border-border-soft bg-background p-4"
                            >
                                <h3 className="m-0 text-base font-semibold text-foreground">
                                    {size.name}
                                </h3>

                                <p className="m-0 text-sm text-muted">
                                    Kostnadsunderlaget kunde inte hämtas för
                                    den här storleken.
                                </p>
                            </div>
                        )
                    }

                    const calculation = calculatePricing(
                        size.pricing,
                        sizeCost,
                    )

                    const hasCustomPrice =
                        size.pricing.customPrice.trim() !== ""

                    const hasCompleteCost = sizeCost.status === "complete"

                    const hasValidQuantity =
                        Number.isFinite(sizeCost.quantity) &&
                        sizeCost.quantity >= 0

                    const materialCostPerCandle = hasCompleteCost
                        ? sizeCost.costPerCandle
                        : sizeCost.knownCostPerCandle

                    const hasSellingPrice =
                        calculation.sellingPriceExclVat !== null &&
                        calculation.sellingPriceInclVat !== null

                    const hasRemainingAmount =
                        calculation.remainingAmount !== null &&
                        calculation.remainingPercentage !== null

                    const hasKnownRemainingAmount =
                        calculation.knownRemainingAmount !== null &&
                        calculation.knownRemainingPercentage !== null

                    const methodLabel =
                        size.pricing.method === "markup"
                            ? "Påslag"
                            : "Marginal"

                    const methodValue =
                        size.pricing.method === "markup"
                            ? size.pricing.markup
                            : size.pricing.margin

                    return (
                        <div
                            key={size.id}
                            className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-border-soft bg-background p-4"
                        >
                            {/* Storlek och materialkostnad */}
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="m-0 text-base font-semibold text-foreground">
                                    {size.name}
                                </h3>

                                <span className="text-[13px] text-muted">
                                    {hasValidQuantity
                                        ? `${formatNumber(sizeCost.quantity, 0)} ljus`
                                        : "Antal saknas"}
                                    {" · "}
                                    {materialCostPerCandle === null
                                        ? "Kostnad saknas"
                                        : `${hasCompleteCost ? "" : "Minst "}${formatMoney(materialCostPerCandle)}/ljus i material`}
                                </span>
                            </div>

                            {/* Prisinställningar */}
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-row-border pb-3">
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                        {methodLabel}
                                    </span>

                                    <span className="text-sm font-semibold tabular-nums text-foreground">
                                        {formatNumber(Number(methodValue))} %
                                    </span>
                                </div>

                                <span className="text-sm text-muted">
                                    Moms {formatNumber(Number(size.pricing.vat))} %
                                </span>
                            </div>

                            {/* Rekommenderat pris */}
                            <div className="rounded-2xl border border-border bg-surface p-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                    Rekommenderat pris
                                </p>

                                {calculation.recommendedPriceExclVat !== null &&
                                    calculation.recommendedPriceInclVat !== null ? (
                                    <>
                                        <div className="mt-3 flex items-baseline justify-between gap-3">
                                            <span className="text-sm text-muted">
                                                Exklusive moms
                                            </span>

                                            <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground">
                                                {formatMoney(
                                                    calculation.recommendedPriceExclVat,
                                                )}
                                            </span>
                                        </div>

                                        <div className="mt-2 flex items-baseline justify-between gap-3">
                                            <span className="text-sm text-muted">
                                                Inklusive moms
                                            </span>

                                            <span className="whitespace-nowrap text-lg font-bold tabular-nums text-accent">
                                                {formatMoney(
                                                    calculation.recommendedPriceInclVat,
                                                )}
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <p className="mt-3 text-sm text-muted">
                                        Prisförslaget kan inte beräknas med
                                        nuvarande inställningar.
                                    </p>
                                )}
                            </div>

                            {/* Eget pris */}
                            {hasCustomPrice ? (
                                <div className="mx-[-4px] rounded-xl bg-surface-highlight px-3 py-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                            Eget försäljningspris
                                        </p>

                                        {calculation.usesCustomPrice && (
                                            <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-status-pending-text">
                                                Används
                                            </span>
                                        )}
                                    </div>

                                    {hasSellingPrice ? (
                                        <>
                                            <p className="mt-1.5 text-lg font-bold tabular-nums text-foreground">
                                                {formatMoney(
                                                    size.pricing.customBasis ===
                                                        "inclVat"
                                                        ? calculation.sellingPriceInclVat!
                                                        : calculation.sellingPriceExclVat!,
                                                )}
                                            </p>

                                            <p className="mt-0.5 text-xs text-muted">
                                                {size.pricing.customBasis ===
                                                    "inclVat"
                                                    ? `Inklusive moms (${formatMoney(calculation.sellingPriceExclVat!)} exklusive)`
                                                    : `Exklusive moms (${formatMoney(calculation.sellingPriceInclVat!)} inklusive)`}
                                            </p>
                                        </>
                                    ) : (
                                        <p className="mt-1.5 text-sm text-danger">
                                            Det egna priset är ogiltigt och
                                            kan inte användas.
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                                    <span className="font-semibold text-foreground">
                                        Eget försäljningspris
                                    </span>

                                    <span className="text-muted">
                                        Inget – prisförslaget används
                                    </span>
                                </div>
                            )}

                            {/* Belopp kvar efter materialkostnad */}
                            <div className="mt-auto flex flex-col gap-2 border-t border-row-border pt-3">
                                <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                    Belopp kvar efter materialkostnad
                                </p>

                                {hasRemainingAmount ? (
                                    <>
                                        <div className="flex items-baseline justify-between gap-2">
                                            <span className="text-sm text-muted">
                                                Per ljus
                                            </span>

                                            <span
                                                className={`text-right text-sm font-bold tabular-nums ${calculation.remainingAmount! < 0
                                                    ? "text-danger"
                                                    : "text-foreground"
                                                    }`}
                                            >
                                                {formatMoney(
                                                    calculation.remainingAmount!,
                                                )}{" "}
                                                <span className="font-normal">
                                                    (
                                                    {formatNumber(
                                                        calculation.remainingPercentage!,
                                                    )}{" "}
                                                    %)
                                                </span>
                                            </span>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm text-muted">
                                                För hela storleken
                                            </span>

                                            <div className="flex items-baseline justify-between gap-2">
                                                <span className="text-sm text-muted">
                                                    {hasValidQuantity
                                                        ? `${formatNumber(sizeCost.quantity, 0)} ljus`
                                                        : "Antal saknas"}
                                                </span>

                                                <span
                                                    className={`whitespace-nowrap text-sm font-bold tabular-nums ${calculation.remainingAmount! < 0
                                                        ? "text-danger"
                                                        : "text-foreground"
                                                        }`}
                                                >
                                                    {hasValidQuantity
                                                        ? formatMoney(
                                                            calculation.remainingAmount! *
                                                            sizeCost.quantity,
                                                        )
                                                        : "–"}
                                                </span>
                                            </div>
                                        </div>
                                    </>
                                ) : hasKnownRemainingAmount ? (
                                    <>
                                        <div className="flex items-baseline justify-between gap-2">
                                            <span className="text-sm text-muted">
                                                Per ljus
                                            </span>

                                            <span className="text-right text-sm font-bold tabular-nums text-foreground">
                                                Högst{" "}
                                                {formatMoney(
                                                    calculation.knownRemainingAmount!,
                                                )}{" "}
                                                <span className="font-normal">
                                                    (
                                                    {formatNumber(
                                                        calculation.knownRemainingPercentage!,
                                                    )}{" "}
                                                    %)
                                                </span>
                                            </span>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm text-muted">
                                                För hela storleken
                                            </span>

                                            <div className="flex items-baseline justify-between gap-2">
                                                <span className="text-sm text-muted">
                                                    {hasValidQuantity
                                                        ? `${formatNumber(sizeCost.quantity, 0)} ljus`
                                                        : "Antal saknas"}
                                                </span>

                                                <span className="whitespace-nowrap text-sm font-bold tabular-nums text-foreground">
                                                    {hasValidQuantity
                                                        ? `Högst ${formatMoney(
                                                            calculation.knownRemainingAmount! *
                                                            sizeCost.quantity,
                                                        )}`
                                                        : "–"}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="m-0 text-xs leading-relaxed text-muted">
                                            Det verkliga beloppet kan vara
                                            lägre eftersom vissa
                                            materialkostnader saknas.
                                        </p>
                                    </>
                                ) : (
                                    <p className="m-0 text-sm text-muted">
                                        Beloppet kan inte beräknas med
                                        nuvarande pris- och kostnadsuppgifter.
                                    </p>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Förklaring */}
            <div className="flex items-start gap-2.5 rounded-[14px] border border-border bg-icon-surface px-4 py-3">
                <Info
                    size={16}
                    className="mt-0.5 shrink-0 text-accent"
                    aria-hidden="true"
                />

                <p className="m-0 text-sm leading-relaxed text-status-pending-text">
                    <strong className="font-semibold">
                        Detta är inte nettovinst.
                    </strong>{" "}
                    ”Belopp kvar efter materialkostnad” räknas på
                    försäljningspriset exklusive moms minus materialkostnaden.
                    Vid ofullständiga materialkostnader visas ett högsta
                    möjligt belopp. Arbetstid och andra omkostnader ingår inte.
                </p>
            </div>
        </RecipeDetailsSection>
    )
}

export default RecipePricingSection
