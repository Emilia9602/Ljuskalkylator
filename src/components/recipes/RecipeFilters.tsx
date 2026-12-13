import { ChevronDown, Search } from "lucide-react"
import Card from "../ui/Card"
import SegmentedControl from "../ui/SegmentedControl"
import type { RecipeStatus } from "./RecipeCard"

export type RecipeTab = "recipes" | "templates"
export type RecipeStatusFilter = "alla" | RecipeStatus
export type RecipeSort = "updated" | "created" | "alphabetical"

type RecipeFiltersProps = {
    activeTab: RecipeTab
    onTabChange: (tab: RecipeTab) => void
    search: string
    onSearchChange: (value: string) => void
    sort: RecipeSort
    onSortChange: (value: RecipeSort) => void
    statusFilter: RecipeStatusFilter
    onStatusFilterChange: (value: RecipeStatusFilter) => void
    counts: {
        alla: number
        utkast: number
        ejTestat: number
        godkant: number
    }
    archivedCount: number
    showingArchived: boolean
    onArchiveToggle: () => void
    templateCount: number
}

const STATUS_FILTERS: {
    value: RecipeStatusFilter
    label: string
}[] = [
        { value: "alla", label: "Alla recept" },
        { value: "utkast", label: "Utkast" },
        { value: "ejTestat", label: "Ej testat" },
        { value: "godkant", label: "Godkänt" },
    ]

function RecipeFilters({
    activeTab,
    onTabChange,
    search,
    onSearchChange,
    sort,
    onSortChange,
    statusFilter,
    onStatusFilterChange,
    counts,
    archivedCount,
    showingArchived,
    onArchiveToggle,
    templateCount,
}: RecipeFiltersProps) {
    const archiveOptions = [
        {
            value: "active",
            label: `Aktiva (${counts.alla})`,
        },
        {
            value: "archived",
            label: `Arkiverade (${archivedCount})`,
        },
    ]

    return (
        <div className="mb-5">
            {/* Flikar */}
            <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-border">
                <button
                    type="button"
                    onClick={() => onTabChange("recipes")}
                    aria-pressed={activeTab === "recipes"}
                    className={`min-h-11 border-b-2 px-3 text-sm font-semibold transition-colors ${activeTab === "recipes"
                            ? "border-accent text-accent"
                            : "border-transparent text-muted hover:text-foreground"
                        }`}
                >
                    Recept
                </button>

                <button
                    type="button"
                    onClick={() => onTabChange("templates")}
                    aria-pressed={activeTab === "templates"}
                    className={`min-h-11 border-b-2 px-3 text-sm font-semibold transition-colors ${activeTab === "templates"
                            ? "border-accent text-accent"
                            : "border-transparent text-muted hover:text-foreground"
                        }`}
                >
                    Mallar ({templateCount})
                </button>
            </div>

            {activeTab === "recipes" && (
                <Card className="!rounded-[20px] !p-4 sm:!p-5">
                    <div className="flex flex-col gap-4">
                        {/* Sökning */}
                        <div>
                            <label
                                htmlFor="recipe-search"
                                className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-accent"
                            >
                                Sök
                            </label>

                            <div className="relative w-full lg:max-w-[460px]">
                                <Search
                                    size={18}
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                                    aria-hidden="true"
                                />

                                <input
                                    id="recipe-search"
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        onSearchChange(event.target.value)
                                    }
                                    placeholder="Receptnamn eller doft"
                                    className="min-h-12 w-full rounded-xl border border-border bg-background py-2.5 pl-11 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20"
                                />
                            </div>
                        </div>

                        {/* Statusfilter */}
                        <div>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                Status
                            </span>

                            <div
                                role="group"
                                aria-label="Filtrera på status"
                                className="grid w-full grid-cols-2 gap-1.5 rounded-[14px] border border-[#E6D3B4] bg-[#EFE4D2] p-1.5 sm:inline-flex sm:w-fit sm:flex-wrap"
                            >
                                {STATUS_FILTERS.map((filter) => {
                                    const isActive =
                                        statusFilter === filter.value

                                    return (
                                        <button
                                            key={filter.value}
                                            type="button"
                                            aria-pressed={isActive}
                                            onClick={() =>
                                                onStatusFilterChange(
                                                    filter.value
                                                )
                                            }
                                            className={`flex min-h-10 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 text-sm font-semibold text-[#342D26] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:shrink-0 ${isActive
                                                    ? "border-[#C8A97E] bg-[#D9BE95]"
                                                    : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                                                }`}
                                        >
                                            <span>{filter.label}</span>
                                            <span className="shrink-0 font-medium text-[#6B625A]">
                                                ({counts[filter.value]})
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Visa och sortera */}
                        <div className="flex flex-col gap-4 border-t border-border pt-4 lg:flex-row lg:items-end lg:justify-between">
                            <div className="flex min-w-0 flex-col gap-2">
                                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                    Visa
                                </span>

                                <SegmentedControl
                                    value={showingArchived ? "archived" : "active"}
                                    onChange={(value) => {
                                        if (
                                            (value === "archived") !==
                                            showingArchived
                                        ) {
                                            onArchiveToggle()
                                        }
                                    }}
                                    options={archiveOptions}
                                    ariaLabel="Visa aktiva eller arkiverade recept"
                                />
                            </div>

                            <div className="flex min-w-0 flex-col gap-2 lg:w-[240px]">
                                <label
                                    htmlFor="recipe-sort"
                                    className="text-xs font-semibold uppercase tracking-[0.08em] text-accent"
                                >
                                    Sortera
                                </label>

                                <div className="relative">
                                    <select
                                        id="recipe-sort"
                                        value={sort}
                                        onChange={(event) =>
                                            onSortChange(
                                                event.target.value as RecipeSort
                                            )
                                        }
                                        className="min-h-11 w-full appearance-none rounded-xl border border-border bg-surface px-3 py-2 pr-10 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                                    >
                                        <option value="updated">
                                            Senast uppdaterade
                                        </option>
                                        <option value="created">
                                            Senast skapade
                                        </option>
                                        <option value="alphabetical">
                                            Alfabetisk
                                        </option>
                                    </select>

                                    <ChevronDown
                                        size={18}
                                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-accent"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    )
}

export default RecipeFilters