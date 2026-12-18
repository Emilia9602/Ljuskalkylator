import {
    Archive,
    CheckCircle2,
    Copy,
    ExternalLink,
} from "lucide-react"
import type { RecipeDetailsBannerType } from "../../../types/recipe-details.types"

type RecipeDetailsBannerProps = {
    type: RecipeDetailsBannerType
    onPrimaryAction?: () => void
    onSecondaryAction?: () => void
    primaryLabel?: string
    secondaryLabel?: string
    originalRecipeName?: string
}

const bannerContent = {
    archived: {
        icon: Archive,
        title: "Receptet är arkiverat",
        description:
            "Det här receptet finns i arkivet och visas inte bland dina aktiva recept.",
        style: "border-banner-archived-border bg-banner-archived text-banner-archived-text",
    },
    copy: {
        icon: Copy,
        title: "Du tittar på en kopia",
        description:
            "Det här receptet är en separat kopia. Ändringar påverkar inte originalet.",
        style: "border-dashed border-accent-light bg-status-draft-bg text-status-pending-text",
    },
    saved: {
        icon: CheckCircle2,
        title: "Receptet har sparats",
        description:
            "Dina ändringar har sparats. Kom ihåg att testa receptet innan du markerar det som godkänt.",
        style: "border-banner-saved-border bg-success-bg text-success",
    },
}

function RecipeDetailsBanner({
    type,
    onPrimaryAction,
    onSecondaryAction,
    primaryLabel,
    secondaryLabel,
    originalRecipeName,
}: RecipeDetailsBannerProps) {
    const content = bannerContent[type]
    const Icon = content.icon

    const description =
        type === "copy" && originalRecipeName
            ? `Kopian skapades från "${originalRecipeName}". Ändringar påverkar inte originalet.`
            : content.description

    return (
        <div
            className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${content.style}`}
        >
            <div className="flex items-start gap-3">
                <Icon
                    size={20}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                />

                <div>
                    <h2 className="text-sm font-semibold">
                        {content.title}
                    </h2>

                    <p className="mt-1 text-sm leading-relaxed opacity-90">
                        {description}
                    </p>
                </div>
            </div>

            {(primaryLabel || secondaryLabel) && (
                <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
                    {primaryLabel && onPrimaryAction && (
                        <button
                            type="button"
                            onClick={onPrimaryAction}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-accent-light bg-surface px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                            {primaryLabel}
                        </button>
                    )}

                    {secondaryLabel && onSecondaryAction && (
                        <button
                            type="button"
                            onClick={onSecondaryAction}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-accent-light bg-surface px-4 py-2 text-sm font-semibold transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                            {secondaryLabel}
                            <ExternalLink size={15} aria-hidden="true" />
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}

export default RecipeDetailsBanner