import {
    getMissingInfo,
    MissingInfoLine,
    type MaterialListItem,
} from "../MaterialInfo"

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

interface MaterialNameProps {
    material: MaterialListItem
}

function MaterialName({ material }: MaterialNameProps) {
    const detail = getMaterialDetail(material)
    const missing = getMissingInfo(material)

    return (
        <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span
                    className={`min-w-0 truncate text-sm font-semibold ${material.isArchived ? "text-muted" : "text-foreground"
                        }`}
                >
                    {material.name}
                </span>

                {material.isArchived && (
                    <span className="inline-flex shrink-0 rounded-full bg-icon-default-bg px-2 py-0.5 text-[10px] font-semibold text-muted">
                        Arkiverat
                    </span>
                )}
            </div>

            {detail && (
                <span className="mt-1 block text-xs text-muted">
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

export default MaterialName
