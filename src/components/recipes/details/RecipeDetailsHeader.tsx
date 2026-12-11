
import {
    Archive,
    Check,
    Copy,
    Edit3,
} from "lucide-react"
import { Link } from "react-router-dom"
import Button from "../../ui/Button"
import type { RecipeStatus } from "../../../types/recipe-details.types"

type RecipeDetailsHeaderProps = {
    name: string
    status: RecipeStatus
    updatedAt: string
    editTo: string
    isArchived: boolean
    onApprove: () => void
    onCopy: () => void
    onArchive: () => void
}

const statusLabels: Record<RecipeStatus, string> = {
    utkast: "Utkast",
    ejTestat: "Ej testat",
    godkant: "Godkänt",
}

const statusStyles: Record<RecipeStatus, string> = {
    utkast: "border border-dashed border-accent-light bg-status-draft-bg text-muted",
    ejTestat: "bg-status-pending-bg text-status-pending-text",
    godkant: "bg-success-bg text-success",
}

const statusDotStyles: Record<RecipeStatus, string> = {
    utkast: "border-2 border-muted bg-transparent",
    ejTestat: "bg-accent",
    godkant: "bg-success",
}

const statusMessages: Record<
    RecipeStatus,
    { title: string; description: string }
> = {
    utkast: {
        title: "Receptet är ett utkast",
        description:
            "Fyll i de uppgifter som saknas innan receptet kan markeras som ej testat.",
    },
    ejTestat: {
        title: "Receptet är redo att testas",
        description:
            "Genomför ett bränntest. Om resultatet blir bra kan du markera receptet som godkänt.",
    },
    godkant: {
        title: "Receptet är godkänt",
        description:
            "Om du ändrar receptets innehåll behöver det testas på nytt innan det kan godkännas igen.",
    },
}

function RecipeDetailsHeader({
    name,
    status,
    updatedAt,
    editTo,
    isArchived,
    onApprove,
    onCopy,
    onArchive,
}: RecipeDetailsHeaderProps) {
    const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(updatedAt)
        ? `${updatedAt}T12:00:00`
        : updatedAt

    const date = new Date(dateValue)

    const formattedDate = Number.isNaN(date.getTime())
        ? "Datum saknas"
        : new Intl.DateTimeFormat("sv-SE", {
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(date)

    const statusMessage = statusMessages[status]

    return (
        <div className="flex flex-col gap-[18px]">
            <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}
                    >
                        <span
                            aria-hidden="true"
                            className={`size-1.5 shrink-0 rounded-full ${statusDotStyles[status]}`}
                        />
                        {statusLabels[status]}
                    </span>

                    {isArchived && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-banner-archived px-2.5 py-1 text-xs font-semibold text-banner-archived-text">
                            <Archive size={12} aria-hidden="true" />
                            Arkiverat
                        </span>
                    )}
                </div>

                <h1 className="break-words text-2xl font-bold leading-tight text-foreground sm:text-[30px]">
                    {name || "Namnlöst recept"}
                </h1>

                <p className="mt-2 text-sm text-muted">
                    Senast uppdaterat {formattedDate}
                </p>
            </div>

            {!isArchived && (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <Link
                        to={editTo}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-[15px] font-semibold text-surface transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
                    >
                        <Edit3 size={18} aria-hidden="true" />
                        Redigera recept
                    </Link>

                    {status === "ejTestat" && (
                        <Button
                            variant="secondary"
                            onClick={onApprove}
                            className="w-full sm:w-auto"
                        >
                            <Check size={18} aria-hidden="true" />
                            Markera som godkänt
                        </Button>
                    )}

                    <Button
                        variant="secondary"
                        onClick={onCopy}
                        className="w-full sm:w-auto"
                    >
                        <Copy size={18} aria-hidden="true" />
                        Kopiera recept
                    </Button>

                    <Button
                        variant="secondary"
                        onClick={onArchive}
                        className="w-full sm:w-auto"
                    >
                        <Archive size={18} aria-hidden="true" />
                        Arkivera recept
                    </Button>
                </div>
            )}

            <div className="rounded-[14px] border border-border bg-background p-4">
                <p className="text-sm font-semibold text-foreground">
                    {statusMessage.title}
                </p>

                <p className="mt-1 text-sm leading-relaxed text-muted">
                    {statusMessage.description}
                </p>
            </div>
        </div>
    )
}

export default RecipeDetailsHeader
