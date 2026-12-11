import { Info } from "lucide-react"
import type { RecipeSize } from "../../../types/recipe-details.types"
import {
    formatMoney,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"
import RecipeDetailsSection from "./RecipeDetailsSection"

type RecipePricingSectionProps = {
    sizes: RecipeSize[]
    isOpen: boolean
    onToggle: () => void
}

function RecipePricingSection({
    sizes,
    isOpen,
    onToggle,
}: RecipePricingSectionProps) {
    const customPriceCount = sizes.filter(
        (size) => size.pricing.customPrice !== null,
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

            {/* Ett kort per storlek */}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-3.5">
                {sizes.map((size) => {
                    const { pricing } = size

                    const totalMaterialCost = Object.values(size.costs).reduce(
                        (total, cost) => total + cost,
                        0,
                    )

                    const materialCostPerCandle =
                        size.quantity > 0
                            ? totalMaterialCost / size.quantity
                            : 0

                    const hasCustomPrice = pricing.customPrice !== null

                    const sellingPriceIncVat = hasCustomPrice
                        ? pricing.customPriceIncludesVat
                            ? pricing.customPrice!
                            : pricing.customPrice! * (1 + pricing.vat / 100)
                        : pricing.suggestedPriceIncVat

                    const sellingPriceExVat = hasCustomPrice
                        ? pricing.customPriceIncludesVat
                            ? pricing.customPrice! / (1 + pricing.vat / 100)
                            : pricing.customPrice!
                        : pricing.suggestedPriceExVat

                    const remainingPerCandle =
                        sellingPriceExVat - materialCostPerCandle

                    const remainingTotal =
                        remainingPerCandle * size.quantity

                    const remainingPercentage =
                        sellingPriceExVat > 0
                            ? (remainingPerCandle / sellingPriceExVat) * 100
                            : 0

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
                                    {size.quantity} ljus ·{" "}
                                    {formatMoney(materialCostPerCandle)}/ljus i
                                    material
                                </span>
                            </div>

                            {/* Prisinställningar */}
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-row-border pb-3">
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                        {pricing.method}
                                    </span>

                                    <span className="text-sm font-semibold tabular-nums text-foreground">
                                        {formatNumber(pricing.markup)} %
                                    </span>
                                </div>

                                <span className="text-sm text-muted">
                                    Moms {formatNumber(pricing.vat)} %
                                </span>
                            </div>

                            {/* Rekommenderat pris */}
                            <div className="rounded-2xl border border-border bg-surface p-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                    Rekommenderat pris
                                </p>

                                <div className="mt-3 flex items-baseline justify-between gap-3">
                                    <span className="text-sm text-muted">
                                        Exklusive moms
                                    </span>

                                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground">
                                        {formatMoney(pricing.suggestedPriceExVat)}
                                    </span>
                                </div>

                                <div className="mt-2 flex items-baseline justify-between gap-3">
                                    <span className="text-sm text-muted">
                                        Inklusive moms
                                    </span>

                                    <span className="whitespace-nowrap text-lg font-bold tabular-nums text-accent">
                                        {formatMoney(pricing.suggestedPriceIncVat)}
                                    </span>
                                </div>
                            </div>

                            {/* Eget pris */}
                            {hasCustomPrice ? (
                                <div className="mx-[-4px] rounded-xl bg-surface-highlight px-3 py-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                            Eget försäljningspris
                                        </p>

                                        <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-status-pending-text">
                                            Används
                                        </span>
                                    </div>

                                    <p className="mt-1.5 text-lg font-bold tabular-nums text-foreground">
                                        {formatMoney(pricing.customPrice!)}
                                    </p>

                                    <p className="mt-0.5 text-xs text-muted">
                                        {pricing.customPriceIncludesVat
                                            ? `Inklusive moms (${formatMoney(sellingPriceExVat)} exklusive)`
                                            : `Exklusive moms (${formatMoney(sellingPriceIncVat)} inklusive)`}
                                    </p>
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

                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="text-sm text-muted">
                                        Per ljus
                                    </span>

                                    <span
                                        className={`text-right text-sm font-bold tabular-nums ${remainingPerCandle < 0
                                            ? "text-danger"
                                            : "text-foreground"
                                            }`}
                                    >
                                        {formatMoney(remainingPerCandle)} (
                                        {formatNumber(remainingPercentage)} %)
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="text-sm text-muted">
                                        För hela storleken ({size.quantity} ljus)
                                    </span>

                                    <span
                                        className={`whitespace-nowrap text-sm font-bold tabular-nums ${remainingTotal < 0
                                            ? "text-danger"
                                            : "text-foreground"
                                            }`}
                                    >
                                        {formatMoney(remainingTotal)}
                                    </span>
                                </div>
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
                    ”Belopp kvar efter materialkostnad” räknas på pris
                    exklusive moms minus materialkostnad, och visas i kronor
                    och procent. Arbetstid och andra omkostnader ingår inte.
                </p>
            </div>
        </RecipeDetailsSection>
    )
}

export default RecipePricingSection