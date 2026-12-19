import { useEffect, useRef, useState } from "react"
import { Info } from "lucide-react"
import { Link } from "react-router-dom"

import FragranceBlock from "./ingredients/FragranceBlock"
import PartIngredientPanel from "./ingredients/PartIngredientPanel"
import CandleSizeSelector from "./shared/CandleSizeSelector"
import SizeIngredientSummary from "./pricing/SizeIngredientSummary"
import Button from "../ui/Button"

import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types"
import type { Material } from "../../types/material.types"
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients"
import type { MaterialDensities } from "../../utils/calculations/calculatePartWaxWeights"
import type { SizeWeightContainer } from "../../utils/calculations/calculateSizeWeights"
import type { RecipeCost } from "../../utils/calculations/calculateCosts"

import {
    calculateSuggestedCandleWeightDetailed,
} from "../../utils/calculations/calculateSuggestedCandleWeight"
import {
    calculateFragranceDistribution,
} from "../../utils/calculations/calculateFragranceDistribution"

interface IngredientsSectionProps {
    recipe: SizesRecipe
    calculatedRecipe: CalculatedRecipeIngredients | null
    recipeCosts: RecipeCost | null
    densities: MaterialDensities
    containers: readonly SizeWeightContainer[]
    materials: Material[]
    onRecipeChange: (recipe: SizesRecipe) => void
    selectedSizeId: string
    setSelectedSizeId: (sizeId: string) => void
    openPanels: Record<string, boolean>
    setOpenPanels: React.Dispatch<
        React.SetStateAction<Record<string, boolean>>
    >
    hasAttemptedSubmit: boolean
}

function formatGrams(value: number): string {
    return `${value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    })} g`
}

function IngredientsSection({
    recipe,
    calculatedRecipe,
    recipeCosts,
    densities,
    containers,
    materials,
    onRecipeChange,
    selectedSizeId,
    setSelectedSizeId,
    openPanels,
    setOpenPanels,
    hasAttemptedSubmit,
}: IngredientsSectionProps) {
    const [suggestionApplied, setSuggestionApplied] = useState(false)
    const suggestionTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        return () => {
            if (suggestionTimer.current !== null) {
                clearTimeout(suggestionTimer.current)
            }
        }
    }, [])

    const selectedSize = recipe.sizes.find(
        (size) => size.id === selectedSizeId,
    )

    const calculatedSize = calculatedRecipe?.sizes.find(
        (size) => size.sizeId === selectedSizeId,
    )

    const selectedSizeCosts = recipeCosts?.sizes.find(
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

    const selectedContainer = containers.find(
        (container) => container.id === selectedSize.containerId,
    )

    const suggestedWeightResult = calculateSuggestedCandleWeightDetailed(
        selectedSize,
        densities,
        selectedContainer?.volume ?? null,
    )

    const suggestedWeight = suggestedWeightResult.weight
    const suggestedWeightError = suggestedWeightResult.error

    const missingDensityNames =
        suggestedWeightError?.type === "missing-wax-density"
            ? suggestedWeightError.materialIds.map(
                (materialId) =>
                    materials.find(
                        (material) => material.id === materialId,
                    )?.name ?? "Okänt vax",
            )
            : []

    const fragranceDistribution = recipe.hasFragrance
        ? calculateFragranceDistribution(
            selectedSize.fragrancePercentage,
            calculatedSize?.parts ?? null,
            selectedSize.parts.length,
        )
        : null

    const fragranceDistributionText =
        !fragranceDistribution
            ? "Fördelning kan inte beräknas än"
            : fragranceDistribution.status === "complete"
                ? `✓ Fördelat 100 % · ${formatGrams(
                    fragranceDistribution.targetWeight,
                )}`
                : fragranceDistribution.status === "under"
                    ? `Kvar att fördela: ${formatGrams(
                        fragranceDistribution.difference,
                    )}`
                    : `${formatGrams(
                        fragranceDistribution.difference,
                    )} för mycket`

    const fragranceDistributionClassName =
        !fragranceDistribution
            ? "border border-dashed border-[#D9BE95] bg-transparent text-[#8C6843]"
            : fragranceDistribution.status === "complete"
                ? "bg-[#DCE3D0] text-[#3F5434]"
                : hasAttemptedSubmit
                    ? "bg-[#F3E3DE] text-[#8A5248]"
                    : "bg-[#EFE4D2] text-[#5C4630]"

    // Vikt per ljus som tal, eller null om den saknas eller är ogiltig.
    const weightPerCandleValue = Number(selectedSize.weightPerCandle)
    const hasWeightPerCandle =
        selectedSize.weightPerCandle.trim() !== "" &&
        Number.isFinite(weightPerCandleValue) &&
        weightPerCandleValue > 0

    const applySuggestedWeight = () => {
        if (suggestedWeight === null) return

        // Avrunda till två decimaler innan vikten sparas, så att
        // avrundningsfel som 161.99999999999997 inte hamnar i receptet.
        updateSize(selectedSize.id, {
            weightPerCandle: String(
                Math.round((suggestedWeight + Number.EPSILON) * 100) / 100,
            ),
        })

        if (suggestionTimer.current !== null) {
            clearTimeout(suggestionTimer.current)
        }

        setSuggestionApplied(true)

        suggestionTimer.current = setTimeout(() => {
            setSuggestionApplied(false)
            suggestionTimer.current = null
        }, 2000)
    }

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
                            {hasWeightPerCandle
                                ? `${formatGrams(weightPerCandleValue)} per ljus`
                                : "Vikt per ljus: –"}
                            {" · "}
                            {recipe.hasFragrance
                                ? `${selectedSize.fragrancePercentage || "–"} % doft`
                                : "Doftfritt"}
                        </p>
                    </div>

                    {recipe.hasFragrance && (
                        <span
                            role="status"
                            className={`whitespace-nowrap rounded-full px-[10px] py-1 text-xs font-semibold ${fragranceDistributionClassName}`}
                        >
                            {fragranceDistributionText}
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
                                    Viktförslaget kan inte beräknas med nuvarande uppgifter.
                                </p>
                            )}
                        </div>

                        <Button
                            variant="secondary"
                            disabled={suggestedWeight === null}
                            onClick={applySuggestedWeight}
                        >
                            {suggestionApplied
                                ? "✓ Förslag använt"
                                : "Använd förslaget"}
                        </Button>
                    </div>

                    {suggestedWeightError && (
                        <div
                            role="alert"
                            className="mt-3 flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft p-3 text-xs leading-relaxed text-danger"
                        >
                            <Info
                                size={16}
                                className="mt-0.5 shrink-0"
                            />

                            <div>
                                {suggestedWeightError.type === "missing-wax-density" ? (
                                    <>
                                        <p>
                                            Följande vax saknar registrerad densitet:
                                        </p>

                                        <ul className="mt-1 list-inside list-disc">
                                            {missingDensityNames.map((name, index) => (
                                                <li key={`${name}-${index}`}>
                                                    {name}
                                                </li>
                                            ))}
                                        </ul>

                                        <Link
                                            to="/materials"
                                            className="mt-1 inline-block font-semibold underline underline-offset-2"
                                        >
                                            Lägg till densitet i materialregistret
                                        </Link>
                                    </>
                                ) : suggestedWeightError.type === "missing-container-volume" ? (
                                    <>
                                        <p>Behållarens volym saknas.</p>

                                        <Link
                                            to="/materials"
                                            className="mt-1 inline-block font-semibold underline underline-offset-2"
                                        >
                                            Lägg till volym i materialregistret
                                        </Link>
                                    </>
                                ) : (
                                    <p>
                                        {suggestedWeightError.type === "invalid-fill-percentage"
                                            ? "Ange en giltig fyllnadsgrad mellan 0 och 100 %."
                                            : suggestedWeightError.type === "missing-parts"
                                                ? "Lägg till minst ett lager eller en del."
                                                : suggestedWeightError.type === "invalid-part-unit"
                                                    ? "Lager och delar behöver anges i procent eller gram."
                                                    : suggestedWeightError.type === "parts-exceed-volume"
                                                        ? "Delarna i gram får inte plats i behållaren. Minska mängden eller välj en större behållare."
                                                        : suggestedWeightError.type === "invalid-part-amount"
                                                            ? "Kontrollera procentfördelningen för lagren och delarna."
                                                            : suggestedWeightError.type === "invalid-wax-ratio"
                                                                ? "Kontrollera att vaxfördelningen summerar till 100 %."
                                                                : suggestedWeightError.type === "missing-wax-material"
                                                                    ? "Välj ett vaxmaterial för varje vaxrad med en fördelning över 0 %."
                                                                    : suggestedWeightError.type === "invalid-part-distribution"
                                                                        ? "Fördelningen mellan lagren och delarna behöver summera till 100 %."
                                                                        : "Viktförslaget kunde inte beräknas. Kontrollera behållare, lager och vaxfördelning."}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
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

                            const partCost =
                                selectedSizeCosts?.parts.find(
                                    (result) => result.partId === part.id,
                                ) ?? null

                            return (
                                <PartIngredientPanel
                                    key={part.id}
                                    part={part}
                                    calculatedPart={calculatedPart}
                                    partCost={partCost}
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

                {/* Sammanfattning för vald storlek */}
                <SizeIngredientSummary
                    size={selectedSize}
                    calculatedSize={calculatedSize ?? null}
                    sizeCost={selectedSizeCosts ?? null}
                    hasFragrance={recipe.hasFragrance}
                />
            </section>
        </div>
    )
}

export default IngredientsSection
