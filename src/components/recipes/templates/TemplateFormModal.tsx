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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(52,45,38,0.40)] p-4"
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
                className="flex max-h-full w-full max-w-[600px] flex-col gap-3 overflow-y-auto rounded-[20px] border border-[#E6D3B4] bg-[#FAF7F2] p-6 shadow-[0_20px_50px_rgba(52,45,38,0.25)]"
            >
                <div className="flex items-center justify-between gap-4">
                    <h2
                        id="template-form-modal-title"
                        className="text-xl font-semibold text-[#342D26]"
                    >
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Stäng fönstret"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#8C6843] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                    >
                        <X size={20} />
                    </button>
                </div>

                {children}
            </div>
        </div>
    )
}

export default TemplateFormModal
