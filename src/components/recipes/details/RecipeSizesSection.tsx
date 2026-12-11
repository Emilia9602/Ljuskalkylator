
import type {
    RecipeSizeSummary,
} from "../../../types/recipe-details.types"
import { formatNumber } from "../../../utils/formatters/recipeDetailsFormatters"
import RecipeDetailsSection from "./RecipeDetailsSection"
import RecipeInfoItem from "./RecipeInfoItem"

type RecipeSizesSectionProps = {
    sizes: RecipeSizeSummary[]
    isOpen: boolean
    onToggle: () => void
}

function RecipeSizesSection({
    sizes,
    isOpen,
    onToggle,
}: RecipeSizesSectionProps) {
    const totalCandles = sizes.reduce(
        (total, size) => total + size.quantity,
        0,
    )

    return (
        <RecipeDetailsSection
            id="recipe-sizes"
            number={2}
            title="Storlekar"
            summary={`${sizes.length} storlekar · ${totalCandles} ljus totalt`}
            isOpen={isOpen}
            onToggle={onToggle}
        >
            {sizes.length === 0 ? (
                <p className="text-sm text-muted">
                    Receptet har inga sparade storlekar.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                    {sizes.map((size) => (
                        <div
                            key={size.id}
                            className="min-w-0 rounded-2xl border border-border-soft bg-background p-4"
                        >
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-base font-semibold text-foreground">
                                    {size.name}
                                </h3>

                                <span className="rounded-full bg-icon-surface px-3 py-1 text-xs font-semibold text-status-pending-text">
                                    {size.quantity} ljus
                                </span>
                            </div>

                            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                                <RecipeInfoItem
                                    label="Behållare"
                                    value={size.container}
                                />

                                <RecipeInfoItem
                                    label="Volym"
                                    value={size.volume}
                                />

                                <RecipeInfoItem
                                    label="Fyllnadsgrad"
                                    value={`${formatNumber(size.fillPercentage)} %`}
                                />

                                <RecipeInfoItem
                                    label="Doftandel"
                                    value={`${formatNumber(size.fragrancePercentage)} %`}
                                />

                                <RecipeInfoItem
                                    label="Vikt per ljus"
                                    value={
                                        size.weightPerCandle === null
                                            ? "Ej beräknad"
                                            : `${formatNumber(size.weightPerCandle)} g`
                                    }
                                />

                                <RecipeInfoItem
                                    label="Vekar"
                                    value={size.wicks}
                                />
                            </dl>
                        </div>
                    ))}
                </div>
            )}
        </RecipeDetailsSection>
    )
}

export default RecipeSizesSection
