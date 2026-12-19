import { Pencil } from "lucide-react"
import {
    MaterialTypeBadge,
    type MaterialListItem,
} from "../MaterialInfo"
import MaterialName from "./MaterialName"

interface DesktopTableProps {
    materials: MaterialListItem[]
    onEdit: (material: MaterialListItem) => void
}

interface MaterialTableRowProps {
    material: MaterialListItem
    onEdit: (material: MaterialListItem) => void
    formatPrice: (value: number | null) => string
    formatQuantity: (material: MaterialListItem) => string
    formatUnitCost: (material: MaterialListItem) => string
    getUnitCost: (material: MaterialListItem) => number | null
}

function MaterialTableRow({
    material,
    onEdit,
    formatPrice,
    formatQuantity,
    formatUnitCost,
    getUnitCost,
}: MaterialTableRowProps) {
    return (
        <tr
            tabIndex={0}
            aria-label={`Öppna ${material.name}`}
            onClick={() => onEdit(material)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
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
                    onKeyDown={(event) => {
                        event.stopPropagation()
                    }}
                    aria-label={`Redigera ${material.name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-accent transition-colors hover:bg-icon-default-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <Pencil size={17} aria-hidden="true" />
                </button>
            </td>
        </tr>
    )
}

function DesktopTable({
    materials,
    onEdit,
    formatPrice,
    formatQuantity,
    formatUnitCost,
    getUnitCost,
}: DesktopTableProps & {
    formatPrice: (value: number | null) => string
    formatQuantity: (material: MaterialListItem) => string
    formatUnitCost: (material: MaterialListItem) => string
    getUnitCost: (material: MaterialListItem) => number | null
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
                        <MaterialTableRow
                            key={material.id}
                            material={material}
                            onEdit={onEdit}
                            formatPrice={formatPrice}
                            formatQuantity={formatQuantity}
                            formatUnitCost={formatUnitCost}
                            getUnitCost={getUnitCost}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default DesktopTable
