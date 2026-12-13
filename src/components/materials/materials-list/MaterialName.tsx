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

export default MaterialName