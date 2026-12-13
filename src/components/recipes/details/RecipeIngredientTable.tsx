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

function IngredientCost({
    ingredient,
}: {
    ingredient: RecipePartsIngredient
}) {
    return (
        <span
            className={`font-medium tabular-nums ${ingredient.cost === null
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
        </span>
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
        <>
            {/* Mobil: ingredienser som separata rader */}
            <div className="flex flex-col divide-y divide-row-border sm:hidden">
                {ingredients.map((ingredient) => (
                    <div
                        key={ingredient.id}
                        className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
                    >
                        <div className="min-w-0">
                            <p className="m-0 break-words text-sm font-semibold text-foreground">
                                {ingredient.name}
                            </p>

                            {ingredient.comment && (
                                <small className="mt-0.5 block text-xs text-muted">
                                    {ingredient.comment}
                                </small>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                            <div>
                                <span className="block text-xs text-muted">
                                    Per ljus
                                </span>
                                <span className="block tabular-nums text-foreground">
                                    <IngredientAmount
                                        kind={ingredient.kind}
                                        grams={ingredient.amountPerCandle}
                                        ml={ingredient.mlPerCandle}
                                    />
                                </span>
                            </div>

                            <div>
                                <span className="block text-xs text-muted">
                                    Totalt
                                </span>
                                <span className="block tabular-nums text-foreground">
                                    <IngredientAmount
                                        kind={ingredient.kind}
                                        grams={ingredient.totalAmount}
                                        ml={ingredient.totalMl}
                                    />
                                </span>
                            </div>

                            <div className="col-span-2 flex items-center justify-between gap-3 border-t border-row-border pt-2">
                                <span className="text-xs text-muted">
                                    Kostnad
                                </span>
                                <IngredientCost ingredient={ingredient} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Desktop: tabell */}
            <div className="hidden sm:block">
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
                                className="whitespace-nowrap border-b border-border px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.06em] text-accent"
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

                                <td className="whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-foreground">
                                    <IngredientAmount
                                        kind={ingredient.kind}
                                        grams={ingredient.amountPerCandle}
                                        ml={ingredient.mlPerCandle}
                                    />
                                </td>

                                <td className="whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-foreground">
                                    <IngredientAmount
                                        kind={ingredient.kind}
                                        grams={ingredient.totalAmount}
                                        ml={ingredient.totalMl}
                                    />
                                </td>

                                <td className="whitespace-nowrap px-3 py-2.5 text-right align-top">
                                    <IngredientCost ingredient={ingredient} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default RecipeIngredientTable
