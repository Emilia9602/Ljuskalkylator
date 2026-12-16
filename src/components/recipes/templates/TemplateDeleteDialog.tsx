import Button from "../../ui/Button"

interface TemplateDeleteDialogProps {
    templateName: string
    isDeleting: boolean
    error: string
    onCancel: () => void
    onConfirm: () => void
}

function TemplateDeleteDialog({
    templateName,
    isDeleting,
    error,
    onCancel,
    onConfirm,
}: TemplateDeleteDialogProps) {
    return (
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !isDeleting
                ) {
                    onCancel()
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-template-title"
                aria-describedby="delete-template-description"
                className="w-full max-w-[440px] rounded-[20px] border border-[#E6D3B4] bg-[#FAF7F2] p-6 shadow-2xl"
            >
                <h2
                    id="delete-template-title"
                    className="text-lg font-semibold text-[#342D26]"
                >
                    Ta bort mallen {templateName}?
                </h2>

                <p
                    id="delete-template-description"
                    className="mt-2 text-sm leading-relaxed text-[#6B625A]"
                >
                    Mallen tas bort permanent. Recept där den redan har
                    använts påverkas inte och behåller mallens namn.
                </p>

                {error && (
                    <p
                        role="alert"
                        className="mt-3 text-sm text-[#9B6257]"
                    >
                        {error}
                    </p>
                )}

                <div className="mt-6 flex justify-end gap-2">
                    <Button
                        variant="secondary"
                        onClick={onCancel}
                        disabled={isDeleting}
                    >
                        Avbryt
                    </Button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#9B6257] px-5 text-sm font-semibold text-white transition hover:bg-[#855047] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting ? "Tar bort..." : "Ta bort mall"}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default TemplateDeleteDialog
