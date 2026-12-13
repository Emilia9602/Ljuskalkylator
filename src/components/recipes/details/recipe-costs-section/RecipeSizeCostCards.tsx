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

interface RecipeSizeCostCardsProps {
    sizeSummaries: SizeCostSummary[]
    visibleCategories: CostCategory[]
    isCostIncomplete: (
        size: RecipeSize,
        key: CostCategoryKey,
    ) => boolean
    formatCategoryCost: (value: CostValue) => string
    formatTotalCost: (value: CostValue) => string
    totalRecipeCost: CostValue
}

function RecipeSizeCostCards({
    sizeSummaries,
    visibleCategories,
    isCostIncomplete,
    formatCategoryCost,
    formatTotalCost,
    totalRecipeCost,
}: RecipeSizeCostCardsProps) {
    return (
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
                        const value = item.size.costs[category.key]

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
    )
}

export default RecipeSizeCostCards