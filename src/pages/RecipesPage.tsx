import { useNavigate } from "react-router-dom"
import { Plus, NotebookPen } from "lucide-react"
import PageHeader from "../components/ui/PageHeader"
import Button from "../components/ui/Button"
import ModalAlert from "../components/ui/ModalAlert"
import RecipeCard from "../components/recipes/RecipeCard"
import RecipeFilters from "../components/recipes/RecipeFilters"
import useRecipes from "../hooks/recipes/useRecipes"
import useTemplates from "../hooks/templates/useTemplates"
import { useRecipeList } from "../hooks/recipes/useRecipeList"
import { useRecipeListState } from "../hooks/recipes/useRecipeListState"
import { useRecipeListActions } from "../hooks/recipes/useRecipeListActions"
import {
    formatTemplateDate,
    getErrorMessage,
    getTemplateFragranceText,
} from "../utils/recipes/recipeListHelpers"

function RecipesPage() {
    const navigate = useNavigate()

    const {
        data: recipeData,
        isLoading,
        isError,
        error,
        refetch,
    } = useRecipes()

    const {
        data: templates,
        isLoading: isLoadingTemplates,
        isError: isTemplatesError,
        error: templatesError,
        refetch: refetchTemplates,
    } = useTemplates()

    const {
        activeTab,
        search,
        setSearch,
        sort,
        setSort,
        statusFilter,
        setStatusFilter,
        showingArchived,
        modal,
        setModal,
        copyingRecipe,
        setCopyingRecipe,
        copyName,
        setCopyName,
        handleArchiveToggle,
        handleTemplateTabChange,
    } = useRecipeListState()

    const {
        recipes,
        activeRecipes,
        archivedRecipes,
        counts,
        visibleRecipes,
    } = useRecipeList({
        recipeData,
        showingArchived,
        statusFilter,
        search,
        sort,
    })

    const {
        handleCardAction,
        handleCopySubmit,
        isCopyPending,
    } = useRecipeListActions({
        setModal,
        setCopyingRecipe,
        copyName,
        setCopyName,
        copyingRecipe,
    })

    const handleCreateRecipe = () => {
        navigate("/calculator")
    }

    const hasRecipes = recipes.length > 0
    const hasVisibleRecipes = visibleRecipes.length > 0
    const templateCount = templates?.length ?? 0

    return (
        <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <PageHeader
                        title="Mina recept"
                        description={
                            activeTab === "templates"
                                ? "Sparade lager och dekorationer att återanvända i nya recept."
                                : "Hitta, visa och hantera dina sparade recept."
                        }
                    />
                    <p className="-mt-5 mb-5 text-sm text-muted">
                        {activeTab === "recipes"
                            ? `${showingArchived ? archivedRecipes.length : activeRecipes.length} recept`
                            : `${templateCount} mallar`}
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
                templateCount={templateCount}
            />

            {activeTab === "templates" ? (
                <>
                    <div className="mb-4 rounded-2xl border border-[#E6D3B4] bg-[#F6F1E9] p-4 text-sm leading-relaxed text-foreground">
                        Mallens värden kopieras till receptet när du använder
                        den. Ändringar i en mall påverkar inte recept där den
                        redan har använts.
                    </div>

                    {isLoadingTemplates ? (
                        <div
                            role="status"
                            className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted"
                        >
                            Hämtar mallar...
                        </div>
                    ) : isTemplatesError ? (
                        <div
                            role="alert"
                            className="rounded-2xl border border-danger/30 bg-surface px-5 py-12 text-center"
                        >
                            <h2 className="text-lg font-semibold text-foreground">
                                Det gick inte att hämta mallarna
                            </h2>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                                {getErrorMessage(templatesError)}
                            </p>
                            <Button
                                onClick={() => {
                                    void refetchTemplates()
                                }}
                                className="mt-5"
                            >
                                Försök igen
                            </Button>
                        </div>
                    ) : templateCount > 0 ? (
                        <div className="grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3 sm:gap-4">
                            {templates?.map((template) => (
                                <article
                                    key={template.id}
                                    className="rounded-2xl border border-border bg-surface p-5"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <span className="rounded-lg bg-accent-light px-3 py-1 text-xs font-semibold text-foreground">
                                            {template.type === "layer"
                                                ? "Lager"
                                                : "Dekoration"}
                                        </span>
                                    </div>

                                    <h2 className="mt-3 text-base font-semibold text-foreground">
                                        {template.name}
                                    </h2>

                                    <p className="mt-1 min-h-5 text-sm text-muted">
                                        {template.description ||
                                            "Ingen beskrivning"}
                                    </p>

                                    <dl className="mt-4 space-y-2 text-sm text-foreground">
                                        <div className="flex justify-between gap-3">
                                            <dt className="text-muted">
                                                Ingredienser
                                            </dt>
                                            <dd className="font-medium">
                                                {template.ingredients.length}
                                            </dd>
                                        </div>

                                        <div className="flex justify-between gap-3">
                                            <dt className="text-muted">
                                                Standardmängd
                                            </dt>
                                            <dd className="font-medium">
                                                {template.reference_weight}{" "}
                                                {template.amount_unit === "pct"
                                                    ? "%"
                                                    : "g"}
                                            </dd>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <dt className="text-muted">
                                                Doftfördelning
                                            </dt>
                                            <dd className="font-medium">
                                                {getTemplateFragranceText(
                                                    template.fragrance_mode,
                                                    template.fragrance_value,
                                                )}
                                            </dd>
                                        </div>
                                    </dl>

                                    <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
                                        Uppdaterad{" "}
                                        {formatTemplateDate(
                                            template.updated_at,
                                        )}
                                    </p>
                                </article>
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
                                Inga mallar än
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                                Spara lager och dekorationer som mallar för att
                                enkelt kunna återanvända dem i nya recept.
                            </p>
                        </div>
                    )}
                </>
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

                    {isLoading ? (
                        <div
                            role="status"
                            className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted"
                        >
                            Hämtar recept...
                        </div>
                    ) : isError ? (
                        <div
                            role="alert"
                            className="rounded-2xl border border-danger/30 bg-surface px-5 py-12 text-center"
                        >
                            <h2 className="text-lg font-semibold text-foreground">
                                Det gick inte att hämta recepten
                            </h2>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                                {getErrorMessage(error)}
                            </p>
                            <Button
                                onClick={() => {
                                    void refetch()
                                }}
                                className="mt-5"
                            >
                                Försök igen
                            </Button>
                        </div>
                    ) : hasVisibleRecipes ? (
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
                                    disabled={
                                        !copyName.trim() || isCopyPending
                                    }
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
