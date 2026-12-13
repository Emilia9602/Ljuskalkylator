import {
    Archive,
    ChevronRight,
    CircleAlert,
    PackageOpen,
    Plus,
    Search,
    Pencil,
} from "lucide-react"
import Button from "../ui/Button"
import Card from "../ui/Card"
import {
    getMissingInfo,
    getMissingInfoFullText,
    getMaterialType,
    MissingInfoLine,
    MaterialTypeBadge,
    type MaterialListItem,
} from "./MaterialInfo"
import type { MaterialView } from "./MaterialsFilters"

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

    return `${value.toLocaleString("sv-SE", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })} kr`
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

    return unit ? `${formattedCost} kr/${unit}` : `${formattedCost} kr`
}

function getMaterialDetail(material: MaterialListItem): string | null {
    if (
        ["wax", "fragrance", "dye"].includes(material.type) &&
        material.density !== null
    ) {
        return `Densitet ${material.density.toLocaleString("sv-SE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} g/ml`
    }

    if (
        material.type === "container" &&
        material.containerVolume !== null
    ) {
        return `Volym ${material.containerVolume.toLocaleString("sv-SE")} ml`
    }

    return null
}

function EmptyState({
    view,
    hasFilters,
    onAdd,
    onClearFilters,
    onShowActive,
}: {
    view: MaterialView
    hasFilters: boolean
    onAdd: () => void
    onClearFilters: () => void
    onShowActive?: () => void
}) {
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

function MaterialName({
    material,
}: {
    material: MaterialListItem
}) {
    const detail = getMaterialDetail(material)
    const missing = getMissingInfo(material)

    return (
        <div className="min-w-0">
            <span
                className={`block truncate text-sm font-semibold ${material.isArchived ? "text-muted" : "text-foreground"
                    }`}
            >
                {material.name}

                {material.isArchived && (
                    <span className="ml-2 inline-flex rounded-full bg-icon-default-bg px-2 py-0.5 text-[10px] font-semibold text-muted">
                        Arkiverat
                    </span>
                )}
            </span>

            {detail && (
                <span className="mt-0.5 block text-xs text-muted">
                    {detail}
                </span>
            )}

            <MissingInfoLine
                missing={missing}
                isArchived={material.isArchived}
            />
        </div>
    )
}

function DesktopTable({
    materials,
    onEdit,
}: {
    materials: MaterialListItem[]
    onEdit: (material: MaterialListItem) => void
}) {
    return (
        <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="bg-row-hover">
                    <tr>
                        {[
                            "Materialnamn",
                            "Materialtyp",
                            "Inköpspris inkl. moms",
                            "Kostnad per enhet",
                            "Redigera",
                        ].map((heading, index) => (
                            <th
                                key={heading}
                                scope="col"
                                className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-accent ${index === 2 || index === 3
                                    ? "text-right"
                                    : ""
                                    } ${index === 4 ? "text-center" : ""}`}
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {materials.map((material) => (
                        <tr
                            key={material.id}
                            tabIndex={0}
                            aria-label={`Öppna ${material.name}`}
                            onClick={() => onEdit(material)}
                            onKeyDown={(event) => {
                                if (
                                    event.key === "Enter" ||
                                    event.key === " "
                                ) {
                                    event.preventDefault()
                                    onEdit(material)
                                }
                            }}
                            className="cursor-pointer border-b border-row-border last:border-b-0 hover:bg-row-hover focus-visible:bg-row-hover focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
                        >
                            <td className="max-w-[280px] px-4 py-3.5 align-middle">
                                <MaterialName material={material} />
                            </td>

                            <td className="px-4 py-3.5 align-middle">
                                <MaterialTypeBadge type={material.type} />
                            </td>

                            <td className="px-4 py-3.5 text-right align-middle tabular-nums">
                                {material.purchasePrice === null ? (
                                    <span className="text-sm font-semibold text-danger">
                                        Saknas
                                    </span>
                                ) : (
                                    <span
                                        className={`text-sm ${material.isArchived
                                            ? "text-muted"
                                            : "font-medium text-foreground"
                                            }`}
                                    >
                                        {formatPrice(material.purchasePrice)}
                                    </span>
                                )}

                                <span
                                    className={`mt-0.5 block text-[11px] ${material.purchaseQuantity === null ||
                                        material.purchaseQuantity <= 0
                                        ? "text-danger"
                                        : "text-muted"
                                        }`}
                                >
                                    {formatQuantity(material)}
                                </span>
                            </td>

                            <td className="px-4 py-3.5 text-right align-middle">
                                <span
                                    className={`text-[13px] tabular-nums ${getUnitCost(material) === null
                                        ? "font-normal text-muted"
                                        : "font-semibold text-foreground"
                                        }`}
                                >
                                    {formatUnitCost(material)}
                                </span>
                            </td>

                            <td className="px-4 py-3.5 text-center align-middle">
                                <button
                                    type="button"
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        onEdit(material)
                                    }}
                                    aria-label={`Redigera ${material.name}`}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-accent transition-colors hover:bg-icon-default-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    <Pencil size={17} aria-hidden="true" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function MobileMaterialRow({
    material,
    onEdit,
}: {
    material: MaterialListItem
    onEdit: (material: MaterialListItem) => void
}) {
    const materialType = getMaterialType(material.type)
    const missing = getMissingInfo(material)
    const unitCost = getUnitCost(material)
    const hasQuantity =
        material.purchaseQuantity !== null &&
        material.purchaseQuantity > 0

    return (
        <li className="border-b border-row-border last:border-b-0">
            <button
                type="button"
                onClick={() => onEdit(material)}
                aria-label={`Redigera ${material.name}`}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-2.5 px-4 py-3.5 text-left transition-colors hover:bg-row-hover active:bg-row-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
            >
                <span className="flex min-w-0 flex-col gap-1">
                    <span
                        title={material.name}
                        className={`line-clamp-2 break-words text-sm font-semibold leading-[1.3] ${material.isArchived
                            ? "text-muted"
                            : "text-foreground"
                            }`}
                    >
                        {material.name}

                        {material.isArchived && (
                            <span className="ml-2 inline-flex whitespace-nowrap rounded-full bg-icon-default-bg px-2 py-0.5 text-[11px] font-semibold text-muted">
                                Arkiverat
                            </span>
                        )}
                    </span>

                    <span className="flex min-w-0 flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted">
                        {materialType && (
                            <span className="inline-flex shrink-0 items-center whitespace-nowrap">
                                <span
                                    className={`mr-[5px] h-2 w-2 shrink-0 rounded-full ${materialType.dotClass}`}
                                    aria-hidden="true"
                                />
                                {materialType.label}
                            </span>
                        )}

                        <span className="whitespace-nowrap">
                            {material.purchasePrice === null ? (
                                <span className="text-danger">
                                    Pris saknas
                                </span>
                            ) : (
                                <>
                                    <span
                                        className={
                                            material.isArchived
                                                ? "text-muted"
                                                : "text-foreground"
                                        }
                                    >
                                        {formatPrice(material.purchasePrice)}
                                    </span>

                                    {hasQuantity && (
                                        <span className="text-muted">
                                            {" "}
                                            för{" "}
                                            {material.purchaseQuantity!.toLocaleString(
                                                "sv-SE"
                                            )}{" "}
                                            {getUnitLabel(material.purchaseUnit)}
                                        </span>
                                    )}

                                    {!hasQuantity && (
                                        <>
                                            <span className="text-muted">
                                                {" "}·{" "}
                                            </span>
                                            <span className="text-danger">
                                                mängd saknas
                                            </span>
                                        </>
                                    )}
                                </>
                            )}
                        </span>
                    </span>

                    {missing.length > 0 && (
                        <span
                            className={`flex items-center gap-[5px] text-xs font-medium leading-none ${material.isArchived
                                    ? "text-muted"
                                    : "text-[#8A5248]"
                                }`}
                        >
                            <CircleAlert
                                size={12}
                                strokeWidth={2}
                                className="block shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                Saknar {getMissingInfoFullText(missing)}
                            </span>
                        </span>
                    )}
                </span>

                <span
                    className={`whitespace-nowrap text-right text-[13px] font-semibold leading-[1.3] tabular-nums ${unitCost === null
                        ? "font-normal text-muted"
                        : material.isArchived
                            ? "text-muted"
                            : "text-foreground"
                        }`}
                >
                    {formatUnitCost(material)}
                </span>

                <ChevronRight
                    size={18}
                    className="mt-0.5 text-accent"
                    aria-hidden="true"
                />
            </button>
        </li>
    )
}

function DesktopLoadingRows() {
    const headings = [
        "Materialnamn",
        "Materialtyp",
        "Inköpspris inkl. moms",
        "Kostnad per enhet",
        "Redigera",
    ]

    return (
        <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="bg-row-hover">
                    <tr>
                        {headings.map((heading, index) => (
                            <th
                                key={heading}
                                scope="col"
                                className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-accent ${index === 2 || index === 3
                                    ? "text-right"
                                    : ""
                                    } ${index === 4 ? "text-center" : ""}`}
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {Array.from({ length: 6 }).map((_, index) => (
                        <tr
                            key={index}
                            className="border-b border-row-border last:border-b-0"
                        >
                            <td className="px-4 py-4">
                                <div className="flex flex-col gap-2">
                                    <div className="h-4 w-36 animate-pulse rounded bg-icon-default-bg" />
                                    <div className="h-3 w-24 animate-pulse rounded bg-icon-default-bg" />
                                </div>
                            </td>

                            <td className="px-4 py-4">
                                <div className="h-6 w-20 animate-pulse rounded-full bg-icon-default-bg" />
                            </td>

                            <td className="px-4 py-4">
                                <div className="ml-auto flex w-fit flex-col items-end gap-2">
                                    <div className="h-4 w-16 animate-pulse rounded bg-icon-default-bg" />
                                    <div className="h-3 w-12 animate-pulse rounded bg-icon-default-bg" />
                                </div>
                            </td>

                            <td className="px-4 py-4">
                                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-icon-default-bg" />
                            </td>

                            <td className="px-4 py-4">
                                <div className="mx-auto h-10 w-10 animate-pulse rounded-xl bg-icon-default-bg" />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function MobileLoadingRows() {
    return (
        <div className="sm:hidden" aria-label="Laddar material">
            <div className="flex items-center justify-between border-b border-border bg-row-hover px-4 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                    Material
                </span>

                <span className="mr-7 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                    Per enhet
                </span>
            </div>

            <ul>
                {Array.from({ length: 6 }).map((_, index) => (
                    <li
                        key={index}
                        className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-2.5 border-b border-row-border px-4 py-3.5 last:border-b-0"
                    >
                        <div className="flex flex-col gap-2">
                            <div className="h-5 w-3/4 animate-pulse rounded bg-icon-default-bg" />
                            <div className="h-3.5 w-1/2 animate-pulse rounded bg-icon-default-bg" />
                        </div>

                        <div className="mt-1 h-4 w-12 animate-pulse rounded bg-icon-default-bg" />

                        <div className="mt-0.5 h-[18px] w-[18px] animate-pulse rounded bg-icon-default-bg" />
                    </li>
                ))}
            </ul>
        </div>
    )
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

            <DesktopTable materials={materials} onEdit={onEdit} />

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
