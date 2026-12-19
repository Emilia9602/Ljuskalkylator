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
        ? recipe.fragranceAmount !== null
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
            .filter((part) => part.sourceTemplateName?.trim())
            .map((part) => ({
                id: `${size.id}-${part.id}`,
                partName: part.name,
                sizeName: size.name,
                templateName: part.sourceTemplateName!,
            })),
    )

    const hasTemplateParts = templateParts.length > 0
    const hasNotes = Boolean(notes)

    return (
        <RecipeDetailsSection
            id="recipe-info"
            number={1}
            title="Receptinformation"
            summary={summary}
            isOpen={isOpen}
            onToggle={onToggle}
        >
            <div className="flex flex-col gap-[18px]">
                {/* Uppgifter */}
                <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2.5 pl-6 md:grid-cols-4">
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
                <RecipeInnerCard className="flex flex-col gap-3">
                    <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Mall
                    </p>

                    {hasTemplateParts ? (
                        <>
                            <div className="flex flex-col gap-3">
                                {templateParts.map((part) => (
                                    <p
                                        key={part.id}
                                        className="m-0 text-sm leading-relaxed text-foreground"
                                    >
                                        {part.partName} i {part.sizeName} –{" "}
                                        <strong>
                                            ”{part.templateName}”
                                        </strong>
                                    </p>
                                ))}
                            </div>

                            <p className="m-0 text-xs leading-relaxed text-muted">
                                Ändringar i receptet påverkar inte mallen.
                            </p>
                        </>
                    ) : (
                        <p className="m-0 text-sm text-muted">
                            Ingen mall har använts i receptet.
                        </p>
                    )}
                </RecipeInnerCard>

                {/* Anteckningar */}
                <RecipeInnerCard className="flex flex-col gap-3">
                    <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Anteckningar
                    </p>

                    <p
                        className={`m-0 whitespace-pre-line text-sm leading-relaxed ${hasNotes ? "text-foreground" : "text-muted"
                            }`}
                    >
                        {notes || "Inga anteckningar har skrivits."}
                    </p>
                </RecipeInnerCard>
            </div>
        </RecipeDetailsSection>
    )
}

export default RecipeInformationSection
