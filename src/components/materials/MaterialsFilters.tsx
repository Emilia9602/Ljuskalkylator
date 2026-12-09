import { useState } from "react"
import { Check, ChevronDown, Search } from "lucide-react"
import Card from "../ui/Card"
import SegmentedControl from "../ui/SegmentedControl"
import { MATERIAL_TYPES } from "./MaterialInfo"
import type { MaterialType } from "../../types/material.types"

export type MaterialView = "active" | "archived"
export type SortOption = "name" | "type" | "highest" | "lowest"

interface MaterialsFiltersProps {
    search: string
    onSearchChange: (value: string) => void
    selectedType: MaterialType | "all"
    onTypeChange: (value: MaterialType | "all") => void
    view: MaterialView
    onViewChange: (value: MaterialView) => void
    activeCount: number
    archivedCount: number
    sort: SortOption
    onSortChange: (value: SortOption) => void
    typeCounts: Record<MaterialType, number>
}

const VIEW_OPTIONS: { value: MaterialView; label: string }[] = [
    { value: "active", label: "Aktiva" },
    { value: "archived", label: "Arkiverade" },
]

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: "name", label: "Namn (A–Ö)" },
    { value: "type", label: "Materialtyp" },
    { value: "highest", label: "Högst kostnad per enhet" },
    { value: "lowest", label: "Lägst kostnad per enhet" },
]

function MaterialsFilters({
    search,
    onSearchChange,
    selectedType,
    onTypeChange,
    view,
    onViewChange,
    activeCount,
    archivedCount,
    sort,
    onSortChange,
    typeCounts,
}: MaterialsFiltersProps) {
    const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false)

    const viewOptions = VIEW_OPTIONS.map((option) => ({
        ...option,
        label:
            option.value === "active"
                ? `${option.label} (${activeCount})`
                : `${option.label} (${archivedCount})`,
    }))

    const totalTypeCount = Object.values(typeCounts).reduce(
        (total, count) => total + count,
        0
    )

    const selectedTypeInfo = MATERIAL_TYPES.find(
        (type) => type.value === selectedType
    )

    const selectedTypeLabel =
        selectedType === "all"
            ? "Alla materialtyper"
            : selectedTypeInfo?.label ?? "Alla materialtyper"

    const selectedTypeCount =
        selectedType === "all"
            ? totalTypeCount
            : typeCounts[selectedType]

    const handleTypeChange = (type: MaterialType | "all") => {
        onTypeChange(type)
        setIsTypeMenuOpen(false)
    }

    return (
        <Card className="!rounded-[20px] !p-4">
            <div className="flex flex-col gap-4">
                {/* Sökning */}
                <div>
                    <label
                        htmlFor="material-search"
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
                            id="material-search"
                            type="search"
                            value={search}
                            onChange={(event) =>
                                onSearchChange(event.target.value)
                            }
                            placeholder="Materialnamn"
                            className="min-h-12 w-full rounded-xl border border-border bg-background py-2.5 pl-11 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20"
                        />
                    </div>
                </div>

                {/* Materialtyp – mobil */}
                <div className="relative lg:hidden">
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Materialtyp
                    </label>

                    <button
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={isTypeMenuOpen}
                        aria-controls="material-type-options"
                        onClick={() =>
                            setIsTypeMenuOpen((open) => !open)
                        }
                        onKeyDown={(event) => {
                            if (event.key === "Escape") {
                                setIsTypeMenuOpen(false)
                            }
                        }}
                        className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border bg-background px-3.5 py-2.5 text-left text-[15px] text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selectedType !== "all"
                            ? "border-accent"
                            : "border-border"
                            }`}
                    >
                        <span className="flex min-w-0 items-center gap-2">
                            {selectedTypeInfo && (
                                <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${selectedTypeInfo.dotClass}`}
                                    aria-hidden="true"
                                />
                            )}

                            <span className="truncate">
                                {selectedTypeLabel} ({selectedTypeCount})
                            </span>
                        </span>

                        <ChevronDown
                            size={19}
                            className={`shrink-0 text-accent transition-transform ${isTypeMenuOpen ? "rotate-180" : ""
                                }`}
                            aria-hidden="true"
                        />
                    </button>

                    {isTypeMenuOpen && (
                        <div
                            id="material-type-options"
                            role="listbox"
                            aria-label="Välj materialtyp"
                            className="absolute left-0 right-0 top-full z-30 mt-1.5 rounded-[14px] border border-border bg-surface p-1.5 shadow-[0_10px_30px_rgba(52,45,38,0.18)]"
                        >
                            <button
                                type="button"
                                role="option"
                                aria-selected={selectedType === "all"}
                                onClick={() => handleTypeChange("all")}
                                className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-[10px] px-3 text-left text-[15px] text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-accent ${selectedType === "all"
                                    ? "bg-icon-default-bg"
                                    : "hover:bg-row-hover"
                                    }`}
                            >
                                <span>Alla materialtyper</span>

                                <span className="flex shrink-0 items-center gap-2 text-[13px] text-muted">
                                    ({totalTypeCount})
                                    {selectedType === "all" && (
                                        <Check
                                            size={16}
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>
                            </button>

                            {MATERIAL_TYPES.map((type) => (
                                <button
                                    key={type.value}
                                    type="button"
                                    role="option"
                                    aria-selected={
                                        selectedType === type.value
                                    }
                                    onClick={() =>
                                        handleTypeChange(type.value)
                                    }
                                    className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-[10px] px-3 text-left text-[15px] text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-accent ${selectedType === type.value
                                        ? "bg-icon-default-bg"
                                        : "hover:bg-row-hover"
                                        }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <span
                                            className={`h-2 w-2 shrink-0 rounded-full ${type.dotClass}`}
                                            aria-hidden="true"
                                        />
                                        {type.label}
                                    </span>

                                    <span className="flex shrink-0 items-center gap-2 text-[13px] text-muted">
                                        ({typeCounts[type.value]})
                                        {selectedType === type.value && (
                                            <Check
                                                size={16}
                                                aria-hidden="true"
                                            />
                                        )}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Materialtyp – dator */}
                <div className="hidden lg:block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Materialtyp
                    </span>

                    <div
                        role="group"
                        aria-label="Filtrera på materialtyp"
                        className="inline-flex max-w-full flex-wrap gap-1.5 rounded-[14px] border border-border bg-icon-default-bg p-1.5"
                    >
                        <button
                            type="button"
                            onClick={() => onTypeChange("all")}
                            aria-pressed={selectedType === "all"}
                            className={`min-h-11 whitespace-nowrap rounded-[10px] border px-3.5 py-2 text-sm font-semibold text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selectedType === "all"
                                ? "border-[#C8A97E] bg-accent-light"
                                : "border-[#EADBC2] bg-[#F8F4EC] hover:border-accent-light hover:bg-surface"
                                }`}
                        >
                            Alla{" "}
                            <span className="font-medium text-muted">
                                ({totalTypeCount})
                            </span>
                        </button>

                        {MATERIAL_TYPES.map((type) => {
                            const isSelected =
                                selectedType === type.value

                            return (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() =>
                                        onTypeChange(type.value)
                                    }
                                    aria-pressed={isSelected}
                                    className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 py-2 text-sm font-semibold text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isSelected
                                        ? "border-[#C8A97E] bg-accent-light"
                                        : "border-[#EADBC2] bg-[#F8F4EC] hover:border-accent-light hover:bg-surface"
                                        }`}
                                >
                                    <span
                                        className={`h-2 w-2 shrink-0 rounded-full ${type.dotClass}`}
                                        aria-hidden="true"
                                    />
                                    {type.label}
                                    <span className="font-medium text-muted">
                                        ({typeCounts[type.value]})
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
                            value={view}
                            onChange={onViewChange}
                            options={viewOptions}
                            ariaLabel="Visa aktiva eller arkiverade material"
                        />
                    </div>

                    <div className="flex min-w-0 flex-col gap-2 lg:w-[240px]">
                        <label
                            htmlFor="material-sort"
                            className="text-xs font-semibold uppercase tracking-[0.08em] text-accent"
                        >
                            Sortera
                        </label>

                        <div className="relative">
                            <select
                                id="material-sort"
                                value={sort}
                                onChange={(event) =>
                                    onSortChange(
                                        event.target.value as SortOption
                                    )
                                }
                                className="min-h-11 w-full appearance-none rounded-xl border border-border bg-surface px-3 py-2 pr-10 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                            >
                                {SORT_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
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
    )
}

export default MaterialsFilters
