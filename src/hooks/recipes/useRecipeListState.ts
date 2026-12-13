import { useState } from "react"
import type { ModalAlertData } from "../../components/ui/ModalAlert"
import type { RecipeCardData } from "../../components/recipes/RecipeCard"
import type {
    RecipeSort,
    RecipeStatusFilter,
    RecipeTab,
} from "../../components/recipes/RecipeFilters"

export function useRecipeListState() {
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

    function handleArchiveToggle() {
        setShowingArchived((current) => !current)
        setStatusFilter("alla")
        setSearch("")
    }

    function handleTemplateTabChange(tab: RecipeTab) {
        setActiveTab(tab)
        setShowingArchived(false)
        setSearch("")
        setStatusFilter("alla")
    }

    return {
        activeTab,
        setActiveTab,
        search,
        setSearch,
        sort,
        setSort,
        statusFilter,
        setStatusFilter,
        showingArchived,
        setShowingArchived,
        modal,
        setModal,
        copyingRecipe,
        setCopyingRecipe,
        copyName,
        setCopyName,
        handleArchiveToggle,
        handleTemplateTabChange,
    }
}
