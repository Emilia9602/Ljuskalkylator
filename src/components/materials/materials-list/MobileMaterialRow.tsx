import { ChevronRight, CircleAlert } from "lucide-react"
import {
    getMaterialType,
    getMissingInfo,
    getMissingInfoFullText,
    type MaterialListItem,
} from "../MaterialInfo"

interface MobileMaterialRowProps {
    material: MaterialListItem
    onEdit: (material: MaterialListItem) => void
    formatPrice: (value: number | null) => string
    formatUnitCost: (material: MaterialListItem) => string
    getUnitCost: (material: MaterialListItem) => number | null
    getUnitLabel: (unit: MaterialListItem["purchaseUnit"]) => string
}

function MobileMaterialRow({
    material,
    onEdit,
    formatPrice,
    formatUnitCost,
    getUnitCost,
    getUnitLabel,
}: MobileMaterialRowProps) {
    const materialType = getMaterialType(material.type)
    const missing = getMissingInfo(material)
    const unitCost = getUnitCost(material)
    const purchaseQuantity = material.purchaseQuantity
    const hasQuantity =
        purchaseQuantity !== null && purchaseQuantity > 0

    return (
        <li className="border-b border-row-border last:border-b-0">
            <button
                type="button"
                onClick={() => onEdit(material)}
                aria-label={`Redigera ${material.name}`}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-2.5 px-4 py-3.5 text-left transition-colors hover:bg-row-hover active:bg-row-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
            >
                <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span
                            title={material.name}
                            className={`min-w-0 text-sm font-semibold leading-[1.3] ${material.isArchived
                                ? "text-muted"
                                : "text-foreground"
                                }`}
                        >
                            {material.name}
                        </span>

                        {material.isArchived && (
                            <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-icon-default-bg px-2 py-0.5 text-[11px] font-semibold text-muted">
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

                                    {hasQuantity && purchaseQuantity !== null && (
                                        <span className="text-muted">
                                            {" "}
                                            för{" "}
                                            {purchaseQuantity.toLocaleString(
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
                                : "text-danger"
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

export default MobileMaterialRow
