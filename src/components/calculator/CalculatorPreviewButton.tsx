import { ChevronDown } from "lucide-react";

interface CalculatorPreviewButtonProps {
    isPreviewVisible: boolean;
    fabText: string;
}

function CalculatorPreviewButton({
    isPreviewVisible,
    fabText,
}: CalculatorPreviewButtonProps) {
    return (
        <a
            href="#forhandsvisning"
            aria-hidden={isPreviewVisible}
            tabIndex={isPreviewVisible ? -1 : 0}
            className={`fixed bottom-4 left-4 right-4 z-50 flex min-h-[52px] items-center justify-between rounded-[14px] bg-accent px-5 text-[15px] font-semibold text-surface shadow-[0_6px_18px_rgba(52,45,38,0.25)] transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden ${isPreviewVisible
                    ? "pointer-events-none translate-y-4 opacity-0"
                    : "translate-y-0 opacity-100"
                }`}
        >
            <span>Visa förhandsvisning</span>

            <span className="flex items-center gap-2">
                {fabText}
                <ChevronDown size={18} aria-hidden="true" />
            </span>
        </a>
    );
}

export default CalculatorPreviewButton;
