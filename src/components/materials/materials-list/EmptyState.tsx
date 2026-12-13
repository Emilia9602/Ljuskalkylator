import { Archive, PackageOpen, Plus, Search } from "lucide-react"
import Button from "../../ui/Button"
import type { MaterialView } from "../MaterialsFilters"

interface EmptyStateProps {
    view: MaterialView
    hasFilters: boolean
    onAdd: () => void
    onClearFilters: () => void
    onShowActive?: () => void
}

function EmptyState({
    view,
    hasFilters,
    onAdd,
    onClearFilters,
    onShowActive,
}: EmptyStateProps) {
    if (hasFilters) {
        return (
            <div className="flex flex-col items-center px-6 py-12 text-center sm:py-14">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[20px] bg-icon-default-bg">
                    <Search
                        size={27}
                        className="text-accent"
                        aria-hidden="true"
                    />
                </div>

                <h2 className="mb-2 text-xl font-semibold text-foreground">
                    Inga material hittades
                </h2>

                <p className="mb-5 max-w-[420px] text-[15px] leading-relaxed text-muted">
                    Prova ett annat namn eller en annan materialtyp.
                </p>

                <Button variant="secondary" onClick={onClearFilters}>
                    Visa alla materialtyper
                </Button>
            </div>
        )
    }

    if (view === "archived") {
        return (
            <div className="flex flex-col items-center px-6 py-12 text-center sm:py-14">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[20px] bg-icon-default-bg">
                    <Archive
                        size={27}
                        className="text-accent"
                        aria-hidden="true"
                    />
                </div>

                <h2 className="mb-2 text-xl font-semibold text-foreground">
                    Inga arkiverade material
                </h2>

                <p className="mb-5 max-w-[420px] text-[15px] leading-relaxed text-muted">
                    Material som används i recept arkiveras i stället för att
                    raderas. De hamnar här och kan återaktiveras.
                </p>

                {onShowActive && (
                    <Button variant="secondary" onClick={onShowActive}>
                        Visa aktiva material
                    </Button>
                )}
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center px-6 py-12 text-center sm:py-14">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[20px] bg-icon-default-bg">
                <PackageOpen
                    size={27}
                    className="text-accent"
                    aria-hidden="true"
                />
            </div>

            <h2 className="mb-2 text-xl font-semibold text-foreground">
                Inga material ännu
            </h2>

            <p className="mb-5 max-w-[420px] text-[15px] leading-relaxed text-muted">
                Lägg till vax, doftoljor, färgämnen, vekar och behållare för
                att kunna använda dem i dina recept.
            </p>

            <Button onClick={onAdd}>
                <Plus size={17} className="mr-2 inline" aria-hidden="true" />
                Lägg till material
            </Button>
        </div>
    )
}

export default EmptyState