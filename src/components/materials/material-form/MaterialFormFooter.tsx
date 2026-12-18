import { Archive, RotateCcw, Trash2 } from "lucide-react"
import Button from "../../ui/Button"

interface MaterialFormFooterProps {
    isEditing: boolean
    isArchived: boolean
    isBusy: boolean
    isSaving: boolean
    onArchive: () => void
    onRestore: () => void
    onDelete: () => void
    onClose: () => void
}

function MaterialFormFooter({
    isEditing,
    isArchived,
    isBusy,
    isSaving,
    onArchive,
    onRestore,
    onDelete,
    onClose,
}: MaterialFormFooterProps) {
    return (
        <div className="flex shrink-0 flex-col gap-2 border-t border-border px-4 py-3 sm:px-6 sm:py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {isEditing && !isArchived && (
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onArchive}
                        disabled={isBusy}
                        className="!min-h-10 !w-full !px-4 !py-2 text-sm sm:!min-h-12 sm:!w-auto"
                    >
                        <Archive
                            size={15}
                            className="mr-1.5"
                            aria-hidden="true"
                        />
                        Arkivera material
                    </Button>
                )}

                {isEditing && isArchived && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onRestore}
                            disabled={isBusy}
                            className="!min-h-10 !w-full !px-3 !py-2 text-sm sm:!min-h-11 sm:!w-auto sm:!px-4 sm:text-[15px]"
                        >
                            <RotateCcw
                                size={18}
                                aria-hidden="true"
                            />
                            <span className="sm:hidden">
                                Återställ material
                            </span>
                            <span className="hidden sm:inline">
                                Återställ
                            </span>
                        </Button>

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={onDelete}
                            disabled={isBusy}
                            className="!min-h-10 !w-full !px-3 !py-2 text-sm sm:!min-h-11 sm:!w-auto sm:!px-4 sm:text-[15px]"
                        >
                            <Trash2
                                size={18}
                                aria-hidden="true"
                            />
                            <span className="sm:hidden">
                                Ta bort permanent
                            </span>
                            <span className="hidden sm:inline">
                                Ta bort
                            </span>
                        </Button>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end sm:gap-3">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={isBusy}
                        className="!min-h-10 !px-3 !py-2 text-sm sm:!min-h-12 sm:!px-4 sm:text-[15px]"
                    >
                        Avbryt
                    </Button>

                    <Button
                        type="submit"
                        disabled={isBusy}
                        className="!min-h-10 !px-3 !py-2 text-sm sm:!min-h-12 sm:!px-4 sm:text-[15px]"
                    >
                        {isSaving
                            ? "Sparar..."
                            : isEditing
                                ? "Spara ändringar"
                                : "Lägg till material"}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default MaterialFormFooter
