import { ChevronDown } from "lucide-react";
import Button from "../ui/Button";

interface CalculatorPreviewButtonProps {
    onSaveDraft: () => void;
    onSubmitForTesting: () => void;
    isSaving: boolean;
}

function CalculatorPreviewButton({
    onSaveDraft,
    onSubmitForTesting,
    isSaving,
}: CalculatorPreviewButtonProps) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(52,45,38,0.08)] backdrop-blur-sm lg:hidden">
            <div className="mx-auto grid max-w-xl grid-cols-3 gap-2">
                <a
                    href="#forhandsvisning"
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-accent-light bg-surface px-3 text-center text-sm font-semibold leading-tight text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <span>
                        Förhands-
                        <wbr />
                        visning
                    </span>
                    <ChevronDown
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />
                </a>

                <Button
                    variant="secondary"
                    className="min-h-12 w-full px-1 text-xs leading-tight"
                    onClick={onSaveDraft}
                    disabled={isSaving}
                >
                    {isSaving ? "Sparar..." : "Spara utkast"}
                </Button>

                <Button
                    variant="primary"
                    className="min-h-12 w-full px-1 text-xs leading-tight"
                    onClick={onSubmitForTesting}
                    disabled={isSaving}
                >
                    {isSaving ? "Sparar..." : "Spara som Ej testat"}
                </Button>
            </div>
        </div>
    );
}

export default CalculatorPreviewButton;
