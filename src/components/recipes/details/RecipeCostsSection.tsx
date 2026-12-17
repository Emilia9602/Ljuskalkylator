import { Info, RefreshCw } from "lucide-react"
import type { RecipeSize } from "../../../types/recipe-details.types"
import {
    formatDate,
    formatMoney,
} from "../../../utils/formatters/recipeDetailsFormatters"
import RecipeDetailsSection from "./RecipeDetailsSection"
import RecipeCostsTable from "./recipe-costs-section/RecipeCostsTable"
import RecipeSizeCostCards from "./recipe-costs-section/RecipeSizeCostCards"

type RecipeCostsSectionProps = {
    sizes: RecipeSize[]
    materialPricesSavedAt: string
    usesCurrentPrices?: boolean
    isCopy: boolean
    isArchived: boolean
    isOpen: boolean
    onToggle: () => void
    onUpdatePrices: () => void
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
    onUpdatePrices,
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
                        onClick={onUpdatePrices}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 self-start rounded-xl border border-accent-light bg-surface px-4 text-sm font-semibold text-accent transition-colors hover:bg-surface-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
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
                        <RecipeCostsTable
                            sizes={sizes}
                            visibleCategories={visibleCategories}
                            totalCosts={totalCosts}
                            sizeSummaries={sizeSummaries}
                            totalRecipeCost={totalRecipeCost}
                            averageCostPerCandle={averageCostPerCandle}
                            isCostIncomplete={isCostIncomplete}
                            formatCategoryCost={formatCategoryCost}
                            formatTotalCost={formatTotalCost}
                        />

                        <RecipeSizeCostCards
                            sizeSummaries={sizeSummaries}
                            visibleCategories={visibleCategories}
                            isCostIncomplete={isCostIncomplete}
                            formatCategoryCost={formatCategoryCost}
                            formatTotalCost={formatTotalCost}
                            totalRecipeCost={totalRecipeCost}
                        />
                    </>
                )}
            </div>
        </RecipeDetailsSection>
    )
}

export default RecipeCostsSection
