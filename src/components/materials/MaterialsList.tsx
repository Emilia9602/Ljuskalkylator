import Card from "../ui/Card"
import type { MaterialListItem } from "./MaterialInfo"
import type { MaterialView } from "./MaterialsFilters"
import { formatMoney } from "../../utils/formatters/recipeDetailsFormatters"
import EmptyState from "./materials-list/EmptyState"
import DesktopTable from "./materials-list/DesktopTable"
import MobileMaterialRow from "./materials-list/MobileMaterialRow"
import DesktopLoadingRows from "./materials-list/DesktopLoadingRows"
import MobileLoadingRows from "./materials-list/MobileLoadingRows"

interface MaterialsListProps {
    materials: MaterialListItem[]
    view: MaterialView
    hasFilters: boolean
    isLoading?: boolean
    onEdit: (material: MaterialListItem) => void
    onAdd: () => void
    onClearFilters: () => void
    onShowActive?: () => void
}

function formatPrice(value: number | null): string {
    if (value === null) return "Saknas"

    return formatMoney(value)
}

function getUnitLabel(unit: MaterialListItem["purchaseUnit"]): string {
    switch (unit) {
        case "g":
            return "g"
        case "ml":
            return "ml"
        case "pcs":
            return "st"
        default:
            return ""
    }
}

function formatQuantity(material: MaterialListItem): string {
    if (
        material.purchaseQuantity === null ||
        material.purchaseQuantity <= 0
    ) {
        return "mängd saknas"
    }

    const quantity = material.purchaseQuantity.toLocaleString("sv-SE")
    const unit = getUnitLabel(material.purchaseUnit)

    return unit ? `för ${quantity} ${unit}` : `för ${quantity}`
}

function getUnitCost(material: MaterialListItem): number | null {
    if (
        material.purchasePrice === null ||
        material.purchaseQuantity === null ||
        material.purchaseQuantity <= 0
    ) {
        return null
    }

    return material.purchasePrice / material.purchaseQuantity
}

function formatUnitCost(material: MaterialListItem): string {
    const cost = getUnitCost(material)

    if (cost === null) return "–"

    const unit = getUnitLabel(material.purchaseUnit)
    const decimals = cost < 1 ? 3 : 2

    const formattedCost = cost.toLocaleString("sv-SE", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    })

    return unit
        ? `${formattedCost}\u00A0kr/${unit}`
        : `${formattedCost}\u00A0kr`
}

function MaterialsList({
    materials,
    view,
    hasFilters,
    isLoading = false,
    onEdit,
    onAdd,
    onClearFilters,
    onShowActive,
}: MaterialsListProps) {
    if (isLoading) {
        return (
            <Card className="overflow-hidden !p-0">
                <DesktopLoadingRows />
                <MobileLoadingRows />
            </Card>
        )
    }

    if (materials.length === 0) {
        return (
            <Card className="overflow-hidden !p-0">
                <EmptyState
                    view={view}
                    hasFilters={hasFilters}
                    onAdd={onAdd}
                    onClearFilters={onClearFilters}
                    onShowActive={onShowActive}
                />
            </Card>
        )
    }

    return (
        <Card className="overflow-hidden !p-0">
            <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                <h2 className="text-base font-semibold text-foreground">
                    {view === "active"
                        ? "Aktiva material"
                        : "Arkiverade material"}
                </h2>

                <span className="shrink-0 text-sm tabular-nums text-muted">
                    {materials.length} material
                </span>
            </div>

            <DesktopTable
                materials={materials}
                onEdit={onEdit}
                formatPrice={formatPrice}
                formatQuantity={formatQuantity}
                formatUnitCost={formatUnitCost}
                getUnitCost={getUnitCost}
            />

            <div className="sm:hidden">
                <div className="flex items-center justify-between border-b border-border bg-row-hover px-4 py-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                        Material
                    </span>

                    <span className="mr-7 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                        Per enhet
                    </span>
                </div>

                <ul>
                    {materials.map((material) => (
                        <MobileMaterialRow
                            key={material.id}
                            material={material}
                            onEdit={onEdit}
                            formatPrice={formatPrice}
                            formatUnitCost={formatUnitCost}
                            getUnitCost={getUnitCost}
                            getUnitLabel={getUnitLabel}
                        />
                    ))}
                </ul>
            </div>

            <div className="hidden border-t border-row-border px-5 py-3 text-xs text-muted sm:block">
                Klicka på en rad för att öppna och redigera materialet.
            </div>

            <div className="border-t border-row-border px-4 py-3 text-xs text-muted sm:hidden">
                Tryck på ett material för att öppna och redigera det.
            </div>
        </Card>
    )
}

export default MaterialsList
