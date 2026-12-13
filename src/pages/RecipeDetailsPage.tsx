import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import RecipeDetailsHeader from "../components/recipes/details/RecipeDetailsHeader";
import RecipeDetailsNavigation from "../components/recipes/details/RecipeDetailsNavigation";
import RecipeInformationSection from "../components/recipes/details/RecipeInformationSection";
import RecipeSizesSection from "../components/recipes/details/RecipeSizesSection";
import RecipePartsSection from "../components/recipes/details/RecipePartsSection";
import RecipeCostsSection from "../components/recipes/details/RecipeCostsSection";
import RecipePricingSection from "../components/recipes/details/RecipePricingSection";
import RecipeDetailsModals from "../components/recipes/details/RecipeDetailsModals";
import RecipeDetailsBanner from "../components/recipes/details/RecipeDetailsBanner";
import StatBox from "../components/recipes/details/StatBox";

import { getRecipeWithDetails } from "../services/recipe.service";
import useMaterials from "../hooks/materials/useMaterials";

import { useRecipeDetailsCalculations } from "../hooks/recipes/useRecipeDetailsCalculations";
import { useRecipeDetailsState } from "../hooks/recipes/useRecipeDetailsState";
import { useRecipeDetailsActions } from "../hooks/recipes/useRecipeDetailsActions";

import { mapRecipeToDetailsData } from "../utils/recipes/recipeDetailsMappers";
import {
    formatMoney,
    formatNumber,
} from "../utils/formatters/recipeDetailsFormatters";

function RecipeDetailsPage() {
    const navigate = useNavigate();
    const { id } = useParams();

    const recipeId = Number(id);

    const hasValidRecipeId =
        id !== undefined &&
        Number.isInteger(recipeId) &&
        recipeId > 0;

    // Hämta receptet från Supabase.
    const recipeQuery = useQuery({
        queryKey: ["recipe", recipeId],
        queryFn: () => getRecipeWithDetails(recipeId),
        enabled: hasValidRecipeId,
    });

    // Hämta materialregistret för aktuella priser och densiteter.
    const {
        data: currentMaterials = [],
        isLoading: isLoadingMaterials,
    } = useMaterials();

    const data = recipeQuery.data;
    const isDraft = data?.status === "draft";

    // Hämta aktuellt material för receptets doftolja.
    const currentFragrance = useMemo(() => {
        if (!data?.fragrance_material_id) return null;

        return (
            currentMaterials.find(
                (material) =>
                    String(material.id) === data.fragrance_material_id,
            ) ?? null
        );
    }, [data, currentMaterials]);

    // Omvandla receptets grunduppgifter till detaljsidans format.
    const recipe = useMemo(
        () =>
            data
                ? mapRecipeToDetailsData(data, currentFragrance)
                : null,
        [data, currentFragrance],
    );

    // Beräkningar för ingredienser, vikter och materialkostnader.
    const {
        calculationInput,
        calculatedCosts,
        recipeSizes,
        recipePartSizes,
        costSizes,
        totalMaterialCost,
        hasCompleteCosts,
        totalWeight: calculatedTotalWeight,
    } = useRecipeDetailsCalculations({
        data,
        currentMaterials,
        isDraft,
    });

    // Sidans tillstånd.
    const {
        status,
        setStatus,
        isArchived,
        setIsArchived,
        isCopy,
        openSections,
        allOpen,
        toggleSection,
        toggleAllSections,
        openAndNavigateToSection,
        modalType,
        setModalType,
        closeModal,
        copyName,
        setCopyName,
    } = useRecipeDetailsState({
        recipeStatus: data?.status,
        isRecipeArchived: data?.is_archived,
        recipeName: recipe?.name,
    });

    // Åtgärder för receptet.
    const {
        handleApprove,
        handleArchive,
        handleRestore,
        handleDelete,
        handleCopy,
    } = useRecipeDetailsActions({
        recipeId,
        data,
        copyName,
        setStatus,
        setIsArchived,
        closeModal,
    });

    // Beräkningar för sidans nyckeltal.
    const hasSizes = recipeSizes.length > 0;

    const hasValidWeight =
        hasSizes &&
        recipeSizes.every(
            (size) =>
                typeof size.weightPerCandle === "number" &&
                Number.isFinite(size.weightPerCandle) &&
                Number.isFinite(size.quantity),
        );

    const hasCostSizes = costSizes.length > 0;

    const totalWeight =
        hasValidWeight ? calculatedTotalWeight : null;

    // Visa laddnings- och felmeddelanden.
    if (!hasValidRecipeId) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">
                    Ogiltigt recept-ID.
                </p>
            </main>
        );
    }

    if (recipeQuery.isLoading || isLoadingMaterials) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">
                    Hämtar recept...
                </p>
            </main>
        );
    }

    if (recipeQuery.isError || !recipe) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">
                    Det gick inte att hämta receptet. Kontrollera att receptet
                    finns och försök igen.
                </p>

                <button
                    type="button"
                    onClick={() => navigate("/recipes")}
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <ArrowLeft size={18} aria-hidden="true" />
                    Tillbaka till Mina recept
                </button>
            </main>
        );
    }

    const editTo = `/calculator?recipeId=${recipe.id ?? ""}`;

    return (
        <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 px-4 pb-12 pt-[18px] sm:px-8 sm:pb-16 sm:pt-7">
            {/* Tillbaka */}
            <button
                type="button"
                onClick={() => navigate("/recipes")}
                className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <ArrowLeft size={18} aria-hidden="true" />
                Tillbaka till Mina recept
            </button>

            {/* Informationsmeddelanden */}
            {isArchived && (
                <RecipeDetailsBanner
                    type="archived"
                    primaryLabel="Återställ recept"
                    secondaryLabel="Ta bort permanent"
                    onPrimaryAction={() => setModalType("restore")}
                    onSecondaryAction={() => setModalType("delete")}
                />
            )}

            {isCopy && (
                <RecipeDetailsBanner
                    type="copy"
                    originalRecipeName={recipe.name}
                    primaryLabel="Visa originalet"
                    onPrimaryAction={() =>
                        navigate(`/recipes/${recipe.id}`)
                    }
                />
            )}

            {/* Huvudkort */}
            <section className="flex flex-col gap-[18px] rounded-[20px] border border-border bg-surface p-[18px] shadow-sm sm:p-6">
                <RecipeDetailsHeader
                    name={isCopy ? copyName : recipe.name}
                    status={status}
                    updatedAt={recipe.updatedAt}
                    editTo={editTo}
                    isArchived={isArchived}
                    onApprove={() => setModalType("approve")}
                    onCopy={() => {
                        setCopyName(`Kopia av ${recipe.name}`);
                        setModalType("copy");
                    }}
                    onArchive={() => setModalType("archive")}
                />

                {/* Nyckeltal */}
                <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                    <StatBox
                        label="Antal ljus"
                        value={formatNumber(recipe.candleCount, 0)}
                    />

                    <StatBox
                        label="Ljusstorlekar"
                        value={
                            hasSizes
                                ? formatNumber(recipeSizes.length, 0)
                                : "–"
                        }
                        tone={hasSizes ? "default" : "muted"}
                    />

                    <StatBox
                        label="Total vikt"
                        value={
                            totalWeight === null
                                ? "–"
                                : `${formatNumber(totalWeight, 0)} g`
                        }
                        tone={
                            totalWeight === null ? "muted" : "default"
                        }
                    />

                    <StatBox
                        label="Materialkostnad"
                        value={
                            !hasCostSizes || totalMaterialCost === null
                                ? "–"
                                : `${hasCompleteCosts ? "" : "Minst "}${formatMoney(totalMaterialCost)}`
                        }
                        tone={
                            !hasCostSizes
                                ? "muted"
                                : hasCompleteCosts
                                    ? "default"
                                    : "danger"
                        }
                    />
                </div>

                {/* Navigering mellan sektionerna */}
                <div className="border-t border-border pt-5 lg:border-t-0 lg:pt-0">
                    <RecipeDetailsNavigation
                        allOpen={allOpen}
                        onToggleAll={toggleAllSections}
                        onNavigateToSection={openAndNavigateToSection}
                    />
                </div>
            </section>

            {/* Receptets olika avsnitt */}
            <div className="flex flex-col gap-5">
                <RecipeInformationSection
                    recipe={recipe}
                    sizes={recipePartSizes}
                    status={status}
                    isOpen={openSections.includes("recipe-info")}
                    onToggle={() => toggleSection("recipe-info")}
                />

                <RecipeSizesSection
                    sizes={recipeSizes}
                    isOpen={openSections.includes("recipe-sizes")}
                    onToggle={() => toggleSection("recipe-sizes")}
                />

                <RecipePartsSection
                    sizes={recipePartSizes}
                    isOpen={openSections.includes("recipe-parts")}
                    onToggle={() => toggleSection("recipe-parts")}
                />

                <RecipeCostsSection
                    sizes={costSizes}
                    materialPricesSavedAt={recipe.materialPricesSavedAt}
                    usesCurrentPrices={isDraft}
                    isCopy={isCopy}
                    isArchived={isArchived}
                    isOpen={openSections.includes("recipe-costs")}
                    onToggle={() => toggleSection("recipe-costs")}
                />

                <RecipePricingSection
                    sizes={calculationInput?.sizes ?? []}
                    sizeCosts={calculatedCosts?.sizes ?? []}
                    isOpen={openSections.includes("recipe-pricing")}
                    onToggle={() => toggleSection("recipe-pricing")}
                />
            </div>

            {/* Bekräftelse- och åtgärdsmodaler */}
            <RecipeDetailsModals
                modalType={modalType}
                recipeName={recipe.name}
                copyName={copyName}
                onCopyNameChange={setCopyName}
                onClose={closeModal}
                onApprove={handleApprove}
                onArchive={handleArchive}
                onRestore={handleRestore}
                onDelete={handleDelete}
                onCopy={handleCopy}
            />
        </main>
    );
}

export default RecipeDetailsPage;
