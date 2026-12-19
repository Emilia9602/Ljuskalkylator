import { CheckCircle2 } from "lucide-react"

function TemplateSavedBanner() {
    return (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[110] flex justify-center px-4">
            <div
                role="status"
                aria-live="polite"
                className="pointer-events-auto flex w-full max-w-xl items-start gap-3 rounded-2xl border border-banner-saved-border bg-success-bg p-4 text-success shadow-lg"
            >
                <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                />

                <div>
                    <h2 className="text-sm font-semibold">
                        Mallen har sparats
                    </h2>

                    <p className="mt-1 text-sm leading-relaxed opacity-90">
                        Din mall har sparats och finns nu tillgänglig när du
                        skapar eller redigerar receptdelar.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default TemplateSavedBanner
