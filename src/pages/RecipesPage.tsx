import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    Info,
    NotebookPen,
    Plus,
} from "lucide-react"

import PageHeader from "../components/ui/PageHeader"
import Button from "../components/ui/Button"
import ModalAlert from "../components/ui/ModalAlert"
import RecipeCard from "../components/recipes/RecipeCard"
import RecipeFilters from "../components/recipes/RecipeFilters"
import TemplateCard from "../components/recipes/templates/TemplateCard"
import TemplateForm from "../components/recipes/templates/TemplateForm"
import TemplateFormModal from "../components/recipes/templates/TemplateFormModal"
import TemplateDeleteDialog from "../components/recipes/templates/TemplateDeleteDialog"

import useRecipes from "../hooks/recipes/useRecipes"
import useTemplates from "../hooks/templates/useTemplates"
import { useRecipeList } from "../hooks/recipes/useRecipeList"
import { useRecipeListState } from "../hooks/recipes/useRecipeListState"
import { useRecipeListActions } from "../hooks/recipes/useRecipeListActions"

import { getErrorMessage } from "../utils/recipes/recipeListHelpers"

import type {
    TemplateFormMode,
} from "../components/recipes/templates/template-form.types"

import type {
    TemplateWithIngredients,
} from "../types/template.types"

import type {
    TemplateIngredientInput,
    TemplateSaveInput,
} from "../services/template.service"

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
        createTemplateMutation,
        updateTemplateMutation,
        renameTemplateMutation,
        deleteTemplateMutation,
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

    const [templateFormMode, setTemplateFormMode] =
        useState<TemplateFormMode | null>(null)

    const [selectedTemplate, setSelectedTemplate] =
        useState<TemplateWithIngredients | null>(null)

    const [templateToDelete, setTemplateToDelete] =
        useState<TemplateWithIngredients | null>(null)

    const [isDeletingTemplate, setIsDeletingTemplate] = useState(false)
    const [deleteTemplateError, setDeleteTemplateError] = useState("")

    const handleCreateRecipe = () => {
        navigate("/calculator")
    }

    function openTemplateForm(
        mode: TemplateFormMode,
        template?: TemplateWithIngredients
    ) {
        setSelectedTemplate(template ?? null)
        setTemplateFormMode(mode)
    }

    function closeTemplateForm() {
        setTemplateFormMode(null)
        setSelectedTemplate(null)
    }

    async function handleSaveTemplate(
        input: TemplateSaveInput,
        ingredients: TemplateIngredientInput[]
    ) {
        if (templateFormMode === "edit" && selectedTemplate) {
            await updateTemplateMutation.mutateAsync({
                id: selectedTemplate.id,
                template: input,
                ingredients,
            })
        } else {
            await createTemplateMutation.mutateAsync({
                template: input,
                ingredients,
            })
        }

        closeTemplateForm()
    }

    async function handleRenameTemplate(name: string) {
        if (!selectedTemplate) return

        await renameTemplateMutation.mutateAsync({
            id: selectedTemplate.id,
            name,
        })

        closeTemplateForm()
    }

    async function handleDeleteTemplate() {
        if (!templateToDelete) return

        setIsDeletingTemplate(true)
        setDeleteTemplateError("")

        try {
            await deleteTemplateMutation.mutateAsync(templateToDelete.id)
            setTemplateToDelete(null)
        } catch {
            setDeleteTemplateError(
                "Det gick inte att ta bort mallen. Försök igen."
            )
        } finally {
            setIsDeletingTemplate(false)
        }
    }

    const hasRecipes = recipes.length > 0
    const hasVisibleRecipes = visibleRecipes.length > 0
    const templateCount = templates?.length ?? 0

    const templateModalTitle =
        templateFormMode === "create"
            ? "Skapa mall"
            : templateFormMode === "rename"
                ? "Byt namn på mall"
                : "Redigera mall"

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
                    onClick={
                        activeTab === "templates"
                            ? () => openTemplateForm("create")
                            : handleCreateRecipe
                    }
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
                onTabChange={(tab) => {
                    closeTemplateForm()
                    setTemplateToDelete(null)
                    handleTemplateTabChange(tab)
                }}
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
                <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3 rounded-[14px] border border-[#E6D3B4] bg-[#EFE4D2] px-4 py-3 text-sm leading-relaxed text-[#5C4630]">
                        <Info
                            size={18}
                            className="mt-0.5 shrink-0 text-[#8C6843]"
                            aria-hidden="true"
                        />
                        <p>
                            Mallar är sparade lager och dekorationer som kan
                            hämtas in i nya recept. Mallens värden kopieras in
                            i receptet, så ändringar i en mall påverkar inte
                            recept där den redan har använts. Du kan också
                            spara en del som mall direkt i receptkalkylatorn.
                        </p>
                    </div>

                    {isLoadingTemplates ? (
                        <div
                            role="status"
                            className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4"
                        >
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-56 animate-pulse rounded-[18px] border border-[#E6D3B4] bg-[#FAF7F2]"
                                />
                            ))}
                            <span className="sr-only">Hämtar mallar...</span>
                        </div>
                    ) : isTemplatesError ? (
                        <div
                            role="alert"
                            className="rounded-2xl border border-danger/30 bg-surface px-5 py-12 text-center"
                        >
                            <h2 className="text-lg font-semibold text-foreground">
                                Det gick inte att hämta mallarna.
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
                                <TemplateCard
                                    key={template.id}
                                    template={template}
                                    onEdit={(item) =>
                                        openTemplateForm("edit", item)
                                    }
                                    onRename={(item) =>
                                        openTemplateForm("rename", item)
                                    }
                                    onDelete={(item) => {
                                        setDeleteTemplateError("")
                                        setTemplateToDelete(item)
                                    }}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3 rounded-[18px] border border-[#E6D3B4] bg-[#FAF7F2] px-6 py-12 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#EFE4D2]">
                                <NotebookPen
                                    size={28}
                                    className="text-[#8C6843]"
                                    aria-hidden="true"
                                />
                            </div>

                            <h2 className="text-lg font-semibold text-[#342D26]">
                                Inga mallar än
                            </h2>

                            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#6B625A]">
                                Skapa en mall från grunden, eller spara ett lager
                                eller en dekoration som mall i receptkalkylatorn.
                            </p>

                            <Button
                                onClick={() => openTemplateForm("create")}
                                className="mt-2 inline-flex items-center gap-2"
                            >
                                <Plus size={17} aria-hidden="true" />
                                Skapa mall
                            </Button>
                        </div>
                    )}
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
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setCopyingRecipe(null)}
                                >
                                    Avbryt
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={!copyName.trim() || isCopyPending}
                                >
                                    Skapa kopia
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {templateFormMode && (
                <TemplateFormModal
                    title={templateModalTitle}
                    onClose={closeTemplateForm}
                >
                    <TemplateForm
                        mode={templateFormMode}
                        template={selectedTemplate}
                        onSave={handleSaveTemplate}
                        onRename={handleRenameTemplate}
                        onCancel={closeTemplateForm}
                    />
                </TemplateFormModal>
            )}

            {templateToDelete && (
                <TemplateDeleteDialog
                    templateName={templateToDelete.name}
                    isDeleting={isDeletingTemplate}
                    error={deleteTemplateError}
                    onCancel={() => setTemplateToDelete(null)}
                    onConfirm={() => void handleDeleteTemplate()}
                />
            )}
        </section>
    )
}

export default RecipesPage
