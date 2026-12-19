import type { SizesRecipe } from "../../../types/recipe.types"
import {
    calculateSizeWeights,
    type SizeWeightContainer,
} from "../../../utils/calculations/calculateSizeWeights"
import {
    calculateContainerFillWeight,
    calculateSuggestedCandleWeightDetailed,
} from "../../../utils/calculations/calculateSuggestedCandleWeight"
import type { MaterialDensities } from "../../../utils/calculations/calculatePartWaxWeights"

interface PartsPercentageSummaryProps {
    recipe: SizesRecipe
    selectedSizeId: string
    containers: readonly SizeWeightContainer[]
    densities: MaterialDensities
}

function formatAmount(value: number): string {
    const rounded = Math.round((value + Number.EPSILON) * 100) / 100

    return rounded.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    })
}

function parsePositiveNumber(value: string): number | null {
    if (!value.trim()) return null

    const number = Number(value)

    return Number.isFinite(number) && number > 0 ? number : null
}

function PartsPercentageSummary({
    recipe,
    selectedSizeId,
    containers,
    densities,
}: PartsPercentageSummaryProps) {
    const selectedSize = recipe.sizes.find(
        (size) => size.id === selectedSizeId,
    )

    if (!selectedSize) return null

    let percentageTotal = 0
    let gramTotal = 0
    let hasInvalidAmount = false

    for (const part of selectedSize.parts) {
        const value = part.amount.trim()

        if (value === "") continue

        const amount = Number(value)

        if (!Number.isFinite(amount) || amount < 0) {
            hasInvalidAmount = true
            break
        }

        if (part.unit === "pct") {
            percentageTotal += amount
        } else {
            gramTotal += amount
        }
    }

    const weightPerCandle = (() => {
        if (recipe.calculationMode === "perCandle") {
            return parsePositiveNumber(selectedSize.weightPerCandle)
        }

        return (
            calculateSizeWeights(recipe, containers)?.find(
                (size) => size.sizeId === selectedSizeId,
            )?.finishedWeightPerCandle ?? null
        )
    })()

    const containerVolume =
        containers.find((item) => item.id === selectedSize.containerId)
            ?.volume ?? null

    // Försök först med den detaljerade beräkningen.
    // Den fungerar när alla delar och vaxfördelningar är giltiga.
    const detailedWeightResult =
        weightPerCandle === null && gramTotal > 0
            ? calculateSuggestedCandleWeightDetailed(
                selectedSize,
                densities,
                containerVolume,
            )
            : null

    // Om receptet ännu inte är komplett används den befintliga
    // ungefärliga uppskattningen som fallback.
    const estimatedWeight =
        weightPerCandle === null && gramTotal > 0
            ? detailedWeightResult?.weight ??
            calculateContainerFillWeight(
                selectedSize,
                densities,
                containerVolume,
            )
            : null

    const isEstimate =
        weightPerCandle === null &&
        estimatedWeight !== null &&
        detailedWeightResult?.weight === null

    const referenceWeight = weightPerCandle ?? estimatedWeight

    const hasWeight = referenceWeight !== null && referenceWeight > 0

    const totalPercentage =
        hasInvalidAmount
            ? null
            : gramTotal === 0
                ? percentageTotal
                : hasWeight
                    ? percentageTotal + (gramTotal / referenceWeight) * 100
                    : null

    const difference =
        totalPercentage !== null ? totalPercentage - 100 : null

    const isComplete = difference !== null && Math.abs(difference) < 0.005

    const differenceInGrams =
        difference !== null && hasWeight
            ? Math.abs(difference / 100) * referenceWeight
            : null

    const text = (() => {
        if (hasInvalidAmount) return "Summa: –"

        if (totalPercentage === null) {
            return percentageTotal > 0
                ? `Summa: ${formatAmount(percentageTotal)} % + ${formatAmount(gramTotal)} g`
                : `Summa: ${formatAmount(gramTotal)} g`
        }

        const about = isEstimate ? "ca " : ""

        if (isComplete) {
            return isEstimate ? "✓ Summa ca 100 %" : "✓ Summa 100 %"
        }

        const percentageText = `Summa ${about}${formatAmount(totalPercentage)} %`

        if (differenceInGrams === null) return percentageText

        return difference! < 0
            ? `${percentageText} · ${about}${formatAmount(differenceInGrams)} g kvar`
            : `${percentageText} · ${about}${formatAmount(differenceInGrams)} g för mycket`
    })()

    const title =
        totalPercentage === null && !hasInvalidAmount
            ? "Välj behållare och vax, eller ange vikt per ljus, för att räkna om gram till procent."
            : isEstimate
                ? `Räknat på ett fyllt ljus på ca ${formatAmount(referenceWeight!)} g (behållarens volym och vaxets densitet). Ange vikt per ljus för en exakt summa.`
                : undefined

    return (
        <span
            title={title}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${isComplete
                ? "bg-success/10 text-success"
                : difference !== null && difference > 0
                    ? "bg-danger-bg text-danger"
                    : "bg-status-pending-bg text-status-pending-text"
                }`}
        >
            {text}
        </span>
    )
}

export default PartsPercentageSummary
