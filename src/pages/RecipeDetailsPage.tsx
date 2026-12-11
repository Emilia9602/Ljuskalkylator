
import { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"
import RecipeDetailsHeader from "../components/recipes/details/RecipeDetailsHeader"
import RecipeDetailsNavigation from "../components/recipes/details/RecipeDetailsNavigation"
import RecipeInformationSection from "../components/recipes/details/RecipeInformationSection"
import RecipeSizesSection from "../components/recipes/details/RecipeSizesSection"
import RecipePartsSection from "../components/recipes/details/RecipePartsSection"
import RecipeCostsSection from "../components/recipes/details/RecipeCostsSection"
import RecipePricingSection from "../components/recipes/details/RecipePricingSection"
import RecipeDetailsModals from "../components/recipes/details/RecipeDetailsModals"
import RecipeDetailsBanner from "../components/recipes/details/RecipeDetailsBanner"
import StatBox from "../components/recipes/details/StatBox"
import { mockRecipeSizes, COST_CATEGORIES } from "../data/mockRecipeDetails"
import type {
    ModalType,
    RecipeDetailsData,
    RecipePartsIngredient,
    RecipePartsSize,
    RecipeSizeSummary,
    RecipeStatus,
} from "../types/recipe-details.types"
import type {
    PriceChange,
    SuggestedPriceChange,
} from "../components/recipes/details/RecipeDetailsModals"
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../types/recipe.types"
import {
    formatMoney,
    formatNumber,
} from "../utils/formatters/recipeDetailsFormatters"
import { getRecipeWithDetails } from "../services/recipe.service"
import { calculateFullRecipe } from "../utils/calculations/calculateFullRecipe"
import type { MaterialDensities } from "../utils/calculations/calculatePartWaxWeights"
import {
    useArchiveRecipe,
    useCopyRecipe,
    useDeleteRecipe,
    useRestoreRecipe,
    useUpdateRecipe,
} from "../hooks/recipes/useRecipeMutations"

const SECTION_IDS = [
    "recipe-info",
    "recipe-sizes",
    "recipe-parts",
    "recipe-costs",
    "recipe-pricing",
]

const statusMap: Record<string, RecipeStatus> = {
    draft: "utkast",
    untested: "ejTestat",
    approved: "godkant",
}

function toNumberString(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value)
        ? String(value)
        : ""
}

function getDensity(
    materialId: string | null,
    currentDensity: number | null,
    snapshots: {
        material_id: string
        density: number | null
    }[],
): number | null {
    if (!materialId) return null

    const snapshot = snapshots.find(
        (item) => item.material_id === materialId,
    )

    return snapshot
        ? snapshot.density
        : currentDensity
}

function mapRecipeToCalculationInput(
    data: NonNullable<Awaited<ReturnType<typeof getRecipeWithDetails>>>
): SizesRecipe {
    const sizes: CandleSize[] = data.recipe_sizes.map((size) => {
        const parts: CandlePart[] = size.recipe_parts.map((part) => ({
            id: part.id,
            name: part.name,
            type: part.type === "decoration" ? "decoration" : "layer",
            amount: toNumberString(part.amount),
            unit: part.amount_unit === "pct" || part.amount_unit === "g"
                ? part.amount_unit
                : "g",
            sourceTemplateId: part.template_id,
            sourceTemplateName: part.template_name,
            fragranceValue: toNumberString(part.fragrance_value),
            fragranceMode:
                part.fragrance_mode === "pct" ||
                    part.fragrance_mode === "g" ||
                    part.fragrance_mode === "ml" ||
                    part.fragrance_mode === "auto"
                    ? part.fragrance_mode
                    : "auto",
            wax: part.recipe_part_waxes.map((wax) => ({
                id: wax.id,
                materialId: wax.wax_material_id,
                ratio: toNumberString(wax.percentage),
            })),
            dyes: part.recipe_part_dyes.map((dye) => ({
                id: dye.id,
                materialId: dye.dye_material_id,
                amount: toNumberString(dye.amount),
                unit:
                    dye.amount_unit === "pct" ||
                        dye.amount_unit === "g" ||
                        dye.amount_unit === "ml"
                        ? dye.amount_unit
                        : "g",
            })),
        }))

        return {
            id: size.id,
            name: size.name,
            quantity: toNumberString(size.quantity),
            containerId: size.container_id,
            fillPercentage: toNumberString(size.fill_percentage),
            weightPerCandle: toNumberString(size.weight_per_candle),
            manualWeightTotalMode:
                size.manual_weight_total_mode === null
                    ? null
                    : String(size.manual_weight_total_mode),
            fragrancePercentage: toNumberString(size.fragrance_percentage),
            parts,
            wicks: [],
            pricing: {
                method: "markup",
                markup: "50",
                margin: "30",
                vat: "25",
                customPrice: "",
                customBasis: "inclVat",
            },
        }
    })

    return {
        calculationMode:
            data.calculation_mode === "totalMass"
                ? "totalMass"
                : "perCandle",
        totalMass: toNumberString(data.total_mass),
        sizes,
        hasFragrance: data.has_fragrance,
        fragranceMaterialId: data.fragrance_material_id,
    }
}

function RecipeDetailsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const copyRecipe = useCopyRecipe()
    const updateRecipe = useUpdateRecipe()
    const archiveRecipe = useArchiveRecipe()
    const restoreRecipe = useRestoreRecipe()
    const deleteRecipe = useDeleteRecipe()

    const recipeId = Number(id)
    const hasValidRecipeId =
        id !== undefined &&
        Number.isInteger(recipeId) &&
        recipeId > 0

    // Hämta receptet från Supabase.
    const recipeQuery = useQuery({
        queryKey: ["recipe", recipeId],
        queryFn: () => getRecipeWithDetails(recipeId),
        enabled: hasValidRecipeId,
    })

    // Omvandla receptets grunduppgifter till detaljsidans format.
    const recipe = useMemo<RecipeDetailsData | null>(() => {
        const data = recipeQuery.data

        if (!data) return null

        const fragranceSnapshot = data.recipe_material_snapshots.find(
            (snapshot) =>
                snapshot.material_id === data.fragrance_material_id,
        )

        const latestSnapshot = [...data.recipe_material_snapshots]
            .sort((a, b) =>
                b.created_at.localeCompare(a.created_at),
            )[0]

        const candleCount = data.recipe_sizes.reduce(
            (total, size) => total + (size.quantity ?? 0),
            0,
        )

        return {
            id: String(data.id),
            name: data.name,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
            candleCount,
            fragranceName: data.has_fragrance
                ? fragranceSnapshot?.name ?? ""
                : "",
            fragranceAmount: 0,
            notes: data.notes ?? "",
            materialPricesSavedAt:
                latestSnapshot?.created_at ?? data.updated_at,
        }
    }, [recipeQuery.data])

    // Förbered receptet för de befintliga beräkningsfunktionerna.
    const calculationInput = useMemo(() => {
        const data = recipeQuery.data

        if (!data) return null

        return mapRecipeToCalculationInput(data)
    }, [recipeQuery.data])

    // Samla densiteter för vax, färgämnen och doftolja.
    const materialDensities = useMemo<MaterialDensities>(() => {
        const data = recipeQuery.data

        if (!data) {
            return {
                fragrance: null,
                dyes: {},
                waxes: {},
            }
        }

        const snapshots = data.recipe_material_snapshots

        const waxes: Record<string, number | null> = {}
        const dyes: Record<string, number | null> = {}

        for (const size of data.recipe_sizes) {
            for (const part of size.recipe_parts) {
                for (const wax of part.recipe_part_waxes) {
                    waxes[wax.wax_material_id] = getDensity(
                        wax.wax_material_id,
                        wax.material?.density ?? null,
                        snapshots,
                    )
                }

                for (const dye of part.recipe_part_dyes) {
                    dyes[dye.dye_material_id] = getDensity(
                        dye.dye_material_id,
                        dye.material?.density ?? null,
                        snapshots,
                    )
                }
            }
        }

        const fragranceSnapshot = snapshots.find(
            (snapshot) =>
                snapshot.material_id === data.fragrance_material_id,
        )

        return {
            fragrance: fragranceSnapshot?.density ?? null,
            dyes,
            waxes,
        }
    }, [recipeQuery.data])

    // Hämta riktiga behållarvolymer till viktberäkningen.
    const containers = useMemo(() => {
        const data = recipeQuery.data

        if (!data) return []

        return data.recipe_sizes
            .filter((size) => size.container_id !== null)
            .map((size) => ({
                id: size.container_id as string,
                volume: size.container?.container_volume ?? null,
            }))
            .filter(
                (container, index, all) =>
                    all.findIndex((item) => item.id === container.id) === index,
            )
    }, [recipeQuery.data])

    // Beräkna hela receptet med befintliga beräkningsfunktioner.
    const calculatedRecipe = useMemo(() => {
        if (!calculationInput) return null

        return calculateFullRecipe(
            calculationInput,
            materialDensities,
            containers,
        )
    }, [calculationInput, materialDensities, containers])

    // Omvandla riktiga storlekar från Supabase till detaljsidans format.
    const recipeSizes = useMemo<RecipeSizeSummary[]>(() => {
        const databaseSizes = recipeQuery.data?.recipe_sizes ?? []

        return databaseSizes.map((size) => {
            const wicks = size.recipe_size_materials
                .filter(
                    (item) => item.material?.type === "wick",
                )
                .filter(
                    (item) =>
                        typeof item.quantity === "number" &&
                        Number.isFinite(item.quantity) &&
                        item.quantity > 0,
                )
                .map(
                    (item) =>
                        `${formatNumber(item.quantity, 0)} × ${item.material?.name ?? "Okänd veke"}`,
                )

            const containerVolume = size.container?.container_volume

            return {
                id: size.id,
                name: size.name,
                quantity: size.quantity ?? 0,
                container: size.container?.name ?? "Ej angiven",
                volume:
                    typeof containerVolume === "number"
                        ? `${formatNumber(containerVolume, 0)} ml`
                        : "Volym saknas",
                fillPercentage: size.fill_percentage,
                fragrancePercentage: size.fragrance_percentage,
                weightPerCandle: size.weight_per_candle,
                wicks: wicks.length > 0
                    ? wicks.join(", ")
                    : "Ej angiven",
            }
        })
    }, [recipeQuery.data])

    // Omvandla riktiga delar och ingredienser till detaljvyns format.
    const recipePartSizes = useMemo<RecipePartsSize[]>(() => {
        const data = recipeQuery.data

        if (!data) return []

        return data.recipe_sizes.map((size) => {
            const calculatedSize = calculatedRecipe?.sizes.find(
                (item) => item.sizeId === size.id,
            )

            const parts = size.recipe_parts.map((part) => {
                const calculatedPart = calculatedSize?.parts.find(
                    (item) => item.partId === part.id,
                )

                const ingredients: RecipePartsIngredient[] = []

                // Vaxingredienser.
                for (const wax of part.recipe_part_waxes) {
                    const calculatedWax = calculatedPart?.waxAmounts.find(
                        (item) => item.materialId === wax.wax_material_id,
                    )

                    const amount = calculatedWax?.amount ?? null
                    const density = materialDensities.waxes?.[
                        wax.wax_material_id
                    ] ?? null

                    ingredients.push({
                        id: wax.id,
                        name: wax.material?.name ?? "Okänt vax",
                        comment: "",
                        amountPerCandle: amount,
                        totalAmount:
                            amount !== null
                                ? amount * (size.quantity ?? 0)
                                : null,
                        totalMl:
                            amount !== null &&
                                density !== null &&
                                density > 0
                                ? (amount / density) *
                                (size.quantity ?? 0)
                                : null,
                        cost: null,
                    })
                }

                // Färgämnen.
                for (const dye of part.recipe_part_dyes) {
                    const calculatedDye = calculatedPart?.dyeAmounts.find(
                        (item) => item.materialId === dye.dye_material_id,
                    )

                    const amount = calculatedDye?.weight ?? null
                    const density = materialDensities.dyes[
                        dye.dye_material_id
                    ] ?? null

                    ingredients.push({
                        id: dye.id,
                        name: dye.material?.name ?? "Okänt färgämne",
                        comment: "",
                        amountPerCandle: amount,
                        totalAmount:
                            amount !== null
                                ? amount * (size.quantity ?? 0)
                                : null,
                        totalMl:
                            amount !== null &&
                                density !== null &&
                                density > 0
                                ? (amount / density) *
                                (size.quantity ?? 0)
                                : null,
                        cost: null,
                    })
                }

                // Doftolja.
                if (
                    data.has_fragrance &&
                    data.fragrance_material_id &&
                    calculatedPart
                ) {
                    const fragranceWeight =
                        calculatedPart.fragranceWeight

                    if (
                        typeof fragranceWeight === "number" &&
                        fragranceWeight > 0
                    ) {
                        const fragranceDensity =
                            materialDensities.fragrance

                        ingredients.push({
                            id: `fragrance-${part.id}`,
                            name:
                                data.recipe_material_snapshots.find(
                                    (snapshot) =>
                                        snapshot.material_id ===
                                        data.fragrance_material_id,
                                )?.name ?? "Doftolja",
                            comment: "",
                            amountPerCandle: fragranceWeight,
                            totalAmount:
                                fragranceWeight * (size.quantity ?? 0),
                            totalMl:
                                calculatedPart.fragranceVolume !== null
                                    ? calculatedPart.fragranceVolume *
                                    (size.quantity ?? 0)
                                    : fragranceDensity !== null &&
                                        fragranceDensity > 0
                                        ? (fragranceWeight / fragranceDensity) *
                                        (size.quantity ?? 0)
                                        : null,
                            cost: null,
                        })
                    }
                }

                return {
                    id: part.id,
                    name: part.name,
                    type:
                        part.type === "decoration"
                            ? "Dekoration" as const
                            : "Lager" as const,
                    weightPerCandle:
                        calculatedPart?.finishedWeight ?? null,
                    percentageOfCandle:
                        calculatedPart?.finishedWeight != null &&
                            calculatedSize?.finishedWeightPerCandle != null &&
                            calculatedSize.finishedWeightPerCandle > 0
                            ? (calculatedPart.finishedWeight /
                                calculatedSize.finishedWeightPerCandle) *
                            100
                            : null,
                    sourceTemplateName: part.template_name,
                    costPerCandle: null,
                    totalCost: null,
                    ingredients,
                }
            })

            return {
                id: size.id,
                name: size.name,
                quantity: size.quantity ?? 0,
                container: size.container?.name ?? "Ej angiven",
                volume:
                    typeof size.container?.container_volume === "number"
                        ? `${formatNumber(size.container.container_volume, 0)} ml`
                        : "Volym saknas",
                fillPercentage: size.fill_percentage,
                fragrancePercentage: size.fragrance_percentage,
                weightPerCandle:
                    calculatedSize?.finishedWeightPerCandle ?? null,
                wicks: recipeSizes.find(
                    (item) => item.id === size.id,
                )?.wicks ?? "Ej angiven",
                parts,
            }
        })
    }, [
        recipeQuery.data,
        calculatedRecipe,
        materialDensities,
        recipeSizes,
    ])

    // Mockdata används fortfarande för kostnader och prissättning.
    const sizes = mockRecipeSizes

    // Sidans tillstånd.
    const [status, setStatus] = useState<RecipeStatus>("utkast")
    const [isArchived, setIsArchived] = useState(false)
    const [isCopy, setIsCopy] = useState(false)

    // Sektioner.
    const [openSections, setOpenSections] = useState<string[]>([])

    // Modaler.
    const [modalType, setModalType] = useState<ModalType>(null)
    const [copyName, setCopyName] = useState("")

    // Uppdatera sidans tillstånd när receptet har hämtats.
    useEffect(() => {
        if (!recipeQuery.data || !recipe) return

        setStatus(statusMap[recipeQuery.data.status] ?? "utkast")
        setIsArchived(recipeQuery.data.is_archived)
        setCopyName(`Kopia av ${recipe.name}`)
    }, [recipeQuery.data, recipe])

    // Anpassa öppna sektioner efter skärmstorlek.
    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 768px)")

        const updateSections = () => {
            setOpenSections(
                mediaQuery.matches
                    ? SECTION_IDS
                    : ["recipe-info"],
            )
        }

        updateSections()
        mediaQuery.addEventListener("change", updateSections)

        return () => {
            mediaQuery.removeEventListener("change", updateSections)
        }
    }, [])

    // Beräkningar för nyckeltalen.
    const hasSizes = recipeSizes.length > 0

    const hasValidWeight =
        hasSizes &&
        recipeSizes.every(
            (size) =>
                typeof size.weightPerCandle === "number" &&
                Number.isFinite(size.weightPerCandle) &&
                Number.isFinite(size.quantity),
        )

    const hasMockSizes = sizes.length > 0

    const hasCompleteCosts = sizes.every((size) =>
        Object.values(size.costs).every(
            (cost) => Number.isFinite(cost),
        ),
    )

    const totalWeight = hasValidWeight
        ? recipeSizes.reduce(
            (total, size) =>
                total +
                (size.weightPerCandle ?? 0) * size.quantity,
            0,
        )
        : null

    const totalMaterialCost = sizes.reduce(
        (total, size) =>
            total +
            Object.values(size.costs).reduce(
                (sizeTotal, cost) =>
                    sizeTotal + (Number.isFinite(cost) ? cost : 0),
                0,
            ),
        0,
    )

    const allOpen = SECTION_IDS.every((section) =>
        openSections.includes(section),
    )

    // Sektionernas öppna/stängda läge.
    function toggleSection(sectionId: string) {
        setOpenSections((current) =>
            current.includes(sectionId)
                ? current.filter((id) => id !== sectionId)
                : [...current, sectionId],
        )
    }

    function toggleAllSections() {
        setOpenSections(allOpen ? [] : SECTION_IDS)
    }

    // Modalhantering.
    function closeModal() {
        setModalType(null)
    }

    function handleApprove() {
        if (!recipeQuery.data || updateRecipe.isPending) return

        updateRecipe.mutate(
            {
                id: recipeQuery.data.id,
                values: { status: "approved" },
            },
            {
                onSuccess: () => {
                    setStatus("godkant")
                    closeModal()
                },
                onError: (error) => {
                    console.error("Kunde inte godkänna receptet:", error)
                },
            },
        )
    }

    function handleArchive() {
        if (!recipeQuery.data || archiveRecipe.isPending) return

        archiveRecipe.mutate(recipeQuery.data.id, {
            onSuccess: () => {
                setIsArchived(true)
                closeModal()
            },
            onError: (error) => {
                console.error("Kunde inte arkivera receptet:", error)
            },
        })
    }

    function handleRestore() {
        if (!recipeQuery.data || restoreRecipe.isPending) return

        restoreRecipe.mutate(recipeQuery.data.id, {
            onSuccess: () => {
                setIsArchived(false)
                closeModal()
            },
            onError: (error) => {
                console.error("Kunde inte återställa receptet:", error)
            },
        })
    }

    function handleDelete() {
        if (!recipeQuery.data || deleteRecipe.isPending) return

        deleteRecipe.mutate(recipeQuery.data.id, {
            onSuccess: () => {
                closeModal()
                navigate("/recipes")
            },
            onError: (error) => {
                console.error("Kunde inte radera receptet:", error)
            },
        })
    }

    async function handleCopy() {
        if (
            !recipeQuery.data ||
            !copyName.trim() ||
            copyRecipe.isPending
        ) {
            return
        }

        try {
            const newRecipeId = await copyRecipe.mutateAsync({
                id: recipeQuery.data.id,
                name: copyName.trim(),
            })

            closeModal()
            navigate(`/recipes/${newRecipeId}`)
        } catch (error) {
            console.error("Kunde inte kopiera receptet:", error)
        }
    }

    function handleUpdatePrices() {
        closeModal()
    }

    // Prisförändringar för prototypens uppdateringsmodal.
    const priceChanges: PriceChange[] = COST_CATEGORIES.map((category) => {
        const oldPrice = sizes.reduce(
            (total, size) => total + size.costs[category.key],
            0,
        )

        return {
            key: category.key,
            label: category.label,
            oldPrice,
            newPrice: oldPrice * 1.05,
        }
    })

    const suggestedPriceChanges: SuggestedPriceChange[] = sizes.map(
        (size) => ({
            sizeName: size.name,
            oldPrice: size.pricing.suggestedPriceIncVat,
            newPrice: size.pricing.suggestedPriceIncVat * 1.05,
        }),
    )

    // Visa laddnings- och felmeddelanden.
    if (!hasValidRecipeId) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">
                    Ogiltigt recept-ID.
                </p>
            </main>
        )
    }

    if (recipeQuery.isLoading) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">
                    Hämtar recept...
                </p>
            </main>
        )
    }

    if (recipeQuery.isError || !recipe) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">
                    Det gick inte att hämta receptet. Kontrollera att
                    receptet finns och försök igen.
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
        )
    }

    const editTo = `/calculator?recipeId=${recipe.id ?? ""}`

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
                    onPrimaryAction={() => navigate(`/recipes/${recipe.id}`)}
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
                        setCopyName(`Kopia av ${recipe.name}`)
                        setModalType("copy")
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
                        value={hasSizes ? formatNumber(recipeSizes.length, 0) : "–"}
                        tone={hasSizes ? "default" : "muted"}
                    />

                    <StatBox
                        label="Total vikt"
                        value={
                            totalWeight === null
                                ? "–"
                                : `${formatNumber(totalWeight, 0)} g`
                        }
                        tone={totalWeight === null ? "muted" : "default"}
                    />

                    <StatBox
                        label="Materialkostnad"
                        value={
                            !hasMockSizes
                                ? "–"
                                : `${hasCompleteCosts ? "" : "Minst "}${formatMoney(totalMaterialCost)}`
                        }
                        tone={
                            !hasMockSizes
                                ? "muted"
                                : hasCompleteCosts
                                    ? "default"
                                    : "danger"
                        }
                    />
                </div>

                {/* Navigering mellan sektionerna */}
                <div className="border-t border-border pt-5">
                    <RecipeDetailsNavigation
                        allOpen={allOpen}
                        onToggleAll={toggleAllSections}
                    />
                </div>
            </section>

            {/* Receptets olika avsnitt */}
            <div className="flex flex-col gap-5">
                <RecipeInformationSection
                    recipe={recipe}
                    sizes={sizes}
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
                    sizes={sizes}
                    materialPricesSavedAt={recipe.materialPricesSavedAt}
                    isArchived={isArchived}
                    isCopy={isCopy}
                    isOpen={openSections.includes("recipe-costs")}
                    onToggle={() => toggleSection("recipe-costs")}
                    onUpdatePrices={() => setModalType("prices")}
                />

                <RecipePricingSection
                    sizes={sizes}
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
                priceChanges={priceChanges}
                suggestedPriceChanges={suggestedPriceChanges}
                onClose={closeModal}
                onApprove={handleApprove}
                onArchive={handleArchive}
                onRestore={handleRestore}
                onDelete={handleDelete}
                onCopy={handleCopy}
                onUpdatePrices={handleUpdatePrices}
            />
        </main>
    )
}

export default RecipeDetailsPage
