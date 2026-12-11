import { useMemo, useState } from "react"
import type { SubmitEventHandler } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, NotebookPen } from "lucide-react"
import PageHeader from "../components/ui/PageHeader"
import Button from "../components/ui/Button"
import ModalAlert, { type ModalAlertData } from "../components/ui/ModalAlert"
import RecipeCard, {
    type RecipeCardAction,
    type RecipeCardData,
} from "../components/recipes/RecipeCard"
import RecipeFilters, {
    type RecipeSort,
    type RecipeStatusFilter,
    type RecipeTab,
} from "../components/recipes/RecipeFilters"

const INITIAL_RECIPES: RecipeCardData[] = [
    {
        id: 1,
        name: "Recept Delta",
        status: "godkant",
        isArchived: false,
        candleCount: 12,
        sizeCount: 2,
        fragranceName: "Amber Noir",
        updatedAt: "2026-11-20",
    },
    {
        id: 2,
        name: null,
        status: "utkast",
        isArchived: false,
        candleCount: 4,
        sizeCount: 1,
        fragranceName: null,
        updatedAt: "2026-11-22",
    },
    {
        id: 3,
        name: "Recept Bravo",
        status: "ejTestat",
        isArchived: false,
        candleCount: 12,
        sizeCount: 2,
        fragranceName: "Vanilla",
        updatedAt: "2026-11-18",
    },
    {
        id: 4,
        name: "Western Sunset",
        status: "godkant",
        isArchived: false,
        candleCount: 8,
        sizeCount: 2,
        fragranceName: "Amber Noir",
        updatedAt: "2026-11-16",
    },
    {
        id: 5,
        name: "Höstljus",
        status: "ejTestat",
        isArchived: false,
        candleCount: 6,
        sizeCount: 1,
        fragranceName: null,
        updatedAt: "2026-11-14",
    },
    {
        id: 6,
        name: "Testrecept",
        status: "utkast",
        isArchived: false,
        candleCount: 2,
        sizeCount: 1,
        fragranceName: "Lavender",
        updatedAt: "2026-11-12",
    },
    {
        id: 7,
        name: "Sommarkväll",
        status: "utkast",
        isArchived: false,
        candleCount: 10,
        sizeCount: 2,
        fragranceName: null,
        updatedAt: "2026-11-10",
    },
    {
        id: 8,
        name: "Gammalt recept",
        status: "godkant",
        isArchived: true,
        candleCount: 4,
        sizeCount: 1,
        fragranceName: "Vanilla",
        updatedAt: "2026-10-28",
    },
    {
        id: 9,
        name: "Testkopia",
        status: "ejTestat",
        isArchived: true,
        candleCount: 6,
        sizeCount: 2,
        fragranceName: null,
        updatedAt: "2026-10-20",
    },
]

const TEMPLATE_COUNT = 3

function RecipesPage() {
    const navigate = useNavigate()

    const [recipes, setRecipes] = useState(INITIAL_RECIPES)
    const [activeTab, setActiveTab] = useState<RecipeTab>("recipes")
    const [search, setSearch] = useState("")
    const [sort, setSort] = useState<RecipeSort>("updated")
    const [statusFilter, setStatusFilter] =
        useState<RecipeStatusFilter>("alla")
    const [showingArchived, setShowingArchived] = useState(false)

    const [modal, setModal] = useState<ModalAlertData | null>(null)
    const [copyingRecipe, setCopyingRecipe] =
        useState<RecipeCardData | null>(null)
    const [copyName, setCopyName] = useState("")
    const [copiedRecipeId, setCopiedRecipeId] = useState<number | null>(null)

    const activeRecipes = recipes.filter((recipe) => !recipe.isArchived)
    const archivedRecipes = recipes.filter((recipe) => recipe.isArchived)

    const counts = {
        alla: activeRecipes.length,
        utkast: activeRecipes.filter((recipe) => recipe.status === "utkast").length,
        ejTestat: activeRecipes.filter((recipe) => recipe.status === "ejTestat").length,
        godkant: activeRecipes.filter((recipe) => recipe.status === "godkant").length,
    }

    const visibleRecipes = useMemo(() => {
        const source = showingArchived ? archivedRecipes : activeRecipes

        const filtered = source.filter((recipe) => {
            const matchesStatus =
                showingArchived ||
                statusFilter === "alla" ||
                recipe.status === statusFilter

            const searchText = search.trim().toLocaleLowerCase("sv-SE")
            const matchesSearch =
                !searchText ||
                recipe.name?.toLocaleLowerCase("sv-SE").includes(searchText) ||
                recipe.fragranceName?.toLocaleLowerCase("sv-SE").includes(searchText)

            return matchesStatus && matchesSearch
        })

        return [...filtered].sort((a, b) => {
            if (sort === "alphabetical") {
                return (a.name ?? "").localeCompare(
                    b.name ?? "",
                    "sv-SE",
                    { sensitivity: "base" },
                )
            }

            return new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime()
        })
    }, [recipes, showingArchived, statusFilter, search, sort])

    const handleArchiveToggle = () => {
        setShowingArchived((current) => !current)
        setStatusFilter("alla")
        setSearch("")
    }

    const handleCardAction = (
        recipe: RecipeCardData,
        action: RecipeCardAction,
    ) => {
        if (action === "open") {
            navigate(`/recipes/${recipe.id}`)
            return
        }

        if (action === "edit") {
            navigate(`/calculator?recipeId=${recipe.id}`)
            return
        }

        if (action === "copy") {
            setCopyingRecipe(recipe)
            setCopyName(`Kopia av ${recipe.name || "Namnlöst utkast"}`)
            return
        }

        if (action === "archive") {
            setModal({
                type: "confirm",
                title: "Arkivera recept?",
                message: `Vill du arkivera "${recipe.name || "Namnlöst utkast"}"? Receptet finns kvar och kan återställas senare.`,
                confirmText: "Arkivera recept",
                confirmVariant: "primary",
                onConfirm: () => {
                    setRecipes((current) =>
                        current.map((item) =>
                            item.id === recipe.id
                                ? { ...item, isArchived: true }
                                : item,
                        ),
                    )
                    setModal({
                        type: "success",
                        title: "Recept arkiverat",
                        message: "Receptet har flyttats till arkivet.",
                    })
                },
            })
            return
        }

        if (action === "restore") {
            setModal({
                type: "confirm",
                title: "Återställ recept?",
                message: `Vill du återställa "${recipe.name || "Namnlöst utkast"}" till dina aktiva recept?`,
                confirmText: "Återställ",
                confirmVariant: "primary",
                onConfirm: () => {
                    setRecipes((current) =>
                        current.map((item) =>
                            item.id === recipe.id
                                ? { ...item, isArchived: false }
                                : item,
                        ),
                    )
                    setModal({
                        type: "success",
                        title: "Recept återställt",
                        message: "Receptet finns nu bland dina aktiva recept.",
                    })
                },
            })
            return
        }

        if (action === "delete") {
            setModal({
                type: "confirm",
                title: "Radera recept permanent?",
                message: `Vill du radera "${recipe.name || "Namnlöst utkast"}" permanent? Åtgärden går inte att ångra.`,
                confirmText: "Radera permanent",
                confirmVariant: "destructive",
                onConfirm: () => {
                    setRecipes((current) =>
                        current.filter((item) => item.id !== recipe.id),
                    )
                    setModal({
                        type: "success",
                        title: "Recept raderat",
                        message: "Receptet har tagits bort från exempelistan.",
                    })
                },
            })
        }
    }

    const handleCopySubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault()

        if (!copyingRecipe || !copyName.trim()) return

        const newId = Math.max(0, ...recipes.map((recipe) => recipe.id)) + 1

        const copy: RecipeCardData = {
            ...copyingRecipe,
            id: newId,
            name: copyName.trim(),
            status: "utkast",
            isArchived: false,
            updatedAt: new Date().toISOString(),
        }

        setRecipes((current) => [copy, ...current])
        setCopyingRecipe(null)
        setCopiedRecipeId(newId)
        setShowingArchived(false)
        setActiveTab("recipes")
        setStatusFilter("alla")
        setSearch("")
    }

    const handleCreateRecipe = () => {
        navigate("/calculator")
    }

    const handleTemplateTabChange = (tab: RecipeTab) => {
        setActiveTab(tab)
        setShowingArchived(false)
        setSearch("")
        setStatusFilter("alla")
    }

    const hasRecipes = recipes.length > 0
    const hasVisibleRecipes = visibleRecipes.length > 0

    return (
        <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <PageHeader
                        title="Mina recept"
                        description="Hitta, visa och hantera dina sparade recept."
                    />
                    <p className="-mt-5 mb-5 text-sm text-muted">
                        {activeTab === "recipes"
                            ? `${showingArchived ? archivedRecipes.length : activeRecipes.length} recept`
                            : `${TEMPLATE_COUNT} mallar`}
                    </p>
                </div>

                <Button
                    onClick={handleCreateRecipe}
                    className="shrink-0 inline-flex items-center justify-center gap-2"
                >
                    <Plus size={18} aria-hidden="true" />
                    {activeTab === "templates"
                        ? "Skapa mall"
                        : "Skapa nytt recept"}
                </Button>
            </div>

            <RecipeFilters
                activeTab={activeTab}
                onTabChange={handleTemplateTabChange}
                search={search}
                onSearchChange={setSearch}
                sort={sort}
                onSortChange={setSort}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                counts={counts}
                archivedCount={archivedRecipes.length}
                showingArchived={showingArchived}
                onArchiveToggle={handleArchiveToggle}
                templateCount={TEMPLATE_COUNT}
            />

            {activeTab === "templates" ? (
                <div className="rounded-2xl border border-border bg-surface px-5 py-12 text-center">
                    <NotebookPen
                        size={30}
                        className="mx-auto text-accent"
                        aria-hidden="true"
                    />
                    <h2 className="mt-3 text-lg font-semibold text-foreground">
                        Mallar
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                        Här kommer dina sparade mallar för lager och dekorationer
                        att visas. Mallhanteringen bygger vi vidare på efter
                        receptlistan.
                    </p>
                </div>
            ) : (
                <>
                    {showingArchived && (
                        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#E6D3B4] bg-[#F6F1E9] p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="font-semibold text-foreground">
                                    Arkiverade recept
                                </h2>
                                <p className="mt-1 text-sm text-muted">
                                    Dessa recept är dolda från din aktiva
                                    receptlista.
                                </p>
                            </div>

                            <Button
                                variant="secondary"
                                onClick={handleArchiveToggle}
                            >
                                Visa aktiva
                            </Button>
                        </div>
                    )}

                    {copiedRecipeId !== null && (
                        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-success/30 bg-success-bg p-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="m-0 text-sm font-medium text-success">
                                Receptkopian har skapats som ett utkast.
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="secondary"
                                    onClick={() =>
                                        navigate(`/recipes/${copiedRecipeId}`)
                                    }
                                >
                                    Öppna kopian
                                </Button>
                                <button
                                    type="button"
                                    onClick={() => setCopiedRecipeId(null)}
                                    className="min-h-11 px-2 text-sm font-semibold text-muted underline underline-offset-2 hover:text-foreground"
                                >
                                    Stäng
                                </button>
                            </div>
                        </div>
                    )}

                    {hasVisibleRecipes ? (
                        <div className="grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3 sm:gap-4">
                            {visibleRecipes.map((recipe) => (
                                <RecipeCard
                                    key={recipe.id}
                                    recipe={recipe}
                                    onAction={handleCardAction}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-border bg-surface px-5 py-12 text-center">
                            <NotebookPen
                                size={30}
                                className="mx-auto text-accent"
                                aria-hidden="true"
                            />

                            <h2 className="mt-3 text-lg font-semibold text-foreground">
                                {search
                                    ? "Inga recept matchar sökningen"
                                    : showingArchived
                                        ? "Arkivet är tomt"
                                        : hasRecipes
                                            ? "Inga recept i den här statusen"
                                            : "Inga recept än"}
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                                {search
                                    ? "Prova ett annat receptnamn eller en annan doft."
                                    : showingArchived
                                        ? "Recept som du arkiverar visas här."
                                        : hasRecipes
                                            ? "Välj en annan status eller visa alla recept."
                                            : "Skapa ditt första recept i kalkylatorn. Det sparas som ett utkast."}
                            </p>

                            {!hasRecipes && !showingArchived && (
                                <Button
                                    onClick={handleCreateRecipe}
                                    className="mt-5"
                                >
                                    <Plus size={17} aria-hidden="true" />
                                    Skapa nytt recept
                                </Button>
                            )}
                        </div>
                    )}
                </>
            )}

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />

            {copyingRecipe && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setCopyingRecipe(null)
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="copy-recipe-title"
                        className="w-full max-w-md rounded-2xl border border-accent-light/50 bg-background p-6 shadow-2xl"
                    >
                        <h2
                            id="copy-recipe-title"
                            className="text-lg font-semibold text-foreground"
                        >
                            Kopiera recept
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            Kopian får ett nytt namn och börjar med statusen
                            Utkast. Originalreceptet påverkas inte.
                        </p>

                        <form onSubmit={handleCopySubmit}>
                            <label
                                htmlFor="copy-recipe-name"
                                className="mb-1.5 mt-5 block text-sm font-semibold text-foreground"
                            >
                                Kopians namn
                            </label>
                            <input
                                id="copy-recipe-name"
                                value={copyName}
                                onChange={(event) =>
                                    setCopyName(event.target.value)
                                }
                                autoFocus
                                required
                                maxLength={100}
                                className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                            />

                            <div className="mt-6 flex justify-end gap-2">
                                <Button
                                    variant="secondary"
                                    onClick={() => setCopyingRecipe(null)}
                                >
                                    Avbryt
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={!copyName.trim()}
                                >
                                    Skapa kopia
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}

export default RecipesPage
