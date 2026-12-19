import type { ReactNode } from "react"
import { CircleAlert } from "lucide-react"
import type {
    MaterialType,
    PurchaseUnit,
} from "../../types/material.types"

export type MaterialListItem = {
    id: string
    name: string
    type: MaterialType
    purchasePrice: number | null
    purchaseQuantity: number | null
    purchaseUnit: PurchaseUnit | null
    density: number | null
    containerVolume: number | null
    isArchived: boolean
}

type MaterialTypeInfo = {
    value: MaterialType
    label: string
    badgeClass: string
    dotClass: string
}

export const MATERIAL_TYPES: MaterialTypeInfo[] = [
    {
        value: "wax",
        label: "Vax",
        badgeClass: "bg-[#F1E3C6] text-[#6B4E1F]",
        dotClass: "bg-[#6B4E1F]",
    },
    {
        value: "fragrance",
        label: "Doftolja",
        badgeClass: "bg-[#ECDFE4] text-[#6A4552]",
        dotClass: "bg-[#6A4552]",
    },
    {
        value: "dye",
        label: "Färgämne",
        badgeClass: "bg-[#F3DED4] text-[#7A4535]",
        dotClass: "bg-[#7A4535]",
    },
    {
        value: "wick",
        label: "Veke",
        badgeClass: "bg-[#E3E1F0] text-[#45426B]",
        dotClass: "bg-[#45426B]",
    },
    {
        value: "container",
        label: "Behållare",
        badgeClass: "bg-[#DCE4E8] text-[#3D5560]",
        dotClass: "bg-[#3D5560]",
    },
]

export type MissingInfoKey =
    | "price"
    | "quantity"
    | "density"
    | "volume"

export type MissingInfoItem = {
    key: MissingInfoKey
    shortLabel: string
    fullLabel: string
}

const MISSING_INFO_LABELS: Record<MissingInfoKey, MissingInfoItem> = {
    price: {
        key: "price",
        shortLabel: "pris",
        fullLabel: "inköpspris",
    },
    quantity: {
        key: "quantity",
        shortLabel: "mängd",
        fullLabel: "inköpt mängd",
    },
    density: {
        key: "density",
        shortLabel: "densitet",
        fullLabel: "densitet",
    },
    volume: {
        key: "volume",
        shortLabel: "volym",
        fullLabel: "behållarvolym",
    },
}

export function getMaterialType(type: string) {
    return MATERIAL_TYPES.find((item) => item.value === type)
}

export function getMissingInfo(
    material: MaterialListItem
): MissingInfoItem[] {
    const missing: MissingInfoItem[] = []

    if (material.purchasePrice === null) {
        missing.push(MISSING_INFO_LABELS.price)
    }

    if (
        material.purchaseQuantity === null ||
        material.purchaseQuantity <= 0
    ) {
        missing.push(MISSING_INFO_LABELS.quantity)
    }

    if (
        ["wax", "fragrance", "dye"].includes(material.type) &&
        (material.density === null || material.density <= 0)
    ) {
        missing.push(MISSING_INFO_LABELS.density)
    }

    if (
        material.type === "container" &&
        (material.containerVolume === null ||
            material.containerVolume <= 0)
    ) {
        missing.push(MISSING_INFO_LABELS.volume)
    }

    return missing
}

function joinSwedishList(items: string[]): string {
    if (items.length === 0) return ""
    if (items.length === 1) return items[0]
    if (items.length === 2) return `${items[0]} och ${items[1]}`

    return `${items.slice(0, -1).join(", ")} och ${items[items.length - 1]}`
}

export function getMissingInfoShortText(
    missing: MissingInfoItem[]
): string {
    return joinSwedishList(missing.map((item) => item.shortLabel))
}

export function getMissingInfoFullText(
    missing: MissingInfoItem[]
): string {
    return joinSwedishList(missing.map((item) => item.fullLabel))
}

type MaterialTypeBadgeProps = {
    type: string
}

export function MaterialTypeBadge({ type }: MaterialTypeBadgeProps) {
    const materialType = getMaterialType(type)

    if (!materialType) {
        return (
            <span className="inline-flex rounded-full bg-icon-default-bg px-3 py-1 text-xs font-semibold text-muted">
                {type}
            </span>
        )
    }

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${materialType.badgeClass}`}
        >
            <span
                className={`h-2 w-2 shrink-0 rounded-full ${materialType.dotClass}`}
                aria-hidden="true"
            />
            {materialType.label}
        </span>
    )
}

type MissingInfoLineProps = {
    missing: MissingInfoItem[]
    isArchived?: boolean
}

export function MissingInfoLine({
    missing,
    isArchived = false,
}: MissingInfoLineProps) {
    if (missing.length === 0) return null

    const text = `Saknar ${getMissingInfoShortText(missing)}`

    return (
        <div
            className={`mt-1 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium ${isArchived ? "text-muted" : "text-[#8A5248]"
                }`}
            title={text}
        >
            <CircleAlert
                size={13}
                strokeWidth={2}
                className="shrink-0"
                aria-hidden="true"
            />
            <span className="sr-only">{text}</span>
            <span className="min-w-0 truncate" aria-hidden="true">
                {text}
            </span>
        </div>
    )
}

type InfoBannerProps = {
    children: ReactNode
    variant?: "info" | "warning"
    className?: string
}

export function InfoBanner({
    children,
    variant = "info",
    className = "",
}: InfoBannerProps) {
    const styles =
        variant === "warning"
            ? "border-[#E3C3BB] bg-[#F8ECE8] text-[#7A4A41]"
            : "border-border bg-icon-default-bg text-[#5C4630]"

    return (
        <div
            className={`flex items-start gap-3 rounded-[14px] border px-3.5 py-3 text-[13px] leading-relaxed ${styles} ${className}`}
        >
            {children}
        </div>
    )
}
