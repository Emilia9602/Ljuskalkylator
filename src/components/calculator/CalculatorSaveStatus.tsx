import { X } from "lucide-react";
import { Link } from "react-router-dom";

interface CalculatorSaveStatusProps {
    saveSuccess: string | null;
    saveError: string | null;
    onDismissSuccess: () => void;
    onDismissError: () => void;
}

function CalculatorSaveStatus({
    saveSuccess,
    saveError,
    onDismissSuccess,
    onDismissError,
}: CalculatorSaveStatusProps) {
    return (
        <>
            {/* Bekräftelse när receptet har sparats. */}
            {saveSuccess && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed left-4 right-4 top-4 z-[100] mx-auto flex max-w-2xl items-start gap-3 rounded-xl border border-success-border bg-success-bg p-4 shadow-lg"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-success">
                            Sparat!
                        </p>

                        <p className="mt-1 text-sm text-success">
                            {saveSuccess}
                        </p>

                        <Link
                            to="/recipes"
                            className="mt-2 inline-block text-sm font-semibold text-success underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-success"
                        >
                            Gå till Mina recept
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={onDismissSuccess}
                        aria-label="Stäng bekräftelsen"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-success transition hover:bg-success-soft focus-visible:outline-2 focus-visible:outline-success"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Felmeddelande när sparningen misslyckas. */}
            {saveError && (
                <div
                    role="alert"
                    aria-live="assertive"
                    className="fixed left-4 right-4 top-4 z-[100] mx-auto flex max-w-2xl items-start gap-3 rounded-xl border border-danger-border bg-danger-bg p-4 shadow-lg"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-danger">
                            Receptet kunde inte sparas
                        </p>

                        <p className="mt-1 text-sm text-danger">
                            {saveError}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onDismissError}
                        aria-label="Stäng felmeddelandet"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-danger transition hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Felmeddelande även i formuläret. */}
            {saveError && (
                <p
                    role="alert"
                    className="mb-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger"
                >
                    {saveError}
                </p>
            )}
        </>
    );
}

export default CalculatorSaveStatus;
