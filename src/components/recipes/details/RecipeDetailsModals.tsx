
import { AlertTriangle, X } from "lucide-react"
import Button from "../../ui/Button"
import type { ModalType } from "../../../types/recipe-details.types"

type ActionModalType = Exclude<ModalType, null | "prices">

type ModalContent = {
    title: string
    description: string
    confirmLabel: string
    variant: "primary" | "destructive"
}

type RecipeDetailsModalsProps = {
    modalType: ModalType
    recipeName: string
    copyName: string
    onCopyNameChange: (value: string) => void
    onClose: () => void
    onApprove: () => void
    onArchive: () => void
    onRestore: () => void
    onDelete: () => void
    onCopy: () => void
}

const modalContent: Record<ActionModalType, ModalContent> = {
    approve: {
        title: "Godkänn receptet?",
        description:
            "Receptet markeras som godkänt. Du kan alltid ändra status igen senare.",
        confirmLabel: "Markera som godkänt",
        variant: "primary",
    },
    archive: {
        title: "Arkivera receptet?",
        description:
            "Receptet flyttas till arkivet. Du kan återställa det när du vill.",
        confirmLabel: "Arkivera recept",
        variant: "primary",
    },
    restore: {
        title: "Återställ receptet?",
        description:
            "Receptet flyttas tillbaka till dina aktiva recept.",
        confirmLabel: "Återställ recept",
        variant: "primary",
    },
    delete: {
        title: "Ta bort receptet permanent?",
        description:
            "Receptet kommer att tas bort permanent och kan inte återställas. Är du säker på att du vill fortsätta?",
        confirmLabel: "Ta bort permanent",
        variant: "destructive",
    },
    copy: {
        title: "Kopiera recept",
        description:
            "En ny kopia skapas som ett utkast. Du kan ändra receptet utan att påverka originalet.",
        confirmLabel: "Skapa kopia",
        variant: "primary",
    },
}

function RecipeDetailsModals({
    modalType,
    recipeName,
    copyName,
    onCopyNameChange,
    onClose,
    onApprove,
    onArchive,
    onRestore,
    onDelete,
    onCopy,
}: RecipeDetailsModalsProps) {
    // Prisuppdateringsmodalen är borttagen tills den kan
    // jämföra och spara verkliga materialpriser.
    if (!modalType || modalType === "prices") return null

    const content = modalContent[modalType]

    const actions: Record<ActionModalType, () => void> = {
        approve: onApprove,
        archive: onArchive,
        restore: onRestore,
        delete: onDelete,
        copy: onCopy,
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="recipe-modal-title"
                className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2
                            id="recipe-modal-title"
                            className="text-xl font-semibold text-foreground"
                        >
                            {content.title}
                        </h2>

                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                            {content.description}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Stäng"
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-row-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-4">
                    <p className="text-sm font-semibold text-foreground">
                        {recipeName || "Namnlöst recept"}
                    </p>
                </div>

                {modalType === "delete" && (
                    <div className="mt-4 flex gap-3 rounded-[14px] border border-danger-border bg-danger-bg px-4 py-3">
                        <AlertTriangle
                            size={20}
                            className="shrink-0 text-danger"
                            aria-hidden="true"
                        />

                        <p className="text-sm leading-relaxed text-danger">
                            Den här åtgärden går inte att ångra.
                        </p>
                    </div>
                )}

                {modalType === "copy" && (
                    <div className="mt-4">
                        <label
                            htmlFor="copy-recipe-name"
                            className="block text-sm font-semibold text-foreground"
                        >
                            Namn på kopian
                        </label>

                        <input
                            id="copy-recipe-name"
                            type="text"
                            value={copyName}
                            onChange={(event) =>
                                onCopyNameChange(event.target.value)
                            }
                            maxLength={100}
                            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-border bg-background px-3.5 py-2 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
                            placeholder="Ange namn på kopian"
                        />
                    </div>
                )}

                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        className="w-full sm:w-auto"
                    >
                        Avbryt
                    </Button>

                    <Button
                        variant={content.variant}
                        onClick={actions[modalType]}
                        disabled={
                            modalType === "copy" && !copyName.trim()
                        }
                        className="w-full sm:w-auto"
                    >
                        {content.confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default RecipeDetailsModals
