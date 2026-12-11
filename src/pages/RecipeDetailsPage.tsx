import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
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
import {
    COST_CATEGORIES,
    mockRecipeDetails,
    mockRecipeSizes,
} from "../data/mockRecipeDetails"
import type {
    ModalType,
    RecipeStatus,
} from "../types/recipe-details.types"
import type {
    PriceChange,
    SuggestedPriceChange,
} from "../components/recipes/details/RecipeDetailsModals"
import {
    formatMoney,
    formatNumber,
} from "../utils/formatters/recipeDetailsFormatters"

const SECTION_IDS = [
    "recipe-info",
    "recipe-sizes",
    "recipe-parts",
    "recipe-costs",
    "recipe-pricing",
]

function RecipeDetailsPage() {
    const navigate = useNavigate()
    const { id } = useParams()

    // Receptdata – ersätts med Supabase-data i nästa sprintpunkt.
    const recipe = {
        ...mockRecipeDetails,
        id: id ?? mockRecipeDetails.id,
    }

    const sizes = mockRecipeSizes

    // Sidans tillstånd
    const [status, setStatus] = useState<RecipeStatus>("ejTestat")
    const [isArchived, setIsArchived] = useState(false)
    const [isCopy, setIsCopy] = useState(false)

    // Sektioner
    const [openSections, setOpenSections] = useState<string[]>([])

    // Modaler
    const [modalType, setModalType] = useState<ModalType>(null)
    const [copyName, setCopyName] = useState(`Kopia av ${recipe.name}`)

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

    // Beräkningar för nyckeltalen
    const hasSizes = sizes.length > 0

    const hasValidCandleCount = sizes.every(
        (size) => Number.isFinite(size.quantity),
    )

    const hasValidWeight = sizes.every(
        (size) =>
            Number.isFinite(size.weightPerCandle) &&
            Number.isFinite(size.quantity),
    )

    const hasCompleteCosts = sizes.every((size) =>
        Object.values(size.costs).every(
            (cost) => Number.isFinite(cost),
        ),
    )

    const totalCandles = hasValidCandleCount
        ? sizes.reduce(
            (total, size) => total + size.quantity,
            0,
        )
        : null

    const totalWeight = hasValidWeight
        ? sizes.reduce(
            (total, size) =>
                total + size.weightPerCandle * size.quantity,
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

    // Sektionernas öppna/stängda läge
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

    // Modalhantering
    function closeModal() {
        setModalType(null)
    }

    function handleApprove() {
        setStatus("godkant")
        closeModal()
    }

    function handleArchive() {
        setIsArchived(true)
        closeModal()
    }

    function handleRestore() {
        setIsArchived(false)
        closeModal()
    }

    function handleDelete() {
        closeModal()
        navigate("/recipes")
    }

    function handleCopy() {
        setIsCopy(true)
        setIsArchived(false)
        setCopyName(copyName.trim() || `Kopia av ${recipe.name}`)
        setStatus("utkast")
        closeModal()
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
                        value={
                            totalCandles === null
                                ? "–"
                                : formatNumber(totalCandles, 0)
                        }
                        tone={totalCandles === null ? "muted" : "default"}
                    />

                    <StatBox
                        label="Ljusstorlekar"
                        value={hasSizes ? formatNumber(sizes.length, 0) : "–"}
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
                            !hasSizes
                                ? "–"
                                : `${hasCompleteCosts ? "" : "Minst "}${formatMoney(totalMaterialCost)}`
                        }
                        tone={
                            !hasSizes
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
                    sizes={sizes}
                    isOpen={openSections.includes("recipe-sizes")}
                    onToggle={() => toggleSection("recipe-sizes")}
                />

                <RecipePartsSection
                    sizes={sizes}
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