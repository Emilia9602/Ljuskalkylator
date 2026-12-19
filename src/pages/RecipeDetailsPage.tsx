import { useMemo, useState } from "react";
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
import { useRefreshMaterialPrices } from "../hooks/recipes/useRecipeMutations";

import { useRecipeDetailsCalculations } from "../hooks/recipes/useRecipeDetailsCalculations";
import { useRecipeDetailsState } from "../hooks/recipes/useRecipeDetailsState";
import { useRecipeDetailsActions } from "../hooks/recipes/useRecipeDetailsActions";

import { mapRecipeToDetailsData } from "../utils/recipes/recipeDetailsMappers";
import {
    formatMoney,
    formatNumber,
} from "../utils/formatters/recipeDetailsFormatters";
import {
    calculateRecipePriceComparison,
    type RecipeContainerVolume,
} from "../utils/calculations/calculateRecipePriceComparison";
import type { MaterialCostSource } from "../utils/calculations/calculateCosts";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    return "Ett oväntat fel uppstod när materialpriserna skulle uppdateras.";
}

function RecipeDetailsPage() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [updatePricesError, setUpdatePricesError] = useState<string | null>(
        null,
    );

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
        isError: isMaterialsError,
    } = useMaterials();

    const refreshMaterialPrices = useRefreshMaterialPrices();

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
        materialSources,
        totalMaterialCost,
        hasCompleteCosts,
        totalWeight: calculatedTotalWeight,
        totalFragranceWeight,
    } = useRecipeDetailsCalculations({
        data,
        currentMaterials,
        isDraft,
    });

    // Skapa en lista med materialregistrets aktuella priser.
    const currentMaterialSources = useMemo<MaterialCostSource[]>(
        () =>
            currentMaterials.map((material) => ({
                material_id: String(material.id),
                name: material.name,
                type: material.type,
                price_per_unit: null,
                purchase_price: material.purchase_price,
                purchase_quantity: material.purchase_quantity,
                purchase_unit: material.purchase_unit,
                density: material.density,
            })),
        [currentMaterials],
    );

    // Behållarnas sparade volymer används i jämförelsen med nya priser.
    const savedContainerVolumes = useMemo<RecipeContainerVolume[]>(() => {
        if (!data || isDraft) return [];

        return data.recipe_material_snapshots
            .filter((snapshot) => snapshot.type === "container")
            .map((snapshot) => ({
                id: snapshot.material_id,
                volume: snapshot.container_volume,
            }));
    }, [data, isDraft]);

    // Behållarnas aktuella volymer från materialregistret.
    const currentContainerVolumes = useMemo<RecipeContainerVolume[]>(
        () =>
            currentMaterials
                .filter((material) => material.type === "container")
                .map((material) => ({
                    id: String(material.id),
                    volume: material.container_volume,
                })),
        [currentMaterials],
    );

    // Jämför sparade materialpriser med aktuella priser.
    const priceComparison = useMemo(() => {
        if (!calculationInput || isDraft) return null;

        return calculateRecipePriceComparison({
            recipe: calculationInput,
            savedMaterialSources: materialSources,
            currentMaterialSources,
            savedContainerVolumes,
            currentContainerVolumes,
        });
    }, [
        calculationInput,
        isDraft,
        materialSources,
        currentMaterialSources,
        savedContainerVolumes,
        currentContainerVolumes,
    ]);

    // Sidans tillstånd.
    const {
        status,
        setStatus,
        isArchived,
        setIsArchived,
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

    // Uppdatera receptinformationen med den beräknade doftmängden.
    const recipeWithCalculatedFragrance = recipe
        ? {
            ...recipe,
            fragranceAmount: totalFragranceWeight,
        }
        : null;

    // Uppdatera materialpriserna först efter användarens bekräftelse.
    async function handleUpdatePrices() {
        if (
            !data ||
            isDraft ||
            isArchived ||
            !priceComparison ||
            refreshMaterialPrices.isPending
        ) {
            return;
        }

        setUpdatePricesError(null);

        try {
            await refreshMaterialPrices.mutateAsync(recipeId);
            closeModal();
        } catch (error) {
            setUpdatePricesError(getErrorMessage(error));
        }
    }

    function openPriceModal() {
        setUpdatePricesError(null);
        setModalType("prices");
    }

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

    if (recipeQuery.isError || !recipe || !recipeWithCalculatedFragrance) {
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
            {isMaterialsError && (
                <p
                    role="status"
                    className="m-0 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted"
                >
                    Materialregistret kunde inte hämtas. Receptets sparade
                    uppgifter visas, men aktuella materialpriser och
                    materialuppgifter kan saknas.
                </p>
            )}

            {isArchived && (
                <RecipeDetailsBanner
                    type="archived"
                    primaryLabel="Återställ recept"
                    secondaryLabel="Ta bort permanent"
                    onPrimaryAction={() => setModalType("restore")}
                    onSecondaryAction={() => setModalType("delete")}
                />
            )}

            {/* Huvudkort */}
            <section className="flex flex-col gap-[18px] rounded-[20px] border border-border bg-surface p-[18px] shadow-sm sm:p-6">
                <RecipeDetailsHeader
                    name={recipe.name}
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
                    recipe={recipeWithCalculatedFragrance}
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
                    isArchived={isArchived}
                    isOpen={openSections.includes("recipe-costs")}
                    onToggle={() => toggleSection("recipe-costs")}
                    onUpdatePrices={openPriceModal}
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
                priceComparison={priceComparison}
                sizes={calculationInput?.sizes ?? []}
                isUpdatingPrices={refreshMaterialPrices.isPending}
                updatePricesError={updatePricesError}
                onUpdatePrices={handleUpdatePrices}
            />
        </main>
    );
}

export default RecipeDetailsPage;
