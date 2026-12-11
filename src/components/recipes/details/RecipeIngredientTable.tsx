
import type { RecipePartsIngredient } from "../../../types/recipe-details.types"
import {
    formatMoney,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"

type RecipeIngredientTableProps = {
    ingredients: RecipePartsIngredient[]
}

function RecipeIngredientTable({
    ingredients,
}: RecipeIngredientTableProps) {
    if (ingredients.length === 0) {
        return (
            <div className="rounded-[14px] border border-border bg-icon-surface px-4 py-3 text-sm text-status-pending-text">
                Inga ingredienser har lagts till i den här delen.
            </div>
        )
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr className="bg-row-hover">
                        <th
                            scope="col"
                            className="border-b border-border px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.06em] text-accent"
                        >
                            Ingrediens
                        </th>

                        <th
                            scope="col"
                            className="whitespace-nowrap border-b border-border px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.06em] text-accent"
                        >
                            Per ljus
                        </th>

                        <th
                            scope="col"
                            className="hidden whitespace-nowrap border-b border-border px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.06em] text-accent sm:table-cell"
                        >
                            Totalt
                        </th>

                        <th
                            scope="col"
                            className="whitespace-nowrap border-b border-border px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.06em] text-accent"
                        >
                            Kostnad
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {ingredients.map((ingredient) => (
                        <tr
                            key={ingredient.id}
                            className="border-b border-row-border last:border-b-0"
                        >
                            {/* Ingrediens och kommentar */}
                            <td className="px-3 py-2.5 align-top">
                                <p className="break-words font-medium text-foreground">
                                    {ingredient.name}
                                </p>

                                {ingredient.comment && (
                                    <small className="mt-0.5 block text-xs text-muted">
                                        {ingredient.comment}
                                    </small>
                                )}
                            </td>

                            {/* Mängd per ljus */}
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-foreground">
                                {ingredient.amountPerCandle === null
                                    ? "–"
                                    : `${formatNumber(ingredient.amountPerCandle)} g`}
                            </td>

                            {/* Total mängd – dold på mobil */}
                            <td className="hidden whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-foreground sm:table-cell">
                                {ingredient.totalAmount === null
                                    ? "–"
                                    : `${formatNumber(ingredient.totalAmount)} g`}

                                {ingredient.totalMl !== null && (
                                    <small className="mt-0.5 block text-xs text-muted">
                                        {formatNumber(ingredient.totalMl)} ml
                                    </small>
                                )}
                            </td>

                            {/* Kostnad */}
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-top font-medium tabular-nums text-foreground">
                                {ingredient.cost === null
                                    ? "Ej beräknad"
                                    : formatMoney(ingredient.cost)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default RecipeIngredientTable
