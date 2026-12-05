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
                    {/* Gridet med korten */}
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] content-start gap-x-3 gap-y-3">
                        {recipe.sizes.map((size) => {
                            const hasWicks = size.wicks.some(
                                (wick) => wick.materialId,
                            );

                            const hasContainer = Boolean(size.containerId);

                            return (
                                <div
                                    key={size.id}
                                    className="row-span-4 grid grid-rows-subgrid gap-y-0 rounded-[14px] border border-[#EADBC2] bg-surface p-3.5"
                                >
                                    {/* Storleksnamn */}
                                    <h4
                                        title={size.name}
                                        className="line-clamp-2 break-words text-[15px] font-semibold leading-5 text-foreground"
                                    >
                                        {size.name}
                                    </h4>

                                    {/* Antal och vikt */}
                                    <span className="mt-0.5 whitespace-nowrap text-xs leading-5 text-muted">
                                        {size.quantity || "–"} st ·{" "}
                                        {size.weightPerCandle || "–"} g per ljus
                                    </span>

                                    {/* Delar, vekar och behållare */}
                                    <div className="mt-2 flex flex-col gap-1.5">
                                        {/* Kostnader för receptets delar */}
                                        {size.parts.map((part) => (
                                            <div
                                                key={part.id}
                                                className="flex items-center justify-between gap-3 text-sm text-muted"
                                            >
                                                <span
                                                    title={part.name}
                                                    className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
                                                >
                                                    {part.name}
                                                </span>

                                                <span className="shrink-0 whitespace-nowrap">
                                                    –
                                                </span>
                                            </div>
                                        ))}

                                        {/* Vekar */}
                                        <div className="flex items-center justify-between gap-3 text-sm text-muted">
                                            <span>Vekar</span>

                                            <span className="shrink-0 whitespace-nowrap">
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
                                                        ? "shrink-0 whitespace-nowrap text-muted"
                                                        : "shrink-0 whitespace-nowrap font-medium text-danger"
                                                }
                                            >
                                                {hasContainer
                                                    ? "–"
                                                    : "Ej angivet"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Kostnader och totaler */}
                                    <div className="mt-2.5 flex flex-col gap-1.5 border-t border-border pt-2.5">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-sm font-semibold text-foreground">
                                                Kostnad per ljus
                                            </span>

                                            <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-foreground">
                                                –
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 text-sm text-muted">
                                            <span>
                                                Storlekens materialkostnad
                                            </span>

                                            <span className="shrink-0 whitespace-nowrap">
                                                –
                                            </span>
                                        </div>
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