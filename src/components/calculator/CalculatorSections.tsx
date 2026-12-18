import type { Dispatch, SetStateAction } from "react";

import SectionCard from "./SectionCard";
import RecipeInfoSection from "./RecipeInfoSection";
import SizesSection from "./SizesSection";
import PartsSection from "./PartsSection";
import IngredientsSection from "./IngredientsSection";
import WicksSection from "./WicksSection";
import PriceSection from "./PriceSection";

import type { SizesRecipe } from "../../types/recipe.types";
import type { Material } from "../../types/material.types";

import { getCalculatorRecipeSummary } from "../../utils/recipes/getCalculatorRecipeSummary";

import type { useCalculatorRecipeCalculations } from "../../hooks/recipes/useCalculatorRecipeCalculations";
import type { useCalculatorRecipeValidation } from "../../hooks/recipes/useCalculatorRecipeValidation";
import type { useCalculatorSectionNavigation } from "../../hooks/calculator/useCalculatorSectionNavigation";
import type { getRecipeWithDetails } from "../../services/recipe.service";

const sections = [
    { id: "sec1", number: 1, title: "Receptinformation" },
    { id: "sec2", number: 2, title: "Ljus och behållare" },
    { id: "sec3", number: 3, title: "Lager och dekorationer" },
    { id: "sec4", number: 4, title: "Ingredienser" },
    { id: "sec5", number: 5, title: "Vekar" },
    { id: "sec6", number: 6, title: "Material, kostnader och pris" },
];

type CalculationData = ReturnType<typeof useCalculatorRecipeCalculations>;
type ValidationData = ReturnType<typeof useCalculatorRecipeValidation>;
type NavigationData = ReturnType<typeof useCalculatorSectionNavigation>;

type RecipeMaterialSnapshots = Awaited<
    ReturnType<typeof getRecipeWithDetails>
>["recipe_material_snapshots"];

interface CalculatorSectionsProps {
    recipeName: string;
    recipeNotes: string;
    sizesRecipe: SizesRecipe;
    onRecipeChange: Dispatch<SetStateAction<SizesRecipe>>;
    onNameChange: (value: string) => void;
    onNotesChange: (value: string) => void;

    calculationData: CalculationData;
    validationData: ValidationData;
    navigationData: NavigationData;

    materialPricesSavedAt: string | null;
    materialSnapshots: RecipeMaterialSnapshots;
    materials: Material[];
    isEditMode: boolean;

    hasAttemptedSubmit: boolean;
    onValidationErrorClick: (
        error: ValidationData["validationResult"]["errors"][number],
    ) => void;
}

function CalculatorSections({
    recipeName,
    recipeNotes,
    sizesRecipe,
    onRecipeChange,
    onNameChange,
    onNotesChange,
    calculationData,
    validationData,
    navigationData,
    materialPricesSavedAt,
    materialSnapshots,
    materials,
    isEditMode,
    hasAttemptedSubmit,
}: CalculatorSectionsProps) {
    const {
        materialDensities,
        containers,
        calculatedRecipe,
        recipeCosts,
    } = calculationData;

    const {
        validationResult,
        ingredientsComplete,
    } = validationData;

    const {
        selectedSizeId,
        setSelectedSizeId,
        openPanels,
        setOpenPanels,
        openSections,
        toggleSection,
        openIngredients,
        openNextSection,
    } = navigationData;

    const {
        sizesSummary,
        sizesComplete,
        wickStats,
        wicksSummary,
        pricingComplete,
    } = getCalculatorRecipeSummary(sizesRecipe);

    return (
        <div className="flex flex-col gap-3 lg:gap-4">
            {sections.map((section) => (
                <SectionCard
                    key={section.id}
                    id={section.id}
                    number={section.number}
                    title={section.title}
                    summary={
                        section.number === 1
                            ? recipeName.trim() || "Receptnamn ej angivet"
                            : section.number === 2
                                ? sizesSummary
                                : section.number === 3
                                    ? `${sizesRecipe.sizes.reduce(
                                        (total, size) =>
                                            total + size.parts.length,
                                        0,
                                    )} delar`
                                    : section.number === 4
                                        ? ingredientsComplete
                                            ? "Ingredienser ifyllda"
                                            : "Ej påbörjad"
                                        : section.number === 5
                                            ? wicksSummary
                                            : section.number === 6
                                                ? recipeCosts?.costTotal != null
                                                    ? `${recipeCosts.costTotal.toFixed(2)} kr i materialkostnad`
                                                    : "Materialkostnad kan inte beräknas"
                                                : "Ej påbörjad"
                    }
                    status={
                        section.number === 1
                            ? recipeName.trim()
                                ? "done"
                                : "neutral"
                            : section.number === 2
                                ? sizesComplete
                                    ? "done"
                                    : "neutral"
                                : section.number === 3
                                    ? sizesRecipe.sizes.every((size) =>
                                        size.parts.every(
                                            (part) => Number(part.amount) > 0,
                                        ),
                                    ) &&
                                        sizesRecipe.sizes.some(
                                            (size) => size.parts.length > 0,
                                        )
                                        ? "done"
                                        : "neutral"
                                    : section.number === 4
                                        ? ingredientsComplete
                                            ? "done"
                                            : "neutral"
                                        : section.number === 5
                                            ? wickStats.allComplete
                                                ? "done"
                                                : "neutral"
                                            : section.number === 6
                                                ? pricingComplete
                                                    ? "done"
                                                    : "neutral"
                                                : "neutral"
                    }
                    errorCount={
                        hasAttemptedSubmit
                            ? validationResult.errors.filter(
                                (error) => error.section === section.number,
                            ).length
                            : 0
                    }
                    open={openSections[section.number]}
                    onToggle={() => toggleSection(section.number)}
                    onNext={
                        section.number < 6
                            ? () => openNextSection(section.number)
                            : undefined
                    }
                    nextLabel={sections[section.number]?.title}
                    isLast={section.number === 6}
                >
                    {section.number === 1 ? (
                        <RecipeInfoSection
                            name={recipeName}
                            notes={recipeNotes}
                            nameError={
                                validationResult.errors.find(
                                    (error) => error.id === "recipe-name",
                                )?.text
                            }
                            onNameChange={onNameChange}
                            onNotesChange={onNotesChange}
                        />
                    ) : section.number === 2 ? (
                        <SizesSection
                            recipe={sizesRecipe}
                            densities={materialDensities}
                            onRecipeChange={onRecipeChange}
                        />
                    ) : section.number === 3 ? (
                        <PartsSection
                            recipe={sizesRecipe}
                            calculatedRecipe={calculatedRecipe}
                            containers={containers}
                            densities={materialDensities}
                            onRecipeChange={onRecipeChange}
                            selectedSizeId={selectedSizeId}
                            setSelectedSizeId={setSelectedSizeId}
                            openIngredients={openIngredients}
                        />
                    ) : section.number === 4 ? (
                        <IngredientsSection
                            recipe={sizesRecipe}
                            calculatedRecipe={calculatedRecipe}
                            recipeCosts={recipeCosts}
                            densities={materialDensities}
                            containers={containers}
                            materials={materials}
                            onRecipeChange={onRecipeChange}
                            selectedSizeId={selectedSizeId}
                            setSelectedSizeId={setSelectedSizeId}
                            openPanels={openPanels}
                            setOpenPanels={setOpenPanels}
                            hasAttemptedSubmit={hasAttemptedSubmit}
                        />
                    ) : section.number === 5 ? (
                        <WicksSection
                            recipe={sizesRecipe}
                            onRecipeChange={onRecipeChange}
                        />
                    ) : (
                        <PriceSection
                            recipe={sizesRecipe}
                            onRecipeChange={onRecipeChange}
                            calculatedRecipe={calculatedRecipe}
                            materials={materials}
                            materialSnapshots={materialSnapshots}
                            materialPricesSavedAt={materialPricesSavedAt}
                            isEditMode={isEditMode}
                        />
                    )}
                </SectionCard>
            ))}
        </div>
    );
}

export default CalculatorSections;