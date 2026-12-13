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
            {isEditing && (
                <div className="flex flex-col gap-2">
                    {isArchived ? (
                        <>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={onRestore}
                                disabled={isBusy}
                                className="!min-h-10 !w-full !px-3 !py-2 text-sm"
                            >
                                <RotateCcw
                                    size={15}
                                    className="mr-1.5"
                                    aria-hidden="true"
                                />
                                Återställ material
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                onClick={onDelete}
                                disabled={isBusy}
                                className="!min-h-10 !w-full !px-3 !py-2 text-sm"
                            >
                                <Trash2
                                    size={15}
                                    className="mr-1.5"
                                    aria-hidden="true"
                                />
                                Ta bort permanent
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onArchive}
                            disabled={isBusy}
                            className="col-span-2 !min-h-10 !w-full !px-3 !py-2 text-sm"
                        >
                            <Archive
                                size={15}
                                className="mr-1.5"
                                aria-hidden="true"
                            />
                            Arkivera material
                        </Button>
                    )}
                </div>
            )}

            <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                <Button
                    type="button"
                    variant="secondary"
                    onClick={onClose}
                    disabled={isBusy}
                    className="!min-h-10 !px-3 !py-2 text-sm"
                >
                    Avbryt
                </Button>

                <Button
                    type="submit"
                    disabled={isBusy}
                    className="!min-h-10 !px-3 !py-2 text-sm"
                >
                    {isSaving
                        ? "Sparar..."
                        : isEditing
                            ? "Spara ändringar"
                            : "Lägg till material"}
                </Button>
            </div>
        </div>
    )
}

export default MaterialFormFooter