
import RecipeDetailsSection from "./RecipeDetailsSection"
import RecipeInfoItem from "./RecipeInfoItem"
import RecipeInnerCard from "./RecipeInnerCard"
import type {
    RecipeDetailsData,
    RecipePartsSize,
    RecipeStatus,
} from "../../../types/recipe-details.types"
import {
    formatDate,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"

type RecipeInformationSectionProps = {
    recipe: RecipeDetailsData
    sizes: RecipePartsSize[]
    status: RecipeStatus
    isOpen: boolean
    onToggle: () => void
}

const statusLabels: Record<RecipeStatus, string> = {
    utkast: "Utkast",
    ejTestat: "Ej testat",
    godkant: "Godkänt",
}

function RecipeInformationSection({
    recipe,
    sizes,
    status,
    isOpen,
    onToggle,
}: RecipeInformationSectionProps) {
    const statusLabel = statusLabels[status]

    const hasFragrance = Boolean(recipe.fragranceName.trim())

    const fragranceText = hasFragrance
        ? recipe.fragranceAmount > 0
            ? `${recipe.fragranceName} · totalt ${formatNumber(recipe.fragranceAmount)} g`
            : `${recipe.fragranceName} · mängd ej beräknad`
        : "Doftfritt"

    const notes = recipe.notes?.trim() ?? ""

    const summary = [
        statusLabel,
        fragranceText,
        notes ? "anteckningar" : null,
    ]
        .filter(Boolean)
        .join(" · ")

    const templateParts = sizes.flatMap((size) =>
        size.parts
            .filter((part) => part.sourceTemplateName)
            .map((part) => ({
                id: `${size.id}-${part.id}`,
                partName: part.name,
                sizeName: size.name,
                templateName: part.sourceTemplateName!,
            })),
    )

    return (
        <RecipeDetailsSection
            id="recipe-info"
            number={1}
            title="Receptinformation"
            summary={summary}
            isOpen={isOpen}
            onToggle={onToggle}
        >
            {/* Uppgifter */}
            <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2.5 lg:grid-cols-4">
                <RecipeInfoItem
                    label="Status"
                    value={statusLabel}
                />

                <RecipeInfoItem
                    label="Doftolja"
                    value={fragranceText}
                />

                <RecipeInfoItem
                    label="Skapad"
                    value={formatDate(recipe.createdAt)}
                />

                <RecipeInfoItem
                    label="Uppdaterad"
                    value={formatDate(recipe.updatedAt)}
                />
            </dl>

            {/* Mallinformation */}
            {templateParts.length > 0 && (
                <RecipeInnerCard className="flex flex-col gap-3">
                    <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Mall
                    </p>

                    <div className="flex flex-col gap-3">
                        {templateParts.map((part) => (
                            <p
                                key={part.id}
                                className="m-0 text-sm leading-relaxed text-foreground"
                            >
                                {part.partName} i {part.sizeName} bygger på
                                mallen{" "}
                                <strong>
                                    ”{part.templateName}”
                                </strong>
                                . Den har anpassats i receptet, och
                                originalmallen är oförändrad.
                            </p>
                        ))}
                    </div>
                </RecipeInnerCard>
            )}

            {/* Anteckningar */}
            <RecipeInnerCard className="flex flex-col gap-3">
                <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                    Anteckningar
                </p>

                <p
                    className={`m-0 whitespace-pre-line text-[15px] leading-[1.55] ${notes ? "text-foreground" : "text-muted"
                        }`}
                >
                    {notes || "Inga anteckningar."}
                </p>
            </RecipeInnerCard>
        </RecipeDetailsSection>
    )
}

export default RecipeInformationSection
