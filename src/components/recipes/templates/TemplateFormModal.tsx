import { useEffect } from "react"
import type { ReactNode } from "react"
import { X } from "lucide-react"

interface TemplateFormModalProps {
    title: string
    children: ReactNode
    onClose: () => void
}

function TemplateFormModal({
    title,
    children,
    onClose,
}: TemplateFormModalProps) {
    useEffect(() => {
        const originalOverflow = document.body.style.overflow

        document.body.style.overflow = "hidden"

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = originalOverflow
            window.removeEventListener("keydown", handleKeyDown)
        }
    }, [onClose])

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/45 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="template-form-modal-title"
                className="flex h-[min(95vh,800px)] w-full max-w-[600px] min-h-0 flex-col overflow-hidden rounded-[20px] border border-border bg-surface shadow-xl"
            >
                {/* Fast header */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
                    <h2
                        id="template-form-modal-title"
                        className="text-lg font-semibold text-foreground"
                    >
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Stäng fönstret"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-icon-default-bg hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                {/* Formulär */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    {children}
                </div>
            </div>
        </div>
    )
}

export default TemplateFormModal
