import type { SizesRecipe } from "../../../types/recipe.types";

interface SizeCostCardsProps {
    recipe: SizesRecipe;
}

function SizeCostCards({ recipe }: SizeCostCardsProps) {
    return (
        <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-foreground">
                Kostnader per ljusstorlek
            </h3>

            {recipe.sizes.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#EADBC2] px-4 py-6 text-center text-sm text-muted">
                    Inga ljusstorlekar ännu.
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3">
                        {recipe.sizes.map((size) => {
                            const hasWicks = size.wicks.some(
                                (wick) => wick.materialId,
                            );

                            const hasContainer = Boolean(size.containerId);

                            return (
                                <div
                                    key={size.id}
                                    className="flex flex-col gap-1.5 rounded-[14px] border border-[#EADBC2] bg-surface p-3.5"
                                >
                                    <div className="mb-2 flex items-start justify-between gap-3">
                                        <h4 className="text-sm font-semibold text-foreground">
                                            {size.name}
                                        </h4>

                                        <span className="text-right text-xs text-muted">
                                            {size.quantity || "–"} st ·{" "}
                                            {size.weightPerCandle || "–"} g
                                            per ljus
                                        </span>
                                    </div>

                                    {/* Kostnader för receptets delar */}
                                    {size.parts.map((part) => (
                                        <div
                                            key={part.id}
                                            className="flex items-center justify-between gap-3 text-sm text-muted"
                                        >
                                            <span>{part.name}</span>
                                            <span>–</span>
                                        </div>
                                    ))}

                                    {/* Vekar */}
                                    <div className="flex items-center justify-between gap-3 text-sm text-muted">
                                        <span>Vekar</span>
                                        <span>
                                            {hasWicks ? "–" : "Ej angivet"}
                                        </span>
                                    </div>

                                    {/* Behållare */}
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-muted">
                                            Behållare
                                        </span>

                                        <span
                                            className={
                                                hasContainer
                                                    ? "text-muted"
                                                    : "font-medium text-danger"
                                            }
                                        >
                                            {hasContainer ? "–" : "Ej angivet"}
                                        </span>
                                    </div>

                                    <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-2">
                                        <span className="text-sm font-semibold text-foreground">
                                            Kostnad per ljus
                                        </span>
                                        <span className="text-sm font-semibold text-foreground">
                                            –
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 text-sm text-muted">
                                        <span>Storlekens materialkostnad</span>
                                        <span>–</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Sammanfattning för hela receptet */}
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-status-draft-bg p-3">
                        <span className="text-sm font-semibold text-foreground">
                            Hela receptet
                        </span>

                        <span className="text-sm font-semibold text-foreground">
                            –
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}

export default SizeCostCards;