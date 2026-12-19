import type { SizesRecipe } from "../../../types/recipe.types";
import type {
    CostStatus,
    MaterialCost,
    RecipeCost,
} from "../../../utils/calculations/calculateCosts";

interface SizeCostCardsProps {
    recipe: SizesRecipe;
    recipeCosts: RecipeCost | null;
}

function formatCurrency(value: number): string {
    return `${new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)}\u00A0kr`;
}

function formatCost(
    value: number | null,
    status: CostStatus,
    knownCost: number,
): string {
    if (status === "complete" && value !== null) {
        return formatCurrency(value);
    }

    if (knownCost > 0) {
        return `Minst ${formatCurrency(knownCost)}`;
    }

    return "Ofullständig";
}

function getMaterialGroupCost(materials: MaterialCost[]): {
    value: number | null;
    knownCost: number;
    status: CostStatus;
} {
    const status: CostStatus =
        materials.length > 0 &&
            materials.every((material) => material.status === "complete")
            ? "complete"
            : "incomplete";

    const knownCost = materials.reduce(
        (total, material) => total + (material.costPerCandle ?? 0),
        0,
    );

    return {
        value: status === "complete" ? knownCost : null,
        knownCost,
        status,
    };
}

function SizeCostCards({
    recipe,
    recipeCosts,
}: SizeCostCardsProps) {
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

                            const sizeCost = recipeCosts?.sizes.find(
                                (cost) => cost.sizeId === size.id,
                            );

                            const partCosts = sizeCost?.parts ?? [];

                            const wickMaterials =
                                sizeCost?.materials.filter(
                                    (material) =>
                                        material.materialType === "wick",
                                ) ?? [];

                            const containerMaterials =
                                sizeCost?.materials.filter(
                                    (material) =>
                                        material.materialType === "container",
                                ) ?? [];

                            const wickCost =
                                getMaterialGroupCost(wickMaterials);

                            const containerCost =
                                getMaterialGroupCost(containerMaterials);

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
                                        {size.parts.map((part) => {
                                            const partCost = partCosts.find(
                                                (cost) =>
                                                    cost.partId === part.id,
                                            );

                                            const knownCost =
                                                partCost?.materials.reduce(
                                                    (total, material) =>
                                                        total +
                                                        (material.costPerCandle ??
                                                            0),
                                                    0,
                                                ) ?? 0;

                                            return (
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
                                                        {partCost
                                                            ? formatCost(
                                                                partCost.costPerCandle,
                                                                partCost.status,
                                                                knownCost,
                                                            )
                                                            : "–"}
                                                    </span>
                                                </div>
                                            );
                                        })}

                                        {/* Vekar */}
                                        <div className="flex items-center justify-between gap-3 text-sm text-muted">
                                            <span>Vekar</span>

                                            <span className="shrink-0 whitespace-nowrap">
                                                {!hasWicks
                                                    ? "Ej angivet"
                                                    : sizeCost
                                                        ? formatCost(
                                                            wickCost.value,
                                                            wickCost.status,
                                                            wickCost.knownCost,
                                                        )
                                                        : "–"}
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
                                                {!hasContainer
                                                    ? "Ej angivet"
                                                    : sizeCost
                                                        ? formatCost(
                                                            containerCost.value,
                                                            containerCost.status,
                                                            containerCost.knownCost,
                                                        )
                                                        : "–"}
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
                                                {sizeCost
                                                    ? formatCost(
                                                        sizeCost.costPerCandle,
                                                        sizeCost.status,
                                                        sizeCost.knownCostPerCandle,
                                                    )
                                                    : "–"}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 text-sm text-muted">
                                            <span>
                                                Storlekens materialkostnad
                                            </span>

                                            <span className="shrink-0 whitespace-nowrap">
                                                {sizeCost
                                                    ? formatCost(
                                                        sizeCost.costTotal,
                                                        sizeCost.status,
                                                        sizeCost.knownCostTotal,
                                                    )
                                                    : "–"}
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
                            {recipeCosts
                                ? formatCost(
                                    recipeCosts.costTotal,
                                    recipeCosts.status,
                                    recipeCosts.knownCostTotal,
                                )
                                : "–"}
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}

export default SizeCostCards;
