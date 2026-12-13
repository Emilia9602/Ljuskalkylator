import { Info, RefreshCw } from "lucide-react"
import type { RecipeSize } from "../../../types/recipe-details.types"
import {
    formatDate,
    formatMoney,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"
import RecipeDetailsSection from "./RecipeDetailsSection"

type RecipeCostsSectionProps = {
    sizes: RecipeSize[]
    materialPricesSavedAt: string
    usesCurrentPrices?: boolean
    isCopy: boolean
    isArchived: boolean
    isOpen: boolean
    onToggle: () => void
}

type CostCategoryKey = keyof RecipeSize["costs"]

type CostCategory = {
    key: CostCategoryKey
    label: string
}

type CostValue = {
    amount: number
    isIncomplete: boolean
}

type SizeCostSummary = {
    size: RecipeSize
    total: CostValue
    perCandle: CostValue
}

const COST_CATEGORIES: CostCategory[] = [
    { key: "wax", label: "Vax" },
    { key: "fragrance", label: "Doftolja" },
    { key: "dyes", label: "Färgämnen" },
    { key: "wicks", label: "Vekar" },
    { key: "containers", label: "Behållare" },
]

function formatKr(value: number): string {
    return formatMoney(value).replace(/ kr$/, "\u00A0kr")
}

// En kategori är ofullständig om något material saknar kostnad.
// costs innehåller då den kända delen. Äldre data markerar det med NaN.
function isCostIncomplete(
    size: RecipeSize,
    key: CostCategoryKey,
): boolean {
    return (
        size.costsIncomplete?.[key] ??
        !Number.isFinite(size.costs[key])
    )
}

function formatCategoryCost(value: CostValue): string {
    if (!value.isIncomplete) {
        return formatKr(value.amount)
    }

    return value.amount > 0
        ? `minst ${formatKr(value.amount)}`
        : "Pris saknas"
}

function formatTotalCost(value: CostValue): string {
    if (!value.isIncomplete) {
        return formatKr(value.amount)
    }

    return value.amount > 0
        ? `Minst ${formatKr(value.amount)}`
        : "Pris saknas"
}

function RecipeCostsSection({
    sizes,
    materialPricesSavedAt,
    usesCurrentPrices = false,
    isCopy,
    isArchived,
    isOpen,
    onToggle,
}: RecipeCostsSectionProps) {
    const totalCandles = sizes.reduce(
        (total, size) =>
            total + (
                Number.isFinite(size.quantity) && size.quantity > 0
                    ? size.quantity
                    : 0
            ),
        0,
    )

    const showFragranceRow = sizes.some(
        (size) => size.fragrancePercentage > 0,
    )

    const visibleCategories = COST_CATEGORIES.filter(
        (category) =>
            category.key !== "fragrance" || showFragranceRow,
    )

    // Summera kostnaderna för varje kategori i hela receptet.
    const totalCosts = COST_CATEGORIES.reduce(
        (totals, category) => {
            const relevantSizes =
                category.key === "fragrance"
                    ? sizes.filter(
                        (size) => size.fragrancePercentage > 0,
                    )
                    : sizes

            const values = relevantSizes.map(
                (size) => size.costs[category.key],
            )

            totals[category.key] = {
                amount: values.reduce(
                    (total, value) =>
                        total +
                        (Number.isFinite(value) ? value : 0),
                    0,
                ),
                isIncomplete: relevantSizes.some((size) =>
                    isCostIncomplete(size, category.key),
                ),
            }

            return totals
        },
        {} as Record<CostCategoryKey, CostValue>,
    )

    const totalRecipeCost: CostValue = {
        amount: Object.values(totalCosts).reduce(
            (total, cost) => total + cost.amount,
            0,
        ),
        isIncomplete: Object.values(totalCosts).some(
            (cost) => cost.isIncomplete,
        ),
    }

    // Beräkna total kostnad och kostnad per ljus för varje storlek.
    const sizeSummaries: SizeCostSummary[] = sizes.map((size) => {
        const relevantCategories = COST_CATEGORIES.filter(
            (category) =>
                category.key !== "fragrance" ||
                size.fragrancePercentage > 0,
        )

        const total: CostValue = {
            amount: relevantCategories.reduce(
                (sum, category) => {
                    const value = size.costs[category.key]

                    return sum +
                        (Number.isFinite(value) ? value : 0)
                },
                0,
            ),
            isIncomplete: relevantCategories.some((category) =>
                isCostIncomplete(size, category.key),
            ),
        }

        return {
            size,
            total,
            perCandle: {
                amount:
                    size.quantity > 0
                        ? total.amount / size.quantity
                        : 0,
                isIncomplete:
                    total.isIncomplete || size.quantity <= 0,
            },
        }
    })

    const averageCostPerCandle: CostValue = {
        amount:
            totalCandles > 0
                ? totalRecipeCost.amount / totalCandles
                : 0,
        isIncomplete:
            totalRecipeCost.isIncomplete || totalCandles <= 0,
    }

    const summary = totalRecipeCost.isIncomplete
        ? `${formatTotalCost(totalRecipeCost)} totalt · ofullständig`
        : `${formatKr(totalRecipeCost.amount)} totalt · ${formatKr(averageCostPerCandle.amount)} per ljus i snitt`

    const priceNote = usesCurrentPrices
        ? "Utkastet använder aktuella priser från materialregistret. Priserna sparas med receptet när det markeras som Ej testat eller Godkänt."
        : isCopy
            ? `Materialpriserna är kopierade från originalet och motsvarar priserna som sparades ${formatDate(materialPricesSavedAt)}.`
            : `Materialpriserna är sparade priser från ${formatDate(materialPricesSavedAt)}. De ändras inte automatiskt när materialregistret uppdateras.`

    return (
        <RecipeDetailsSection
            id="recipe-costs"
            number={4}
            title="Kostnadsuppdelning"
            summary={summary}
            isOpen={isOpen}
            onToggle={onToggle}
        >
            <div className="flex flex-col gap-[18px]">
                {!usesCurrentPrices && !isArchived && (
                    <button
                        type="button"
                        disabled
                        title="Funktionen kommer i en kommande uppdatering."
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 self-start rounded-xl border border-accent-light bg-surface px-4 text-sm font-semibold text-accent opacity-60 cursor-not-allowed transition-colors hover:bg-surface-highlight sm:w-auto"
                    >
                        <RefreshCw
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                        Uppdatera materialpriser
                    </button>
                )}

                {/* Information om materialpriserna */}
                <div className="flex items-start gap-2.5 rounded-[14px] border border-border bg-icon-surface px-4 py-3 text-sm text-text-soft">
                    <Info
                        size={16}
                        className="mt-px shrink-0 text-accent"
                        aria-hidden="true"
                    />

                    <span>{priceNote}</span>
                </div>

                {sizes.length === 0 ? (
                    <p className="rounded-[14px] border border-border bg-background px-4 py-3 text-sm text-muted">
                        Det finns inga storlekar att beräkna kostnader för.
                    </p>
                ) : (
                    <>
                        {/* Dator: kostnadstabell */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="bg-row-hover">
                                        <th
                                            scope="col"
                                            className="whitespace-nowrap border-b border-border px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.06em] text-accent"
                                        >
                                            Kategori
                                        </th>

                                        {sizes.map((size) => (
                                            <th
                                                key={size.id}
                                                scope="col"
                                                className="whitespace-nowrap border-b border-border px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.06em] text-accent"
                                            >
                                                {size.name}{" "}
                                                <small className="text-xs font-normal normal-case text-muted">
                                                    ({formatNumber(size.quantity, 0)} st)
                                                </small>
                                            </th>
                                        ))}

                                        <th
                                            scope="col"
                                            className="whitespace-nowrap border-b border-border px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.06em] text-accent"
                                        >
                                            Hela receptet
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {visibleCategories.map((category) => {
                                        const total = totalCosts[category.key]

                                        return (
                                            <tr
                                                key={category.key}
                                                className="border-b border-row-border last:border-b-0"
                                            >
                                                <th
                                                    scope="row"
                                                    className="px-3 py-2.5 text-left font-[inherit] align-top text-foreground"
                                                >
                                                    {category.label}
                                                </th>

                                                {sizes.map((size) => {
                                                    const value =
                                                        size.costs[category.key]

                                                    const isUnscented =
                                                        category.key === "fragrance" &&
                                                        size.fragrancePercentage <= 0

                                                    const costValue: CostValue = {
                                                        amount: Number.isFinite(value)
                                                            ? value
                                                            : 0,
                                                        isIncomplete:
                                                            !isUnscented &&
                                                            isCostIncomplete(
                                                                size,
                                                                category.key,
                                                            ),
                                                    }

                                                    return (
                                                        <td
                                                            key={size.id}
                                                            className={`whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums ${isUnscented
                                                                ? "text-muted"
                                                                : costValue.isIncomplete
                                                                    ? "text-danger"
                                                                    : "text-foreground"
                                                                }`}
                                                        >
                                                            {isUnscented
                                                                ? "–"
                                                                : formatCategoryCost(costValue)}
                                                        </td>
                                                    )
                                                })}

                                                <td
                                                    className={`whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums ${total.isIncomplete
                                                        ? "text-danger"
                                                        : "text-foreground"
                                                        }`}
                                                >
                                                    {formatCategoryCost(total)}
                                                </td>
                                            </tr>
                                        )
                                    })}

                                    <tr className="bg-row-hover font-bold">
                                        <th
                                            scope="row"
                                            className="px-3 py-2.5 text-left font-bold text-foreground"
                                        >
                                            Total materialkostnad
                                        </th>

                                        {sizeSummaries.map((item) => (
                                            <td
                                                key={item.size.id}
                                                className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums ${item.total.isIncomplete
                                                    ? "text-danger"
                                                    : "text-foreground"
                                                    }`}
                                            >
                                                {formatTotalCost(item.total)}
                                            </td>
                                        ))}

                                        <td
                                            className={`whitespace-nowrap px-3 py-2.5 text-right font-bold tabular-nums ${totalRecipeCost.isIncomplete
                                                ? "text-danger"
                                                : "text-foreground"
                                                }`}
                                        >
                                            {formatTotalCost(totalRecipeCost)}
                                        </td>
                                    </tr>

                                    <tr className="border-b border-row-border">
                                        <th
                                            scope="row"
                                            className="px-3 py-2.5 text-left font-[inherit] text-foreground"
                                        >
                                            Kostnad per ljus
                                        </th>

                                        {sizeSummaries.map((item) => (
                                            <td
                                                key={item.size.id}
                                                className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums ${item.perCandle.isIncomplete
                                                    ? "text-danger"
                                                    : "text-foreground"
                                                    }`}
                                            >
                                                {formatCategoryCost(item.perCandle)}
                                            </td>
                                        ))}

                                        <td
                                            className={`whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums ${averageCostPerCandle.isIncomplete
                                                ? "text-danger"
                                                : "text-foreground"
                                                }`}
                                        >
                                            {formatCategoryCost(averageCostPerCandle)}
                                            {!averageCostPerCandle.isIncomplete && " snitt"}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Mobil: ett kort per storlek */}
                        <div className="flex flex-col gap-[18px] lg:hidden">
                            {sizeSummaries.map((item) => (
                                <div
                                    key={item.size.id}
                                    className="flex flex-col gap-2 rounded-2xl border border-border-soft bg-background p-4"
                                >
                                    <h3 className="m-0 mb-1 text-base font-semibold text-foreground">
                                        {item.size.name}{" "}
                                        <span className="text-[13px] font-medium text-muted">
                                            · {formatNumber(item.size.quantity, 0)} ljus
                                        </span>
                                    </h3>

                                    {visibleCategories.map((category) => {
                                        const value =
                                            item.size.costs[category.key]

                                        const isUnscented =
                                            category.key === "fragrance" &&
                                            item.size.fragrancePercentage <= 0

                                        const costValue: CostValue = {
                                            amount: Number.isFinite(value)
                                                ? value
                                                : 0,
                                            isIncomplete:
                                                !isUnscented &&
                                                isCostIncomplete(
                                                    item.size,
                                                    category.key,
                                                ),
                                        }

                                        return (
                                            <div
                                                key={category.key}
                                                className="flex items-baseline justify-between gap-3 text-sm"
                                            >
                                                <span className="text-foreground">
                                                    {category.label}
                                                </span>

                                                <span
                                                    className={`whitespace-nowrap text-right tabular-nums ${isUnscented
                                                        ? "text-muted"
                                                        : costValue.isIncomplete
                                                            ? "text-danger"
                                                            : "text-foreground"
                                                        }`}
                                                >
                                                    {isUnscented
                                                        ? "–"
                                                        : formatCategoryCost(costValue)}
                                                </span>
                                            </div>
                                        )
                                    })}

                                    <div className="flex items-baseline justify-between gap-3 border-t border-border pt-2 text-sm font-bold">
                                        <span className="text-foreground">
                                            Totalt för storleken
                                        </span>

                                        <span
                                            className={`whitespace-nowrap text-right tabular-nums ${item.total.isIncomplete
                                                ? "text-danger"
                                                : "text-foreground"
                                                }`}
                                        >
                                            {formatTotalCost(item.total)}
                                        </span>
                                    </div>

                                    <div className="flex items-baseline justify-between gap-3 text-sm">
                                        <span className="text-foreground">
                                            Kostnad per ljus
                                        </span>

                                        <span
                                            className={`whitespace-nowrap text-right font-bold tabular-nums ${item.perCandle.isIncomplete
                                                ? "text-danger"
                                                : "text-foreground"
                                                }`}
                                        >
                                            {formatCategoryCost(item.perCandle)}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            <div className="flex items-baseline justify-between gap-3 rounded-[14px] bg-surface-highlight px-4 py-3.5 text-[15px]">
                                <span className="font-semibold text-foreground">
                                    Hela receptet
                                </span>

                                <span
                                    className={`whitespace-nowrap text-lg font-bold tabular-nums ${totalRecipeCost.isIncomplete
                                        ? "text-danger"
                                        : "text-foreground"
                                        }`}
                                >
                                    {formatTotalCost(totalRecipeCost)}
                                </span>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </RecipeDetailsSection>
    )
}

export default RecipeCostsSection
