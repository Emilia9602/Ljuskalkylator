
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown, X } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import SectionCard from "../components/calculator/SectionCard";
import PreviewPanel from "../components/calculator/PreviewPanel";
import RecipeInfoSection from "../components/calculator/RecipeInfoSection";
import SizesSection from "../components/calculator/SizesSection";
import PartsSection from "../components/calculator/PartsSection";
import IngredientsSection from "../components/calculator/IngredientsSection";
import WicksSection from "../components/calculator/WicksSection";
import PriceSection from "../components/calculator/PriceSection";
import type { CandlePart, SizesRecipe } from "../types/recipe.types";
import type { Material } from "../types/material.types";
import { buildPreviewData } from "../utils/buildPreviewData";
import { calculateFullRecipe } from "../utils/calculations/calculateFullRecipe";
import {
    calculateCosts,
    type MaterialCostSource,
    type RecipeCost,
} from "../utils/calculations/calculateCosts";
import type { MaterialDensities } from "../utils/calculations/calculatePartWaxWeights";
import type { SizeWeightContainer } from "../utils/calculations/calculateSizeWeights";
import useMaterials from "../hooks/materials/useMaterials";
import { useSaveRecipe } from "../hooks/recipes/useRecipeMutations";
import { getRecipeWithDetails } from "../services/recipe.service";
import { mapRecipeToSizesRecipe } from "../utils/recipes/mapRecipeToSizesRecipe";
import {
    validateRecipe,
    type RecipeValidationError,
} from "../utils/validation/validateRecipe";
import type { RecipeValidationMaterials } from "../utils/validation/recipe.schema";

const sections = [
    { id: "sec1", number: 1, title: "Receptinformation" },
    { id: "sec2", number: 2, title: "Ljus och behållare" },
    { id: "sec3", number: 3, title: "Lager och dekorationer" },
    { id: "sec4", number: 4, title: "Ingredienser" },
    { id: "sec5", number: 5, title: "Vekar" },
    { id: "sec6", number: 6, title: "Material, kostnader och pris" },
];

function createDefaultPart(): CandlePart {
    return {
        id: crypto.randomUUID(),
        name: "Huvudlager",
        type: "layer",
        amount: "100",
        unit: "pct",
        sourceTemplateId: null,
        sourceTemplateName: null,
        wax: [
            {
                id: crypto.randomUUID(),
                materialId: null,
                ratio: "100",
            },
        ],
        dyes: [],
        fragranceValue: "",
        fragranceMode: "auto",
    };
}

function CalculatorPage() {
    // Läs receptets ID från URL:en.
    const [searchParams] = useSearchParams();

    const recipeIdParam = searchParams.get("recipeId");
    const parsedRecipeId = recipeIdParam ? Number(recipeIdParam) : null;

    const isEditMode = recipeIdParam !== null;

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

    const {
        data: materials = [],
        isLoading: materialsLoading,
        isError: materialsError,
    } = useMaterials();

    const saveRecipeMutation = useSaveRecipe();

    const [recipeId, setRecipeId] = useState<number | null>(null);

    const [savedStatus, setSavedStatus] = useState<"draft" | "untested">(
        "draft",
    );

    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

    const [recipeName, setRecipeName] = useState("");
    const [recipeNotes, setRecipeNotes] = useState("");

    const [sizesRecipe, setSizesRecipe] = useState<SizesRecipe>({
        calculationMode: "perCandle",
        totalMass: "",
        hasFragrance: true,
        fragranceMaterialId: null,
        sizes: [
            {
                id: crypto.randomUUID(),
                name: "Storlek A",
                quantity: "",
                containerId: null,
                fillPercentage: "90",
                weightPerCandle: "",
                manualWeightTotalMode: null,
                fragrancePercentage: "8",
                parts: [createDefaultPart()],
                wicks: [
                    {
                        id: crypto.randomUUID(),
                        materialId: null,
                        quantity: "",
                    },
                ],
                pricing: {
                    method: "markup",
                    markup: "50",
                    margin: "30",
                    vat: "25",
                    customPrice: "",
                    customBasis: "inclVat",
                },
            },
        ],
    });

    const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

    // Håll reda på vilket recept som redan har lästs in.
    const loadedRecipeId = useRef<number | null>(null);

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
        setSaveError(null);
        setSaveSuccess(null);

        loadedRecipeId.current = recipe.id;
    }, [recipeQuery.data]);

    // Markera receptet som ändrat när information eller inställningar uppdateras.
    const handleSizesRecipeChange: Dispatch<SetStateAction<SizesRecipe>> = (
        nextRecipe,
    ) => {
        setSizesRecipe(nextRecipe);
        setHasUnsavedChanges(true);
        setSaveError(null);
        setSaveSuccess(null);
    };

    const handleNameChange = (value: string) => {
        setRecipeName(value);
        setHasUnsavedChanges(true);
        setSaveError(null);
        setSaveSuccess(null);
    };

    const handleNotesChange = (value: string) => {
        setRecipeNotes(value);
        setHasUnsavedChanges(true);
        setSaveError(null);
        setSaveSuccess(null);
    };

    // Hämta densiteter från materialregistret i Supabase.
    const materialDensities = useMemo<MaterialDensities>(() => {
        const fragrances = materials.filter(
            (material) => material.type === "fragrance",
        );

        const dyes = materials.filter(
            (material) => material.type === "dye",
        );

        const waxes = materials.filter(
            (material) => material.type === "wax",
        );

        return {
            fragrance:
                fragrances.find(
                    (material) =>
                        material.id === sizesRecipe.fragranceMaterialId,
                )?.density ?? null,

            dyes: Object.fromEntries(
                dyes.map((material) => [
                    material.id,
                    material.density,
                ]),
            ),

            waxes: Object.fromEntries(
                waxes.map((material) => [
                    material.id,
                    material.density,
                ]),
            ),
        };
    }, [materials, sizesRecipe.fragranceMaterialId]);

    // Hämta behållarnas volymer från materialregistret.
    const containers = useMemo<SizeWeightContainer[]>(
        () =>
            materials
                .filter((material) => material.type === "container")
                .map((material) => ({
                    id: material.id,
                    volume: material.container_volume,
                })),
        [materials],
    );

    // Samla materiallistorna som används av receptvalideringen.
    const validationMaterials = useMemo<RecipeValidationMaterials>(
        () => ({
            containers,
            dyes: materials.filter(
                (material) => material.type === "dye",
            ),
            fragrances: materials.filter(
                (material) => material.type === "fragrance",
            ),
            waxes: materials.filter(
                (material) => material.type === "wax",
            ),
            wicks: materials.filter(
                (material) => material.type === "wick",
            ),
        }),
        [materials, containers],
    );

    const calculatedRecipe = useMemo(
        () => calculateFullRecipe(sizesRecipe, materialDensities, containers),
        [sizesRecipe, materialDensities, containers],
    );

    // Använd sparade materialsnapshots vid redigering av befintliga recept.
    // Nya recept använder i stället materialregistret.
    const materialCostSources = useMemo<MaterialCostSource[]>(
        () =>
            isEditMode
                ? recipeQuery.data?.recipe_material_snapshots ?? []
                : materials.map((material) => ({
                    material_id: material.id,
                    name: material.name,
                    type: material.type,
                    price_per_unit: material.price_per_unit,
                    purchase_price: material.purchase_price,
                    purchase_quantity: material.purchase_quantity,
                    purchase_unit: material.purchase_unit,
                    density: material.density,
                })),
        [
            isEditMode,
            recipeQuery.data?.recipe_material_snapshots,
            materials,
        ],
    );

    // Gemensam kostnadsberäkning för ingredienser och pris.
    const recipeCosts = useMemo<RecipeCost | null>(() => {
        if (!calculatedRecipe) {
            return null;
        }

        return calculateCosts(
            sizesRecipe.sizes,
            calculatedRecipe.sizes,
            materialCostSources,
            sizesRecipe.fragranceMaterialId,
        );
    }, [
        sizesRecipe.sizes,
        sizesRecipe.fragranceMaterialId,
        calculatedRecipe,
        materialCostSources,
    ]);

    useEffect(() => {
        console.group("🕯️ LJUSRECEPT – BERÄKNINGSDEBUG");

        console.log("1. Receptets indata:", sizesRecipe);
        console.log("2. Materialens densiteter:", materialDensities);
        console.log("3. Beräkningsresultat:", calculatedRecipe);
        console.log("4. Kostnadsresultat:", recipeCosts);

        console.log("5. Beräkningsstatus:", {
            antalStorlekar: sizesRecipe.sizes.length,
            harDoft: sizesRecipe.hasFragrance,
            valdDoft: sizesRecipe.fragranceMaterialId,
            lyckadBeräkning: calculatedRecipe !== null,
            lyckadKostnadsberäkning: recipeCosts !== null,
        });

        console.log(
            "6. Fullständig indata och beräkning:",
            JSON.stringify(
                {
                    recipe: sizesRecipe,
                    densities: materialDensities,
                    containers,
                    materials: materialCostSources,
                    result: calculatedRecipe,
                    costs: recipeCosts,
                },
                null,
                2,
            ),
        );

        console.groupEnd();
    }, [
        sizesRecipe,
        materialDensities,
        containers,
        calculatedRecipe,
        materialCostSources,
        recipeCosts,
    ]);

    const [selectedSizeId, setSelectedSizeId] = useState(
        () => sizesRecipe.sizes[0]?.id ?? "",
    );

    const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({});

    // Se till att en befintlig storlek alltid är vald.
    useEffect(() => {
        const selectedSizeExists = sizesRecipe.sizes.some(
            (size) => size.id === selectedSizeId,
        );

        if (!selectedSizeExists) {
            setSelectedSizeId(sizesRecipe.sizes[0]?.id ?? "");
        }
    }, [sizesRecipe.sizes, selectedSizeId]);

    const [openSections, setOpenSections] = useState<Record<number, boolean>>({
        1: true,
        2: false,
        3: false,
        4: false,
        5: false,
        6: false,
    });

    const toggleSection = (number: number) => {
        setOpenSections((current) => ({
            ...current,
            [number]: !current[number],
        }));
    };

    const openIngredients = (sizeId: string, partId: string) => {
        setSelectedSizeId(sizeId);

        setOpenSections((current) => ({
            ...current,
            3: false,
            4: true,
        }));

        setOpenPanels((current) => ({
            ...current,
            [partId]: true,
        }));

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.getElementById(`ing-${partId}`)?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            });
        });
    };

    const openNextSection = (number: number) => {
        const nextNumber = number + 1;

        setOpenSections((current) => ({
            ...current,
            [number]: false,
            [nextNumber]: true,
        }));

        requestAnimationFrame(() => {
            document.getElementById(`sec${nextNumber}`)?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        });
    };

    // Validera receptet först när användaren har försökt skicka det till testning.
    const validationResult = useMemo(
        () => {
            if (!hasAttemptedSubmit || materialsLoading || materialsError) {
                return { isValid: true, errors: [] };
            }

            return validateRecipe(
                recipeName,
                sizesRecipe,
                validationMaterials,
            );
        },
        [
            hasAttemptedSubmit,
            materialsLoading,
            materialsError,
            recipeName,
            sizesRecipe,
            validationMaterials,
        ],
    );

    // Kontrollera om ingredienssektionen är komplett.
    const ingredientValidationResult = useMemo(
        () =>
            validateRecipe(
                recipeName,
                sizesRecipe,
                validationMaterials,
            ),
        [recipeName, sizesRecipe, validationMaterials],
    );

    const ingredientsComplete =
        calculatedRecipe !== null &&
        !ingredientValidationResult.errors.some(
            (error) => error.section === 4,
        );

    // Spara receptet som utkast utan fullständig validering.
    const handleSaveDraft = async () => {
        setSaveError(null);
        setSaveSuccess(null);

        try {
            const savedRecipeId = await saveRecipeMutation.mutateAsync({
                recipeId,
                name: recipeName.trim(),
                notes: recipeNotes,
                recipe: sizesRecipe,
                status: "draft",
            });

            setRecipeId(savedRecipeId);
            setSavedStatus("draft");
            setHasUnsavedChanges(false);
            setHasAttemptedSubmit(false);
            setSaveSuccess("Utkastet har sparats!");
        } catch (error) {
            console.error("Kunde inte spara utkastet:", error);
            setSaveError(
                "Utkastet kunde inte sparas. Kontrollera anslutningen och försök igen.",
            );
        }
    };

    // Validera och spara receptet som ej testat.
    const handleSubmitForTesting = async () => {
        setHasAttemptedSubmit(true);
        setSaveError(null);
        setSaveSuccess(null);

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
            // Öppna alla sektioner som innehåller fel.
            const sectionsWithErrors = [
                ...new Set(result.errors.map((error) => error.section)),
            ];

            setOpenSections((current) => ({
                ...current,
                ...Object.fromEntries(
                    sectionsWithErrors.map((section) => [section, true]),
                ),
            }));

            // Flytta vyn till den första sektionen med fel.
            const firstErrorSection = sectionsWithErrors[0];

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    document
                        .getElementById(`sec${firstErrorSection}`)
                        ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                        });
                });
            });

            return;
        }

        try {
            const savedRecipeId = await saveRecipeMutation.mutateAsync({
                recipeId,
                name: recipeName.trim(),
                notes: recipeNotes,
                recipe: sizesRecipe,
                status: "untested",
            });

            setRecipeId(savedRecipeId);
            setSavedStatus("untested");
            setHasUnsavedChanges(false);
            setSaveSuccess("Receptet har sparats som Ej testat!");
        } catch (error) {
            console.error("Kunde inte spara receptet:", error);
            setSaveError(
                "Receptet kunde inte sparas. Kontrollera anslutningen och försök igen.",
            );
        }
    };

    // Öppna rätt sektion när användaren klickar på ett valideringsfel.
    const handleValidationErrorClick = (
        error: RecipeValidationError,
    ) => {
        if (
            error.section === 4 &&
            error.sizeId &&
            error.partId
        ) {
            openIngredients(error.sizeId, error.partId);
            return;
        }

        if (error.sizeId) {
            setSelectedSizeId(error.sizeId);
        }

        setOpenSections((current) => ({
            ...current,
            [error.section]: true,
        }));

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document
                    .getElementById(`sec${error.section}`)
                    ?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    });
            });
        });
    };

    const totalCandles = sizesRecipe.sizes.reduce(
        (total, size) => total + (Number(size.quantity) || 0),
        0,
    );

    const preview = buildPreviewData(
        sizesRecipe,
        calculatedRecipe,
        containers,
        recipeCosts,
    );

    const sizesSummary = `${sizesRecipe.sizes.length
        } ${sizesRecipe.sizes.length === 1 ? "storlek" : "storlekar"
        } · ${totalCandles} ljus`;

    const sizesComplete = sizesRecipe.sizes.every((size) => {
        const quantity = Number(size.quantity);
        const fill = Number(size.fillPercentage);

        return (
            quantity > 0 &&
            Boolean(size.containerId) &&
            fill >= 1 &&
            fill <= 100
        );
    });

    // Sammanfattning och status för vekar.
    const wickStats = sizesRecipe.sizes.reduce(
        (total, size) => {
            const wicks = size.wicks ?? [];

            const validWicks = wicks.filter(
                (wick) =>
                    Boolean(wick.materialId) &&
                    wick.quantity.trim() !== "" &&
                    Number.isInteger(Number(wick.quantity)) &&
                    Number(wick.quantity) >= 1,
            );

            const emptyRows = wicks.filter(
                (wick) =>
                    !wick.materialId && !wick.quantity.trim(),
            );

            const incompleteRows =
                wicks.length - validWicks.length - emptyRows.length;

            const sizeComplete =
                validWicks.length > 0 &&
                emptyRows.length === 0 &&
                incompleteRows === 0;

            const sizeTotal = validWicks.reduce(
                (sum, wick) =>
                    sum +
                    Number(wick.quantity) *
                    (Number(size.quantity) || 0),
                0,
            );

            return {
                entered: total.entered + sizeTotal,
                allComplete: total.allComplete && sizeComplete,
                hasWicks: total.hasWicks || validWicks.length > 0,
            };
        },
        {
            entered: 0,
            allComplete: sizesRecipe.sizes.length > 0,
            hasWicks: false,
        },
    );

    const wicksSummary = wickStats.allComplete
        ? `${sizesRecipe.sizes.reduce(
            (total, size) =>
                total +
                (size.wicks ?? []).reduce(
                    (sum, wick) =>
                        sum +
                        (wick.materialId &&
                            wick.quantity.trim() !== "" &&
                            Number.isInteger(Number(wick.quantity)) &&
                            Number(wick.quantity) >= 1
                            ? Number(wick.quantity) *
                            (Number(size.quantity) || 0)
                            : 0),
                    0,
                ),
            0,
        )} vekar för ${totalCandles} ljus`
        : wickStats.hasWicks
            ? `${wickStats.entered} angivna vekar – receptet är inte komplett`
            : "Inga vekar angivna än";

    // Status för material, kostnader och pris.
    const pricingComplete = sizesRecipe.sizes.every((size) => {
        const pricing = size.pricing;

        if (!pricing) return false;

        const methodValue = Number(
            pricing.method === "markup"
                ? pricing.markup
                : pricing.margin,
        );

        const vat = Number(pricing.vat);
        const customPrice = pricing.customPrice.trim();

        const methodIsValid =
            pricing.method === "markup"
                ? methodValue >= 0
                : methodValue >= 0 && methodValue < 100;

        const vatIsValid = pricing.vat.trim() !== "" && vat >= 0;

        const customPriceIsValid =
            customPrice === "" ||
            (Number(customPrice) > 0 && Number.isFinite(Number(customPrice)));

        return methodIsValid && vatIsValid && customPriceIsValid;
    });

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
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <PageHeader
                        title="Receptkalkylator"
                        description="Fyll i sektionerna uppifrån och ned. Förhandsvisningen räknas om direkt."
                    />

                    <p className="mt-2 text-xs text-muted">
                        Fält med{" "}
                        <span className="font-semibold text-danger">*</span>{" "}
                        krävs för att spara receptet som Ej testat.
                    </p>
                </div>

                <div className="flex items-center justify-between gap-4 lg:justify-end">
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
                        {saveRecipeMutation.isPending ? (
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

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-6">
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
                                    isEditMode={isEditMode}
                                />
                            )}
                        </SectionCard>
                    ))}
                </div>

                <div className="lg:sticky lg:top-6 lg:self-start">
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

            <a
                href="#forhandsvisning"
                className="fixed bottom-4 left-4 right-4 z-50 flex min-h-[52px] items-center justify-between rounded-[14px] bg-accent px-5 text-[15px] font-semibold text-surface shadow-[0_6px_18px_rgba(52,45,38,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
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
