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
import type {
    ModalType,
    RecipeDetailsData,
    RecipePartsIngredient,
    RecipePartsSize,
    RecipeSize,
    RecipeSizeSummary,
    RecipeStatus,
} from "../types/recipe-details.types"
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
import {
    calculateCosts,
} from "../utils/calculations/calculateCosts"
import type {
    MaterialCostSource,
} from "../utils/calculations/calculateCosts"
import type {
    MaterialDensities,
} from "../utils/calculations/calculatePartWaxWeights"
import useMaterials from "../hooks/materials/useMaterials"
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

function toNumberString(
    value: number | string | null | undefined,
): string {
    if (value === null || value === undefined || value === "") {
        return ""
    }

    const number = Number(value)

    return Number.isFinite(number) ? String(number) : ""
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
    data: NonNullable<Awaited<ReturnType<typeof getRecipeWithDetails>>>,
): SizesRecipe {
    const sizes: CandleSize[] = data.recipe_sizes.map((size) => {
        const parts: CandlePart[] = size.recipe_parts.map((part) => ({
            id: part.id,
            name: part.name,
            type: part.type === "decoration" ? "decoration" : "layer",
            amount: toNumberString(part.amount),
            unit:
                part.amount_unit === "pct" || part.amount_unit === "g"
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

        const wicks = size.recipe_size_materials
            .filter((item) => item.material?.type === "wick")
            .map((item) => ({
                id: item.id,
                materialId: item.material_id,
                quantity: toNumberString(item.quantity),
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
            wicks,
            pricing: {
                method:
                    size.pricing_method === "margin"
                        ? "margin"
                        : "markup",
                markup: toNumberString(size.markup),
                margin: toNumberString(size.margin),
                vat: toNumberString(size.vat),
                customPrice: toNumberString(size.custom_price),
                customBasis:
                    size.custom_basis === "exclVat"
                        ? "exclVat"
                        : "inclVat",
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

    // Hämta materialregistret för aktuella priser och densiteter.
    const {
        data: currentMaterials = [],
        isLoading: isLoadingMaterials,
    } = useMaterials()

    // Utkast använder aktuella materialpriser. Ej testat och Godkänt
    // använder priserna som sparades med receptet.
    const isDraft = recipeQuery.data?.status === "draft"

    const currentMaterialsById = useMemo(
        () =>
            new Map(
                currentMaterials.map((material) => [
                    String(material.id),
                    material,
                ]),
            ),
        [currentMaterials],
    )

    // Omvandla receptets grunduppgifter till detaljsidans format.
    const recipe = useMemo<RecipeDetailsData | null>(() => {
        const data = recipeQuery.data

        if (!data) return null

        const fragranceSnapshot = data.recipe_material_snapshots.find(
            (snapshot) =>
                snapshot.material_id === data.fragrance_material_id,
        )

        const currentFragrance = data.fragrance_material_id
            ? currentMaterialsById.get(data.fragrance_material_id)
            : undefined

        const latestSnapshot = [...data.recipe_material_snapshots].sort(
            (a, b) => b.created_at.localeCompare(a.created_at),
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
                ? fragranceSnapshot?.name ?? currentFragrance?.name ?? ""
                : "",
            fragranceAmount: 0,
            notes: data.notes ?? "",
            materialPricesSavedAt:
                latestSnapshot?.created_at ?? data.updated_at,
        }
    }, [recipeQuery.data, currentMaterialsById])

    // Förbered receptet för beräkningsfunktionerna.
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

        // Utkast använder aktuella densiteter från materialregistret.
        const snapshots = isDraft ? [] : data.recipe_material_snapshots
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

        const currentFragrance = data.fragrance_material_id
            ? currentMaterialsById.get(data.fragrance_material_id)
            : undefined

        return {
            fragrance: fragranceSnapshot
                ? fragranceSnapshot.density
                : currentFragrance?.density ?? null,
            dyes,
            waxes,
        }
    }, [recipeQuery.data, isDraft, currentMaterialsById])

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

    // Beräkna hela receptets ingrediensmängder.
    const calculatedRecipe = useMemo(() => {
        if (!calculationInput) return null

        return calculateFullRecipe(
            calculationInput,
            materialDensities,
            containers,
        )
    }, [calculationInput, materialDensities, containers])

    // Samla materialpriserna. Aktuella priser från materialregistret
    // används som grund. För Ej testat och Godkänt ersätts de av
    // priserna som sparades med receptet.
    const materialSources = useMemo<MaterialCostSource[]>(() => {
        const data = recipeQuery.data

        if (!data) return []

        const sources = new Map<string, MaterialCostSource>()

        for (const material of currentMaterials) {
            sources.set(String(material.id), {
                material_id: String(material.id),
                name: material.name,
                type: material.type,
                price_per_unit: null,
                purchase_price: material.purchase_price,
                purchase_quantity: material.purchase_quantity,
                purchase_unit: material.purchase_unit,
                density: material.density,
            })
        }

        if (!isDraft) {
            for (const snapshot of data.recipe_material_snapshots) {
                sources.set(snapshot.material_id, {
                    material_id: snapshot.material_id,
                    name: snapshot.name,
                    type: snapshot.type,
                    price_per_unit: snapshot.price_per_unit,
                    purchase_price: snapshot.purchase_price,
                    purchase_quantity: snapshot.purchase_quantity,
                    purchase_unit: snapshot.purchase_unit,
                    density: snapshot.density,
                })
            }
        }

        return Array.from(sources.values())
    }, [recipeQuery.data, currentMaterials, isDraft])

    // Beräkna materialkostnaderna utifrån receptets sparade priser.
    const calculatedCosts = useMemo(() => {
        if (!calculationInput || !calculatedRecipe) return null

        return calculateCosts(
            calculationInput.sizes,
            calculatedRecipe.sizes,
            materialSources,
            calculationInput.fragranceMaterialId,
        )
    }, [calculationInput, calculatedRecipe, materialSources])

    // Omvandla riktiga storlekar från Supabase till detaljvyns format.
    const recipeSizes = useMemo<RecipeSizeSummary[]>(() => {
        const databaseSizes = recipeQuery.data?.recipe_sizes ?? []

        return databaseSizes.map((size) => {
            const wicks = size.recipe_size_materials
                .filter((item) => item.material?.type === "wick")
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
                wicks: wicks.length > 0 ? wicks.join(", ") : "Ej angiven",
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

            // Storlekens beräknade kostnader.
            const sizeCost = calculatedCosts?.sizes.find(
                (item) => item.sizeId === size.id,
            )

            const parts = size.recipe_parts.map((part) => {
                const calculatedPart = calculatedSize?.parts.find(
                    (item) => item.partId === part.id,
                )

                // Delens beräknade kostnader.
                const partCost = sizeCost?.parts.find(
                    (item) => item.partId === part.id,
                )

                // Hämta en ingrediens kostnad från delens kostnader.
                const getIngredientCost = (materialId: string | null) => {
                    const materialCost = materialId
                        ? partCost?.materials.find(
                            (item) => item.materialId === materialId,
                        )
                        : undefined

                    return {
                        cost: materialCost?.costTotal ?? null,
                        costMissingReason: materialCost
                            ? materialCost.missingReason
                            : "Kostnaden kan inte beräknas.",
                    }
                }

                const ingredients: RecipePartsIngredient[] = []

                // Vaxingredienser.
                for (const wax of part.recipe_part_waxes) {
                    const calculatedWax = calculatedPart?.waxAmounts.find(
                        (item) => item.materialId === wax.wax_material_id,
                    )

                    const amount = calculatedWax?.amount ?? null

                    ingredients.push({
                        id: wax.id,
                        name: wax.material?.name ?? "Okänt vax",
                        comment: "",
                        kind: "wax",
                        amountPerCandle: amount,
                        totalAmount:
                            amount !== null
                                ? amount * (size.quantity ?? 0)
                                : null,
                        // Vax visas bara i gram.
                        mlPerCandle: null,
                        totalMl: null,
                        ...getIngredientCost(wax.wax_material_id),
                    })
                }

                // Färgämnen.
                for (const dye of part.recipe_part_dyes) {
                    const calculatedDye = calculatedPart?.dyeAmounts.find(
                        (item) => item.materialId === dye.dye_material_id,
                    )

                    const amount = calculatedDye?.weight ?? null
                    const density =
                        materialDensities.dyes[dye.dye_material_id] ?? null

                    // Volym per ljus: beräknad volym, annars vikt / densitet.
                    const dyeMlPerCandle =
                        calculatedDye?.volume ??
                        (amount !== null && density !== null && density > 0
                            ? amount / density
                            : null)

                    ingredients.push({
                        id: dye.id,
                        name: dye.material?.name ?? "Okänt färgämne",
                        comment: "",
                        kind: "dye",
                        amountPerCandle: amount,
                        totalAmount:
                            amount !== null
                                ? amount * (size.quantity ?? 0)
                                : null,
                        mlPerCandle: dyeMlPerCandle,
                        totalMl:
                            dyeMlPerCandle !== null
                                ? dyeMlPerCandle * (size.quantity ?? 0)
                                : null,
                        ...getIngredientCost(dye.dye_material_id),
                    })
                }

                // Doftolja.
                if (
                    data.has_fragrance &&
                    data.fragrance_material_id &&
                    calculatedPart
                ) {
                    const fragranceWeight = calculatedPart.fragranceWeight

                    if (
                        typeof fragranceWeight === "number" &&
                        fragranceWeight > 0
                    ) {
                        const fragranceDensity = materialDensities.fragrance

                        // Volym per ljus: beräknad volym, annars vikt / densitet.
                        const fragranceMlPerCandle =
                            calculatedPart.fragranceVolume ??
                            (fragranceDensity !== null && fragranceDensity > 0
                                ? fragranceWeight / fragranceDensity
                                : null)

                        ingredients.push({
                            id: `fragrance-${part.id}`,
                            name:
                                data.recipe_material_snapshots.find(
                                    (snapshot) =>
                                        snapshot.material_id ===
                                        data.fragrance_material_id,
                                )?.name ??
                                currentMaterialsById.get(
                                    data.fragrance_material_id,
                                )?.name ??
                                "Doftolja",
                            comment: "",
                            kind: "fragrance",
                            amountPerCandle: fragranceWeight,
                            totalAmount:
                                fragranceWeight * (size.quantity ?? 0),
                            mlPerCandle: fragranceMlPerCandle,
                            totalMl:
                                fragranceMlPerCandle !== null
                                    ? fragranceMlPerCandle * (size.quantity ?? 0)
                                    : null,
                            ...getIngredientCost(data.fragrance_material_id),
                        })
                    }
                }

                return {
                    id: part.id,
                    name: part.name,
                    type:
                        part.type === "decoration"
                            ? ("Dekoration" as const)
                            : ("Lager" as const),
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
                    costPerCandle: partCost
                        ? partCost.materials.reduce(
                            (total, item) => total + (item.costPerCandle ?? 0),
                            0,
                        )
                        : null,
                    totalCost: partCost
                        ? partCost.materials.reduce(
                            (total, item) => total + (item.costTotal ?? 0),
                            0,
                        )
                        : null,
                    costIsComplete: partCost?.status === "complete",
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
                wicks:
                    recipeSizes.find((item) => item.id === size.id)?.wicks ??
                    "Ej angiven",
                parts,
            }
        })
    }, [
        recipeQuery.data,
        calculatedRecipe,
        calculatedCosts,
        materialDensities,
        recipeSizes,
        currentMaterialsById,
    ])

    // Skapa kostnadssektionens storlekar med verkliga kostnader.
    const costSizes = useMemo<RecipeSize[]>(() => {
        const data = recipeQuery.data

        if (!data || !calculatedCosts || !calculationInput) return []

        return calculatedCosts.sizes.flatMap((sizeCost) => {
            const databaseSize = data.recipe_sizes.find(
                (size) => size.id === sizeCost.sizeId,
            )

            const calculationSize = calculationInput.sizes.find(
                (size) => size.id === sizeCost.sizeId,
            )

            if (!databaseSize || !calculationSize) return []

            // Summera den kända kostnaden för en materialkategori och
            // markera om något material i kategorin saknar kostnad.
            const getCategoryCost = (types: string[]) => {
                const matchingMaterials = sizeCost.materials.filter(
                    (material) => types.includes(material.materialType),
                )

                return {
                    amount: matchingMaterials.reduce(
                        (total, material) => total + (material.costTotal ?? 0),
                        0,
                    ),
                    isIncomplete: matchingMaterials.some(
                        (material) =>
                            material.status === "incomplete" ||
                            material.costTotal === null,
                    ),
                }
            }

            const waxCost = getCategoryCost(["wax"])
            const fragranceCost = getCategoryCost(["fragrance"])
            const dyeCost = getCategoryCost(["dye"])
            const wickCost = getCategoryCost(["wick"])
            const containerCost = getCategoryCost(["container"])

            const pricing = calculationSize.pricing

            return [
                {
                    id: databaseSize.id,
                    name: databaseSize.name,
                    quantity: databaseSize.quantity ?? 0,
                    container: databaseSize.container?.name ?? "Ej angiven",
                    volume:
                        typeof databaseSize.container?.container_volume ===
                            "number"
                            ? `${formatNumber(databaseSize.container.container_volume, 0)} ml`
                            : "Volym saknas",
                    fillPercentage: databaseSize.fill_percentage ?? 0,
                    fragrancePercentage:
                        databaseSize.fragrance_percentage ?? 0,
                    weightPerCandle: databaseSize.weight_per_candle ?? 0,
                    wicks:
                        recipeSizes.find(
                            (item) => item.id === databaseSize.id,
                        )?.wicks ?? "Ej angiven",
                    parts: [],
                    costs: {
                        wax: waxCost.amount,
                        fragrance: fragranceCost.amount,
                        dyes: dyeCost.amount,
                        wicks: wickCost.amount,
                        containers: containerCost.amount,
                    },
                    costsIncomplete: {
                        wax: waxCost.isIncomplete,
                        fragrance: fragranceCost.isIncomplete,
                        dyes: dyeCost.isIncomplete,
                        wicks: wickCost.isIncomplete,
                        containers: containerCost.isIncomplete,
                    },
                    pricing: {
                        method:
                            pricing.method === "margin"
                                ? ("Marginal" as const)
                                : ("Påslag" as const),
                        markup: Number(pricing.markup),
                        vat: Number(pricing.vat),
                        suggestedPriceExVat: Number.NaN,
                        suggestedPriceIncVat: Number.NaN,
                        customPrice:
                            pricing.customPrice.trim() === ""
                                ? null
                                : Number(pricing.customPrice),
                        customPriceIncludesVat:
                            pricing.customBasis === "inclVat",
                    },
                },
            ]
        })
    }, [recipeQuery.data, calculatedCosts, calculationInput, recipeSizes])

    // Sidans tillstånd.
    const [status, setStatus] = useState<RecipeStatus>("utkast")
    const [isArchived, setIsArchived] = useState(false)
    const [isCopy] = useState(false)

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
                mediaQuery.matches ? SECTION_IDS : ["recipe-info"],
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

    const hasCostSizes = costSizes.length > 0
    const hasCompleteCosts = calculatedCosts?.status === "complete"
    const totalMaterialCost = calculatedCosts?.knownCostTotal ?? null

    const totalWeight = hasValidWeight
        ? recipeSizes.reduce(
            (total, size) =>
                total + (size.weightPerCandle ?? 0) * size.quantity,
            0,
        )
        : null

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

    function openAndNavigateToSection(sectionId: string) {
        setOpenSections((current) =>
            current.includes(sectionId)
                ? current
                : [...current, sectionId],
        )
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

    // Visa laddnings- och felmeddelanden.
    if (!hasValidRecipeId) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">Ogiltigt recept-ID.</p>
            </main>
        )
    }

    if (recipeQuery.isLoading || isLoadingMaterials) {
        return (
            <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8">
                <p className="text-sm text-muted">Hämtar recept...</p>
            </main>
        )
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
                        tone={totalWeight === null ? "muted" : "default"}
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
                <div className="border-t border-border pt-5">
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
    )
}

export default RecipeDetailsPage