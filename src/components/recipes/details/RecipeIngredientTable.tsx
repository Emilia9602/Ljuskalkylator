import type { RecipePartsIngredient } from "../../../types/recipe-details.types"
import {
    formatMoney,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"

type RecipeIngredientTableProps = {
    ingredients: RecipePartsIngredient[]
}

// Visa en mängd: vax i gram, doftolja och färg med ml överst och gram under.
function IngredientAmount({
    kind,
    grams,
    ml,
}: {
    kind: RecipePartsIngredient["kind"]
    grams: number | null
    ml: number | null
}) {
    if (grams === null) return <>–</>

    if (kind === "wax") {
        return <>{formatNumber(grams)} g</>
    }

    return (
        <>
            {ml !== null ? (
                <span className="block">{formatNumber(ml)} ml</span>
            ) : (
                <span className="block text-xs text-muted">
                    ml ej tillgänglig
                </span>
            )}

            <small className="mt-0.5 block text-xs text-muted">
                {formatNumber(grams)} g
            </small>
        </>
    )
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
                                <IngredientAmount
                                    kind={ingredient.kind}
                                    grams={ingredient.amountPerCandle}
                                    ml={ingredient.mlPerCandle}
                                />
                            </td>

                            {/* Total mängd – dold på mobil */}
                            <td className="hidden whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-foreground sm:table-cell">
                                <IngredientAmount
                                    kind={ingredient.kind}
                                    grams={ingredient.totalAmount}
                                    ml={ingredient.totalMl}
                                />
                            </td>

                            {/* Kostnad */}
                            <td
                                className={`whitespace-nowrap px-3 py-2.5 text-right align-top font-medium tabular-nums ${ingredient.cost === null
                                    ? "text-[#9B6257]"
                                    : "text-foreground"
                                    }`}
                                title={
                                    ingredient.cost === null
                                        ? ingredient.costMissingReason ?? undefined
                                        : undefined
                                }
                            >
                                {ingredient.cost !== null
                                    ? formatMoney(ingredient.cost)
                                    : ingredient.costMissingReason === "Inköpspris saknas."
                                        ? "Pris saknas"
                                        : "Ofullständig"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default RecipeIngredientTable