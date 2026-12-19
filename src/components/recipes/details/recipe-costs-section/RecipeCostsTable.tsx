import type { RecipeSize } from "../../../../types/recipe-details.types"
import { formatNumber } from "../../../../utils/formatters/recipeDetailsFormatters"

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

interface RecipeCostsTableProps {
    sizes: RecipeSize[]
    visibleCategories: CostCategory[]
    totalCosts: Record<CostCategoryKey, CostValue>
    sizeSummaries: SizeCostSummary[]
    totalRecipeCost: CostValue
    averageCostPerCandle: CostValue
    isCostIncomplete: (
        size: RecipeSize,
        key: CostCategoryKey,
    ) => boolean
    formatCategoryCost: (value: CostValue) => string
    formatTotalCost: (value: CostValue) => string
}

function RecipeCostsTable({
    sizes,
    visibleCategories,
    totalCosts,
    sizeSummaries,
    totalRecipeCost,
    averageCostPerCandle,
    isCostIncomplete,
    formatCategoryCost,
    formatTotalCost,
}: RecipeCostsTableProps) {
    return (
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
                                    const value = size.costs[category.key]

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
    )
}

export default RecipeCostsTable