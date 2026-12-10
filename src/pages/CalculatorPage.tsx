import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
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
import { buildPreviewData } from "../utils/buildPreviewPlaceholder";
import { mockMaterials } from "../data/mockMaterials";
import { calculateFullRecipe } from "../utils/calculations/calculateFullRecipe";
import type { MaterialDensities } from "../utils/calculations/calculatePartWaxWeights";
import {
    validateRecipe,
    type RecipeValidationError,
} from "../utils/validation/validateRecipe";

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

    // Hämta densiteter från den gemensamma materiallistan.
    const materialDensities = useMemo<MaterialDensities>(() => {
        const fragrances = mockMaterials.filter(
            (material) => material.type === "fragrance",
        );

        const dyes = mockMaterials.filter(
            (material) => material.type === "dye",
        );

        const waxes = mockMaterials.filter(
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
    }, [sizesRecipe.fragranceMaterialId]);

    const calculatedRecipe = useMemo(
        () => calculateFullRecipe(sizesRecipe, materialDensities),
        [sizesRecipe, materialDensities],
    );

    useEffect(() => {
        console.group("🕯️ LJUSRECEPT – BERÄKNINGSDEBUG");

        console.log("1. Receptets indata:", sizesRecipe);
        console.log("2. Materialens densiteter:", materialDensities);
        console.log("3. Beräkningsresultat:", calculatedRecipe);

        console.log("4. Beräkningsstatus:", {
            antalStorlekar: sizesRecipe.sizes.length,
            harDoft: sizesRecipe.hasFragrance,
            valdDoft: sizesRecipe.fragranceMaterialId,
            lyckadBeräkning: calculatedRecipe !== null,
        });

        console.log(
            "5. Fullständig indata och beräkning:",
            JSON.stringify(
                {
                    recipe: sizesRecipe,
                    densities: materialDensities,
                    result: calculatedRecipe,
                },
                null,
                2,
            ),
        );

        console.groupEnd();
    }, [sizesRecipe, materialDensities, calculatedRecipe]);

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

    // Validera receptet först när användaren har försökt spara det.
    const validationResult = useMemo(
        () =>
            hasAttemptedSubmit
                ? validateRecipe(recipeName, sizesRecipe)
                : { isValid: true, errors: [] },
        [hasAttemptedSubmit, recipeName, sizesRecipe],
    );

    const handleSubmitForTesting = () => {
        setHasAttemptedSubmit(true);

        const result = validateRecipe(recipeName, sizesRecipe);

        if (result.isValid) {
            return;
        }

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
    };

    // Öppna rätt sektion när användaren klickar på ett valideringsfel.
    const handleValidationErrorClick = (
        error: RecipeValidationError,
    ) => {
        // Fel i en ingrediensdel ska öppna just den delen.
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

    const preview = buildPreviewData(sizesRecipe, calculatedRecipe);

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

    return (
        <section id="toppen" className="pb-[120px] lg:pb-10">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <PageHeader
                        title="Receptkalkylator"
                        description="Fyll i sektionerna uppifrån och ned. Förhandsvisningen räknas om direkt."
                    />

                    <p className="mt-2 text-xs text-muted">
                        Fält med{" "}
                        <span className="font-semibold text-danger">*</span>{" "}
                        krävs för att spara receptet som Ej testat. Utkast sparas ändå.
                    </p>
                </div>

                <div className="flex items-center justify-between gap-4 lg:justify-end">
                    <span className="rounded-full bg-status-pending-bg px-3 py-1 text-xs font-semibold text-status-pending-text">
                        Utkast
                    </span>

                    <div
                        role="status"
                        aria-live="polite"
                        className="flex items-center gap-2 text-sm font-semibold text-success"
                    >
                        <span className="h-2 w-2 rounded-full bg-success" />
                        Utkast sparat [tid]
                    </div>
                </div>
            </div>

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
                                            : section.number === 5
                                                ? wicksSummary
                                                : section.number === 6
                                                    ? "Material –"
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
                                                    (part) =>
                                                        Number(part.amount) > 0,
                                                ),
                                            ) &&
                                                sizesRecipe.sizes.some(
                                                    (size) => size.parts.length > 0,
                                                )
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
                                    onNameChange={setRecipeName}
                                    onNotesChange={setRecipeNotes}
                                />
                            ) : section.number === 2 ? (
                                <SizesSection
                                    recipe={sizesRecipe}
                                    densities={materialDensities}
                                    onRecipeChange={setSizesRecipe}
                                />
                            ) : section.number === 3 ? (
                                <PartsSection
                                    recipe={sizesRecipe}
                                    calculatedRecipe={calculatedRecipe}
                                    onRecipeChange={setSizesRecipe}
                                    selectedSizeId={selectedSizeId}
                                    setSelectedSizeId={setSelectedSizeId}
                                    openIngredients={openIngredients}
                                />
                            ) : section.number === 4 ? (
                                <IngredientsSection
                                    recipe={sizesRecipe}
                                    calculatedRecipe={calculatedRecipe}
                                    onRecipeChange={setSizesRecipe}
                                    selectedSizeId={selectedSizeId}
                                    setSelectedSizeId={setSelectedSizeId}
                                    openPanels={openPanels}
                                    setOpenPanels={setOpenPanels}
                                />
                            ) : section.number === 5 ? (
                                <WicksSection
                                    recipe={sizesRecipe}
                                    onRecipeChange={setSizesRecipe}
                                />
                            ) : (
                                <PriceSection
                                    recipe={sizesRecipe}
                                    onRecipeChange={setSizesRecipe}
                                    calculatedRecipe={calculatedRecipe}
                                    isEditMode={false}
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