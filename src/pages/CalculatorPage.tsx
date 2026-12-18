import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import PageHeader from "../components/ui/PageHeader";
import UnsavedChangesModal from "../components/ui/UnsavedChangesModal";
import PreviewPanel from "../components/calculator/PreviewPanel";
import CalculatorSections from "../components/calculator/CalculatorSections";
import CalculatorSaveStatus from "../components/calculator/CalculatorSaveStatus";
import CalculatorPreviewButton from "../components/calculator/CalculatorPreviewButton";

import type { SizesRecipe } from "../types/recipe.types";
import type { Material } from "../types/material.types";
import type { Settings } from "../types/settings.types";

import { buildPreviewData } from "../utils/buildPreviewData";
import { getRecipeWithDetails } from "../services/recipe.service";
import { mapRecipeToSizesRecipe } from "../utils/recipes/mapRecipeToSizesRecipe";
import { createDefaultSizesRecipe } from "../utils/recipes/createDefaultSizesRecipe";
import { validateRecipe } from "../utils/validation/validateRecipe";

import useMaterials from "../hooks/materials/useMaterials";
import useSettings from "../hooks/settings/useSettings";
import useSettingWaxRatios from "../hooks/settings/useSettingWaxRatios";
import { useCalculatorRecipeCalculations } from "../hooks/recipes/useCalculatorRecipeCalculations";
import { useCalculatorRecipeValidation } from "../hooks/recipes/useCalculatorRecipeValidation";
import { useCalculatorSave } from "../hooks/recipes/useCalculatorSave";
import { useCalculatorSectionNavigation } from "../hooks/calculator/useCalculatorSectionNavigation";
import { useCalculatorPreviewVisibility } from "../hooks/calculator/useCalculatorPreviewVisibility";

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
    const navigate = useNavigate();

    const [pendingNavigation, setPendingNavigation] = useState<string | null>(
        null,
    );

    // Läs receptets ID från URL:en.
    const [searchParams] = useSearchParams();

    const recipeIdParam = searchParams.get("recipeId");
    const parsedRecipeId = recipeIdParam ? Number(recipeIdParam) : null;

    const isEditMode = recipeIdParam !== null;

    // Håll reda på de vanliga sparknapparnas position på skärmen.
    const {
        areSaveButtonsVisible,
        setSaveButtonsElement,
    } = useCalculatorPreviewVisibility();

    // Hämta receptet om ett giltigt ID finns i URL:en.
    const isValidRecipeId =
        parsedRecipeId !== null &&
        Number.isInteger(parsedRecipeId) &&
        parsedRecipeId > 0;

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
    const navigationData = useCalculatorSectionNavigation({ sizesRecipe });

    const {
        openValidationError,
        openValidationErrors,
    } = navigationData;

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
        navigationData.setSelectedSizeId(
            recipe.recipe_sizes[0]?.id ?? "",
        );

        setHasUnsavedChanges(false);
        setHasAttemptedSubmit(false);

        loadedRecipeId.current = recipe.id;
    }, [recipeQuery.data, navigationData.setSelectedSizeId]);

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
        navigationData.setSelectedSizeId(defaultRecipe.sizes[0]?.id ?? "");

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
        navigationData.setSelectedSizeId,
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
    const calculationData = useCalculatorRecipeCalculations({
        sizesRecipe,
        materials: materials as Material[],
        isEditMode,
        materialSnapshots:
            recipeQuery.data?.recipe_material_snapshots ?? [],
    });

    const {
        containers,
        validationMaterials,
        calculatedRecipe,
        recipeCosts,
    } = calculationData;

    // Validera receptet och kontrollera att ingredienssektionen är komplett.
    const validationData = useCalculatorRecipeValidation({
        recipeName,
        sizesRecipe,
        validationMaterials,
        hasAttemptedSubmit,
        materialsLoading,
        materialsError,
        calculatedRecipe,
    });

    const { validationResult } = validationData;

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

    // Fånga försök att navigera till en annan sida i applikationen.
    useEffect(() => {
        if (!hasUnsavedChanges || isSaving) {
            return;
        }

        const handleNavigationClick = (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            const target = event.target;

            if (!(target instanceof Element)) {
                return;
            }

            const link = target.closest<HTMLAnchorElement>("a[href]");

            if (
                !link ||
                link.target ||
                link.hasAttribute("download")
            ) {
                return;
            }

            const destination = new URL(link.href, window.location.href);
            const current = new URL(window.location.href);

            if (
                destination.origin !== current.origin ||
                (destination.pathname === current.pathname &&
                    destination.search === current.search &&
                    destination.hash === current.hash)
            ) {
                return;
            }

            event.preventDefault();

            setPendingNavigation(
                destination.pathname + destination.search + destination.hash,
            );
        };

        document.addEventListener("click", handleNavigationClick, true);

        return () => {
            document.removeEventListener(
                "click",
                handleNavigationClick,
                true,
            );
        };
    }, [hasUnsavedChanges, isSaving]);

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
            onClick={navigationData.toggleAllSections}
            aria-expanded={navigationData.allOpen}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-accent-light bg-transparent px-3.5 text-[13px] font-semibold text-accent transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
            <ChevronDown
                size={16}
                aria-hidden="true"
                className={`transition-transform duration-300 ease-in-out ${navigationData.allOpen ? "rotate-180" : "rotate-0"
                    }`}
            />
            {navigationData.allOpen ? (
                <>
                    Fäll ihop alla
                    <span className="hidden sm:inline"> fält</span>
                </>
            ) : (
                <>
                    Visa alla
                    <span className="hidden sm:inline"> fält</span>
                </>
            )}
        </button>
    );

    return (
        <section id="toppen" className="pb-20 lg:pb-10">
            <UnsavedChangesModal
                isOpen={pendingNavigation !== null}
                onStay={() => setPendingNavigation(null)}
                onLeave={() => {
                    if (pendingNavigation) {
                        navigate(pendingNavigation);
                        setPendingNavigation(null);
                    }
                }}
            />

            {/* Överläggning som visas medan receptet sparas. */}
            {isSaving && (
                <div
                    role="status"
                    aria-live="polite"
                    aria-label="Sparar receptet"
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4"
                >
                    <div className="flex w-full max-w-xs flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-7 text-center shadow-xl">
                        <LoaderCircle
                            size={38}
                            strokeWidth={2}
                            className="animate-spin text-accent"
                            aria-hidden="true"
                        />

                        <div className="flex flex-col gap-1">
                            <h2 className="text-lg font-semibold text-foreground">
                                Sparar receptet
                            </h2>

                            <p className="text-sm text-muted">
                                Vänta lite medan dina ändringar sparas...
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <CalculatorSaveStatus
                saveSuccess={saveSuccess}
                saveError={saveError}
                onDismissSuccess={() => setSaveSuccess(null)}
                onDismissError={() => setSaveError(null)}
            />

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

            {/* Dator: text och knapp på samma höjd som tidigare. */}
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

            <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-6">
                <CalculatorSections
                    recipeName={recipeName}
                    recipeNotes={recipeNotes}
                    sizesRecipe={sizesRecipe}
                    onRecipeChange={handleSizesRecipeChange}
                    onNameChange={handleNameChange}
                    onNotesChange={handleNotesChange}
                    calculationData={calculationData}
                    validationData={validationData}
                    navigationData={navigationData}
                    materialPricesSavedAt={materialPricesSavedAt}
                    materialSnapshots={
                        recipeQuery.data?.recipe_material_snapshots ?? []
                    }
                    materials={materials as Material[]}
                    isEditMode={isEditMode}
                    hasAttemptedSubmit={hasAttemptedSubmit}
                    onValidationErrorClick={handleValidationErrorClick}
                />

                <div
                    id="forhandsvisning"
                    className="lg:sticky lg:top-6 lg:self-start"
                >
                    <PreviewPanel
                        preview={preview}
                        hasAttemptedSubmit={hasAttemptedSubmit}
                        validationErrors={validationResult.errors}
                        onSaveDraft={handleSaveDraft}
                        onSubmitForTesting={handleSubmitForTesting}
                        onErrorClick={handleValidationErrorClick}
                        isSaving={isSaving}
                        setSaveButtonsElement={setSaveButtonsElement}
                    />
                </div>
            </div>

            {/* Sticky-knapparna visas bara när de vanliga sparknapparna inte syns. */}
            {!areSaveButtonsVisible && (
                <CalculatorPreviewButton
                    onSaveDraft={handleSaveDraft}
                    onSubmitForTesting={handleSubmitForTesting}
                    isSaving={isSaving}
                />
            )}
        </section>
    );
}

export default CalculatorPage;
