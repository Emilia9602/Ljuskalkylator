
import FragranceBlock from "./ingredients/FragranceBlock"
import PartIngredientPanel from "./ingredients/PartIngredientPanel"
import CandleSizeSelector from "./shared/CandleSizeSelector"
import Button from "../ui/Button"
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types"
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients"
import type { MaterialDensities } from "../../utils/calculations/calculatePartWaxWeights"
import type { SizeWeightContainer } from "../../utils/calculations/calculateSizeWeights"
import { calculateSuggestedCandleWeight } from "../../utils/calculations/calculateSuggestedCandleWeight"

interface IngredientsSectionProps {
    recipe: SizesRecipe
    calculatedRecipe: CalculatedRecipeIngredients | null
    densities: MaterialDensities
    containers: readonly SizeWeightContainer[]
    onRecipeChange: (recipe: SizesRecipe) => void
    selectedSizeId: string
    setSelectedSizeId: (sizeId: string) => void
    openPanels: Record<string, boolean>
    setOpenPanels: React.Dispatch<
        React.SetStateAction<Record<string, boolean>>
    >
}

function IngredientsSection({
    recipe,
    calculatedRecipe,
    densities,
    containers,
    onRecipeChange,
    selectedSizeId,
    setSelectedSizeId,
    openPanels,
    setOpenPanels,
}: IngredientsSectionProps) {
    const selectedSize = recipe.sizes.find(
        (size) => size.id === selectedSizeId,
    )

    const calculatedSize = calculatedRecipe?.sizes.find(
        (size) => size.sizeId === selectedSizeId,
    )

    const updateSize = (
        sizeId: string,
        changes: Partial<CandleSize>,
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId
                    ? { ...size, ...changes }
                    : size,
            ),
        })
    }

    const updatePart = (
        sizeId: string,
        partId: string,
        changes: Partial<CandlePart>,
    ) => {
        const size = recipe.sizes.find(
            (item) => item.id === sizeId,
        )

        if (!size) return

        updateSize(sizeId, {
            parts: size.parts.map((part) =>
                part.id === partId
                    ? { ...part, ...changes }
                    : part,
            ),
        })
    }

    const togglePanel = (partId: string, isOpen: boolean) => {
        setOpenPanels((current) => ({
            ...current,
            [partId]: isOpen,
        }))
    }

    if (recipe.sizes.length === 0) {
        return (
            <p className="text-sm text-muted">
                Lägg till en ljusstorlek i sektion 2 först.
            </p>
        )
    }

    if (!selectedSize) {
        return (
            <p className="text-sm text-muted">
                Välj en ljusstorlek för att fortsätta.
            </p>
        )
    }

    const totalParts = recipe.sizes.reduce(
        (total, size) => total + size.parts.length,
        0,
    )

    const fragranceName = recipe.hasFragrance
        ? recipe.fragranceMaterialId
            ? "Doftolja vald"
            : "Ingen doftolja vald"
        : "Doftfritt"

    const selectedContainer = containers.find(
        (container) => container.id === selectedSize.containerId,
    )

    const suggestedWeight = calculateSuggestedCandleWeight(
        selectedSize,
        densities,
        selectedContainer?.volume ?? null,
    )

    return (
        <div className="flex flex-col gap-5">
            {/* Hjälptext */}
            <p className="text-sm leading-relaxed text-muted">
                Här anger du vilka ingredienser varje lager och dekoration
                består av. Välj vax, eventuella färgämnen och hur doften
                fördelas mellan receptets olika delar.
            </p>

            {/* Doftinställningar för hela receptet */}
            <FragranceBlock
                recipe={recipe}
                calculatedRecipe={calculatedRecipe}
                onRecipeChange={onRecipeChange}
            />

            {/* Val av ljusstorlek */}
            <CandleSizeSelector
                sizes={recipe.sizes}
                selectedSizeId={selectedSizeId}
                onSelect={setSelectedSizeId}
                selectId="ingredient-candle-size"
                activeBorderClassName="border-[#C8A97E]"
                selectBorderClassName="border-border"
            />

            {/* Vald storlek */}
            <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold text-foreground">
                            {selectedSize.name}
                        </h3>

                        <p className="mt-1 text-xs text-muted">
                            {selectedSize.weightPerCandle
                                ? `${selectedSize.weightPerCandle} g per ljus`
                                : "Vikt per ljus: –"}
                            {" · "}
                            {recipe.hasFragrance
                                ? `${selectedSize.fragrancePercentage || "–"} % doft`
                                : "Doftfritt"}
                        </p>
                    </div>

                    {recipe.hasFragrance && (
                        <span className="rounded-full border border-dashed border-accent-light bg-surface px-3 py-1 text-xs font-medium text-accent">
                            Fördelning: –
                        </span>
                    )}
                </div>

                {/* Föreslagen vikt */}
                <div className="rounded-xl border border-border bg-background p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold text-foreground">
                                Föreslagen vikt per ljus
                            </p>

                            {suggestedWeight !== null ? (
                                <p className="mt-1 text-lg font-semibold text-accent">
                                    {suggestedWeight.toLocaleString("sv-SE", {
                                        maximumFractionDigits: 2,
                                    })}{" "}
                                    g
                                </p>
                            ) : (
                                <p className="mt-1 text-xs text-muted">
                                    Viktförslaget visas när behållarens volym
                                    och vaxblandningens densitet kan beräknas.
                                </p>
                            )}
                        </div>

                        <Button
                            variant="secondary"
                            disabled={suggestedWeight === null}
                            onClick={() => {
                                if (suggestedWeight === null) return

                                updateSize(selectedSize.id, {
                                    weightPerCandle: String(suggestedWeight),
                                })
                            }}
                        >
                            Använd förslaget
                        </Button>
                    </div>
                </div>

                {/* Ingredienser per del */}
                {selectedSize.parts.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        {selectedSize.parts.map((part, index) => {
                            const isOpen =
                                openPanels[part.id] ?? index === 0

                            const calculatedPart =
                                calculatedSize?.parts.find(
                                    (result) => result.partId === part.id,
                                ) ?? null

                            return (
                                <PartIngredientPanel
                                    key={part.id}
                                    part={part}
                                    calculatedPart={calculatedPart}
                                    hasFragrance={recipe.hasFragrance}
                                    isOpen={isOpen}
                                    onToggle={(nextOpen) =>
                                        togglePanel(part.id, nextOpen)
                                    }
                                    onPartChange={(changes) =>
                                        updatePart(
                                            selectedSize.id,
                                            part.id,
                                            changes,
                                        )
                                    }
                                />
                            )
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-accent-light bg-surface px-4 py-6 text-center">
                        <p className="text-sm font-semibold text-foreground">
                            Inga delar tillagda ännu
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                            Lägg först till lager eller dekorationer i
                            sektion 3. Därefter kan du ange ingredienserna
                            för varje del här.
                        </p>
                    </div>
                )}
            </section>

            {/* Sammanfattning */}
            <div className="rounded-xl border border-border bg-background p-4">
                <h3 className="text-sm font-semibold text-foreground">
                    Sammanfattning
                </h3>

                <div className="mt-3 flex flex-col gap-2 text-sm">
                    <div className="flex justify-between gap-3">
                        <span className="text-muted">
                            Doftinställning
                        </span>
                        <span className="text-right font-semibold text-foreground">
                            {fragranceName}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="text-muted">
                            Antal delar i receptet
                        </span>
                        <span className="font-semibold text-foreground">
                            {totalParts}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="text-muted">
                            Vald storlek
                        </span>
                        <span className="font-semibold text-foreground">
                            {selectedSize.name}
                        </span>
                    </div>

                    <div className="mt-2 border-t border-border pt-3">
                        <div className="flex justify-between gap-3">
                            <span className="font-semibold text-foreground">
                                Beräknad total mängd
                            </span>
                            <span className="font-semibold text-accent">
                                –
                            </span>
                        </div>
                    </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted">
                    Beräknade mängder och materialkostnader visas när
                    beräkningsfunktionerna byggs i kommande moment.
                </p>
            </div>
        </div>
    )
}

export default IngredientsSection
