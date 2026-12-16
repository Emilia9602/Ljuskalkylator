import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronUp, X } from "lucide-react";

import PageHeader from "../components/ui/PageHeader";
import SectionCard from "../components/calculator/SectionCard";
import PreviewPanel from "../components/calculator/PreviewPanel";
import RecipeInfoSection from "../components/calculator/RecipeInfoSection";
import SizesSection from "../components/calculator/SizesSection";
import PartsSection from "../components/calculator/PartsSection";
import IngredientsSection from "../components/calculator/IngredientsSection";
import WicksSection from "../components/calculator/WicksSection";
import PriceSection from "../components/calculator/PriceSection";

import type { SizesRecipe } from "../types/recipe.types";
import type { Material } from "../types/material.types";
import type { Settings } from "../types/settings.types";

import { buildPreviewData } from "../utils/buildPreviewData";
import { getRecipeWithDetails } from "../services/recipe.service";
import { mapRecipeToSizesRecipe } from "../utils/recipes/mapRecipeToSizesRecipe";
import { createDefaultSizesRecipe } from "../utils/recipes/createDefaultSizesRecipe";
import { getCalculatorRecipeSummary } from "../utils/recipes/getCalculatorRecipeSummary";
import { validateRecipe } from "../utils/validation/validateRecipe";

import useMaterials from "../hooks/materials/useMaterials";
import useSettings from "../hooks/settings/useSettings";
import useSettingWaxRatios from "../hooks/settings/useSettingWaxRatios";
import { useCalculatorRecipeCalculations } from "../hooks/recipes/useCalculatorRecipeCalculations";
import { useCalculatorRecipeValidation } from "../hooks/recipes/useCalculatorRecipeValidation";
import { useCalculatorSave } from "../hooks/recipes/useCalculatorSave";
import { useCalculatorSectionNavigation } from "../hooks/recipes/useCalculatorSectionNavigation";

const sections = [
    { id: "sec1", number: 1, title: "Receptinformation" },
    { id: "sec2", number: 2, title: "Ljus och behållare" },
    { id: "sec3", number: 3, title: "Lager och dekorationer" },
    { id: "sec4", number: 4, title: "Ingredienser" },
    { id: "sec5", number: 5, title: "Vekar" },
    { id: "sec6", number: 6, title: "Material, kostnader och pris" },
];

// Tillfälliga värden som används internt medan inställningarna laddas.
// De visas inte i formuläret och ersätts innan ett nytt recept kan användas.
const initialSettingsFallback = {
    default_fill_percentage: 90,
    default_fragrance_percentage: 8,
    pricing_method: "markup",
    default_markup: 50,
    default_margin: 30,
    default_vat: 25,
} as Settings;

function CalculatorPage() {
    // Läs receptets ID från URL:en.
    const [searchParams] = useSearchParams();

    const recipeIdParam = searchParams.get("recipeId");
    const parsedRecipeId = recipeIdParam ? Number(recipeIdParam) : null;

    const isEditMode = recipeIdParam !== null;

    // Håll reda på om förhandsvisningen är synlig på skärmen.
    const [isPreviewVisible, setIsPreviewVisible] = useState(false);

    // Förhandsvisningens element. Sätts via ref när det har ritats ut,
    // så att observern startar även om sidan först visar en laddningstext.
    const [previewElement, setPreviewElement] =
        useState<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!previewElement) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsPreviewVisible(entry.isIntersecting);
            },
            {
                threshold: 0,
                // Räkna förhandsvisningen som synlig först när den har
                // kommit upp ovanför mobilknappen längst ned.
                rootMargin: "0px 0px -80px 0px",
            },
        );

        observer.observe(previewElement);

        return () => {
            observer.disconnect();
        };
    }, [previewElement]);

    const isValidRecipeId =
        parsedRecipeId !== null &&
        Number.isInteger(parsedRecipeId) &&
        parsedRecipeId > 0;

    // Hämta receptet om ett giltigt ID finns i URL:en.
    const recipeQuery = useQuery({
        queryKey: ["recipe", parsedRecipeId],
        queryFn: () => getRecipeWithDetails(parsedRecipeId!),
        enabled: isEditMode && isValidRecipeId,
    });

    // Hämta standardinställningar och sparad vaxfördelning.
    const settingsQuery = useSettings();
    const waxRatiosQuery = useSettingWaxRatios();

    const settings = settingsQuery.data;
    const waxRatios = waxRatiosQuery.data;

    const {
        data: materials = [],
        isLoading: materialsLoading,
        isError: materialsError,
    } = useMaterials();

    const [recipeId, setRecipeId] = useState<number | null>(null);

    const [savedStatus, setSavedStatus] = useState<"draft" | "untested">(
        "draft",
    );

    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [recipeName, setRecipeName] = useState("");
    const [recipeNotes, setRecipeNotes] = useState("");

    const [sizesRecipe, setSizesRecipe] = useState<SizesRecipe>(() =>
        createDefaultSizesRecipe(initialSettingsFallback, []),
    );

    const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

    // Hantera navigering mellan sektioner och storlekar.
    // Hantera navigering mellan sektioner och storlekar.
    const {
        selectedSizeId,
        setSelectedSizeId,
        openPanels,
        setOpenPanels,
        openSections,
        allOpen,
        toggleSection,
        toggleAllSections,
        openIngredients,
        openNextSection,
        openValidationError,
        openValidationErrors,
    } = useCalculatorSectionNavigation({ sizesRecipe });

    // Håll reda på vilket recept som redan har lästs in.
    const loadedRecipeId = useRef<number | null>(null);

    // Håll reda på om standardvärdena för ett nytt recept har initierats.
    const initializedNewRecipe = useRef(false);

    // Fyll formuläret när det befintliga receptet har hämtats.
    useEffect(() => {
        const recipe = recipeQuery.data;

        if (!recipe || loadedRecipeId.current === recipe.id) {
            return;
        }

        setRecipeId(recipe.id);
        setRecipeName(recipe.name);
        setRecipeNotes(recipe.notes ?? "");

        setSavedStatus(
            recipe.status === "untested" ? "untested" : "draft",
        );

        setSizesRecipe(mapRecipeToSizesRecipe(recipe));
        setSelectedSizeId(recipe.recipe_sizes[0]?.id ?? "");

        setHasUnsavedChanges(false);
        setHasAttemptedSubmit(false);

        loadedRecipeId.current = recipe.id;
    }, [recipeQuery.data, setSelectedSizeId]);

    // Initiera ett nytt recept när inställningarna har hämtats.
    useEffect(() => {
        if (
            isEditMode ||
            settingsQuery.isLoading ||
            waxRatiosQuery.isLoading ||
            settingsQuery.isError ||
            waxRatiosQuery.isError ||
            !settings ||
            !waxRatios ||
            initializedNewRecipe.current
        ) {
            return;
        }

        const defaultRecipe = createDefaultSizesRecipe(settings, waxRatios);

        setSizesRecipe(defaultRecipe);
        setSelectedSizeId(defaultRecipe.sizes[0]?.id ?? "");

        setHasUnsavedChanges(false);
        setHasAttemptedSubmit(false);

        initializedNewRecipe.current = true;
    }, [
        isEditMode,
        settings,
        settingsQuery.isLoading,
        settingsQuery.isError,
        waxRatios,
        waxRatiosQuery.isLoading,
        waxRatiosQuery.isError,
        setSelectedSizeId,
    ]);

    // Markera receptet som ändrat när information eller inställningar uppdateras.
    const handleSizesRecipeChange: Dispatch<SetStateAction<SizesRecipe>> = (
        nextRecipe,
    ) => {
        setSizesRecipe(nextRecipe);
        setHasUnsavedChanges(true);
        clearSaveMessages();
    };

    const handleNameChange = (value: string) => {
        setRecipeName(value);
        setHasUnsavedChanges(true);
        clearSaveMessages();
    };

    const handleNotesChange = (value: string) => {
        setRecipeNotes(value);
        setHasUnsavedChanges(true);
        clearSaveMessages();
    };

    // Beräkna ingredienser, materialkostnader och valideringsunderlag.
    const {
        materialDensities,
        containers,
        validationMaterials,
        calculatedRecipe,
        recipeCosts,
    } = useCalculatorRecipeCalculations({
        sizesRecipe,
        materials: materials as Material[],
        isEditMode,
        materialSnapshots:
            recipeQuery.data?.recipe_material_snapshots ?? [],
    });

    // Validera receptet och kontrollera att ingredienssektionen är komplett.
    const {
        validationResult,
        ingredientsComplete,
    } = useCalculatorRecipeValidation({
        recipeName,
        sizesRecipe,
        validationMaterials,
        hasAttemptedSubmit,
        materialsLoading,
        materialsError,
        calculatedRecipe,
    });

    // Hantera vad som ska uppdateras när en sparning lyckas.
    const handleSaved = (
        savedRecipeId: number,
        status: "draft" | "untested",
    ) => {
        setRecipeId(savedRecipeId);
        setSavedStatus(status);
        setHasUnsavedChanges(false);

        if (status === "draft") {
            setHasAttemptedSubmit(false);
        }
    };

    // Hantera sparning och sparmeddelanden.
    const {
        saveRecipe,
        saveError,
        saveSuccess,
        setSaveError,
        setSaveSuccess,
        clearSaveMessages,
        isSaving,
    } = useCalculatorSave({
        recipeId,
        recipeName,
        recipeNotes,
        sizesRecipe,
        onSaved: handleSaved,
    });

    // Sammanfattningar och status för receptets sektioner.
    const {
        sizesSummary,
        sizesComplete,
        wickStats,
        wicksSummary,
        pricingComplete,
    } = getCalculatorRecipeSummary(sizesRecipe);

    // Spara receptet som utkast utan fullständig validering.
    const handleSaveDraft = async () => {
        await saveRecipe("draft");
    };

    // Validera och spara receptet som ej testat.
    const handleSubmitForTesting = async () => {
        setHasAttemptedSubmit(true);
        clearSaveMessages();

        if (materialsLoading) {
            setSaveError(
                "Materialregistret laddas fortfarande. Försök igen om en liten stund.",
            );
            return;
        }

        if (materialsError) {
            setSaveError(
                "Materialregistret kunde inte hämtas. Kontrollera anslutningen och försök igen.",
            );
            return;
        }

        const result = validateRecipe(
            recipeName,
            sizesRecipe,
            validationMaterials,
        );

        if (!result.isValid) {
            openValidationErrors(result.errors);
            return;
        }

        await saveRecipe("untested");
    };

    // Öppna rätt sektion när användaren klickar på ett valideringsfel.
    const handleValidationErrorClick = (
        error: (typeof validationResult.errors)[number],
    ) => {
        openValidationError(error);
    };

    // Datum då materialpriserna senast sparades med receptet.
    const materialPricesSavedAt = (
        recipeQuery.data?.recipe_material_snapshots ?? []
    ).reduce<string | null>(
        (latest, snapshot) =>
            latest === null || snapshot.created_at > latest
                ? snapshot.created_at
                : latest,
        null,
    );

    // Skapa förhandsvisningsdata.
    const preview = buildPreviewData(
        sizesRecipe,
        calculatedRecipe,
        containers,
        recipeCosts,
    );

    // Visa laddning medan receptet hämtas.
    if (isEditMode && !isValidRecipeId) {
        return (
            <p role="alert" className="p-6 text-danger">
                Ogiltigt recept-ID.
            </p>
        );
    }

    if (isEditMode && recipeQuery.isLoading) {
        return (
            <p role="status" className="p-6 text-muted">
                Hämtar recept...
            </p>
        );
    }

    if (isEditMode && recipeQuery.isError) {
        return (
            <p role="alert" className="p-6 text-danger">
                Receptet kunde inte hämtas. Försök igen.
            </p>
        );
    }

    // Visa fel om inställningarna inte kan hämtas för ett nytt recept.
    if (
        !isEditMode &&
        (settingsQuery.isError || waxRatiosQuery.isError)
    ) {
        return (
            <p role="alert" className="p-6 text-danger">
                Standardinställningarna kunde inte hämtas. Kontrollera
                anslutningen och försök igen.
            </p>
        );
    }

    // Vänta med att visa ett nytt recept tills standardinställningarna är klara.
    if (
        !isEditMode &&
        (settingsQuery.isLoading ||
            waxRatiosQuery.isLoading ||
            !initializedNewRecipe.current)
    ) {
        return (
            <p role="status" className="p-6 text-muted">
                Hämtar standardinställningar...
            </p>
        );
    }

    // Knapp som fäller ihop eller visar alla sektioner.
    const toggleAllButton = (
        <button
            type="button"
            onClick={toggleAllSections}
            aria-expanded={allOpen}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-accent-light bg-transparent px-3.5 text-[13px] font-semibold text-accent transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
            {allOpen ? (
                <>
                    <ChevronUp size={16} aria-hidden="true" />
                    Fäll ihop alla<span className="hidden sm:inline"> fält</span>
                </>
            ) : (
                <>
                    <ChevronDown size={16} aria-hidden="true" />
                    Visa alla<span className="hidden sm:inline"> fält</span>
                </>
            )}
        </button>
    );

    return (
        <section id="toppen" className="pb-[120px] lg:pb-10">
            {/* Bekräftelse när receptet har sparats. */}
            {saveSuccess && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed left-4 right-4 top-4 z-[100] mx-auto flex max-w-2xl items-start gap-3 rounded-xl border border-success-border bg-success-bg p-4 shadow-lg"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-success">
                            Sparat!
                        </p>

                        <p className="mt-1 text-sm text-success">
                            {saveSuccess}
                        </p>

                        <Link
                            to="/recipes"
                            className="mt-2 inline-block text-sm font-semibold text-success underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-success"
                        >
                            Gå till Mina recept
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSaveSuccess(null)}
                        aria-label="Stäng bekräftelsen"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-success transition hover:bg-success-soft focus-visible:outline-2 focus-visible:outline-success"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Felmeddelande när sparningen misslyckas. */}
            {saveError && (
                <div
                    role="alert"
                    aria-live="assertive"
                    className="fixed left-4 right-4 top-4 z-[100] mx-auto flex max-w-2xl items-start gap-3 rounded-xl border border-danger-border bg-danger-bg p-4 shadow-lg"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-danger">
                            Receptet kunde inte sparas
                        </p>

                        <p className="mt-1 text-sm text-danger">
                            {saveError}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSaveError(null)}
                        aria-label="Stäng felmeddelandet"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-danger transition hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Status och sidhuvud. */}
            <div className="mb-6 flex flex-col gap-4 lg:mb-2 lg:flex-row lg:items-start lg:justify-between">
                <div className="lg:w-full">
                    <PageHeader
                        title="Receptkalkylator"
                        description="Fyll i sektionerna uppifrån och ned. Förhandsvisningen räknas om direkt."
                    />

                    {/* Visas här på mobil. På dator visas texten bredvid knappen nedanför. */}
                    <p className="mt-2 text-xs text-muted lg:hidden">
                        Fält med{" "}
                        <span className="font-semibold text-danger">*</span>{" "}
                        krävs för att spara receptet som Ej testat.
                    </p>
                </div>

                <div className="flex items-center justify-between gap-3 lg:justify-end">
                    {/* Status: på mobil samlade till vänster, knappen till höger. */}
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 lg:gap-4">
                        <span className="rounded-full bg-status-pending-bg px-3 py-1 text-xs font-semibold text-status-pending-text">
                            {savedStatus === "untested" && !hasUnsavedChanges
                                ? "Ej testat"
                                : "Utkast"}
                        </span>

                        <div
                            role="status"
                            aria-live="polite"
                            className="flex items-center gap-2 text-sm font-semibold"
                        >
                            {isSaving ? (
                                <>
                                    <span className="h-2 w-2 rounded-full bg-accent" />
                                    <span className="text-muted">
                                        Sparar recept...
                                    </span>
                                </>
                            ) : saveError ? (
                                <span className="text-danger">
                                    Kunde inte spara
                                </span>
                            ) : hasUnsavedChanges && recipeId !== null ? (
                                <span className="text-muted">
                                    Osparade ändringar
                                </span>
                            ) : recipeId !== null ? (
                                <>
                                    <span className="h-2 w-2 rounded-full bg-success" />
                                    <span className="text-success">
                                        Recept sparat
                                    </span>
                                </>
                            ) : (
                                <span className="text-muted">Nytt recept</span>
                            )}
                        </div>
                    </div>

                    {/* Knapp för mobil. */}
                    <div className="shrink-0 lg:hidden">
                        {toggleAllButton}
                    </div>
                </div>
            </div>

            {/* Dator: text och knapp på samma höjd som tidigare, men i samma
                kolumner som sektionerna och förhandsvisningen, så att knappen
                linjerar med sektionernas högerkant. */}
            <div className="mb-6 hidden lg:grid lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-6">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-muted">
                        Fält med{" "}
                        <span className="font-semibold text-danger">*</span>{" "}
                        krävs för att spara receptet som Ej testat.
                    </p>

                    {toggleAllButton}
                </div>
            </div>

            {/* Felmeddelande även i formuläret. */}
            {saveError && (
                <p
                    role="alert"
                    className="mb-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger"
                >
                    {saveError}
                </p>
            )}

            <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-6">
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
                                    onNameChange={handleNameChange}
                                    onNotesChange={handleNotesChange}
                                />
                            ) : section.number === 2 ? (
                                <SizesSection
                                    recipe={sizesRecipe}
                                    densities={materialDensities}
                                    onRecipeChange={handleSizesRecipeChange}
                                />
                            ) : section.number === 3 ? (
                                <PartsSection
                                    recipe={sizesRecipe}
                                    calculatedRecipe={calculatedRecipe}
                                    onRecipeChange={handleSizesRecipeChange}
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
                                    onRecipeChange={handleSizesRecipeChange}
                                    selectedSizeId={selectedSizeId}
                                    setSelectedSizeId={setSelectedSizeId}
                                    openPanels={openPanels}
                                    setOpenPanels={setOpenPanels}
                                />
                            ) : section.number === 5 ? (
                                <WicksSection
                                    recipe={sizesRecipe}
                                    onRecipeChange={handleSizesRecipeChange}
                                />
                            ) : (
                                <PriceSection
                                    recipe={sizesRecipe}
                                    onRecipeChange={handleSizesRecipeChange}
                                    calculatedRecipe={calculatedRecipe}
                                    materials={materials as Material[]}
                                    materialSnapshots={
                                        recipeQuery.data?.recipe_material_snapshots ?? []
                                    }
                                    materialPricesSavedAt={materialPricesSavedAt}
                                    isEditMode={isEditMode}
                                />
                            )}
                        </SectionCard>
                    ))}
                </div>

                <div
                    id="forhandsvisning"
                    ref={setPreviewElement}
                    className="lg:sticky lg:top-6 lg:self-start"
                >
                    <PreviewPanel
                        preview={preview}
                        hasAttemptedSubmit={hasAttemptedSubmit}
                        validationErrors={validationResult.errors}
                        onSaveDraft={handleSaveDraft}
                        onSubmitForTesting={handleSubmitForTesting}
                        onErrorClick={handleValidationErrorClick}
                    />
                </div>
            </div>

            {/* Mobilknapp: visas bara när förhandsvisningen inte syns. */}
            <a
                href="#forhandsvisning"
                aria-hidden={isPreviewVisible}
                tabIndex={isPreviewVisible ? -1 : 0}
                className={`fixed bottom-4 left-4 right-4 z-50 flex min-h-[52px] items-center justify-between rounded-[14px] bg-accent px-5 text-[15px] font-semibold text-surface shadow-[0_6px_18px_rgba(52,45,38,0.25)] transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden ${isPreviewVisible
                    ? "pointer-events-none translate-y-4 opacity-0"
                    : "translate-y-0 opacity-100"
                    }`}
            >
                <span>Visa förhandsvisning</span>

                <span className="flex items-center gap-2">
                    {preview.fabText}
                    <ChevronDown size={18} aria-hidden="true" />
                </span>
            </a>
        </section>
    );
}

export default CalculatorPage;