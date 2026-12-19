import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

type SectionStatus = "done" | "neutral" | "warn";

interface SectionCardProps {
    id: string;
    number: number;
    title: string;
    summary: string;
    status: SectionStatus;
    errorCount?: number;
    open: boolean;
    onToggle: () => void;
    onNext?: () => void;
    nextLabel?: string;
    isLast?: boolean;
    children: ReactNode;
}

const statusLabels: Record<SectionStatus, string> = {
    done: "Klar",
    neutral: "Pågår",
    warn: "Saknas",
};

function SectionCard({
    id,
    number,
    title,
    summary,
    status,
    errorCount = 0,
    open,
    onToggle,
    onNext,
    nextLabel,
    isLast = false,
    children,
}: SectionCardProps) {
    const contentId = `${id}-content`;
    const hasErrors = errorCount > 0;
    const displayedStatus: SectionStatus = hasErrors ? "warn" : status;
    const displayedSummary = hasErrors
        ? `${errorCount} ${errorCount === 1 ? "fel" : "fel"} att åtgärda`
        : summary;

    return (
        <section
            id={id}
            className={`overflow-hidden rounded-[18px] border bg-surface shadow-[0_1px_3px_rgba(52,45,38,0.06)] transition-colors lg:rounded-[20px] ${open
                    ? "border-accent-light lg:border-border"
                    : "border-border"
                }`}
        >
            <h2>
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={open}
                    aria-controls={contentId}
                    className="flex min-h-[72px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-6 sm:py-5"
                >
                    <span
                        aria-label={
                            displayedStatus === "done"
                                ? "Klar"
                                : displayedStatus === "warn"
                                    ? "Något saknas"
                                    : undefined
                        }
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold sm:h-[30px] sm:w-[30px] sm:text-sm ${displayedStatus === "done"
                                ? "bg-success-bg text-success"
                                : displayedStatus === "warn"
                                    ? "bg-danger-soft text-danger"
                                    : open
                                        ? "bg-accent-light text-foreground lg:bg-icon-default-bg lg:text-accent"
                                        : "bg-icon-default-bg text-accent"
                            }`}
                    >
                        {displayedStatus === "done" ? (
                            <Check
                                size={15}
                                strokeWidth={2.4}
                                aria-hidden="true"
                            />
                        ) : displayedStatus === "warn" ? (
                            "!"
                        ) : (
                            number
                        )}
                    </span>

                    <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-semibold text-foreground sm:text-lg">
                            {title}
                        </span>

                        <span
                            className={`mt-0.5 block text-[13px] ${displayedStatus === "warn"
                                    ? "font-semibold text-danger"
                                    : "text-muted"
                                }`}
                        >
                            {displayedSummary}
                        </span>
                    </span>

                    <span
                        className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold lg:inline-flex ${displayedStatus === "done"
                                ? "bg-success-bg text-success"
                                : displayedStatus === "warn"
                                    ? "bg-danger-soft text-danger"
                                    : "bg-status-pending-bg text-status-pending-text"
                            }`}
                    >
                        {statusLabels[displayedStatus]}
                    </span>

                    <ChevronDown
                        size={20}
                        aria-hidden="true"
                        className={`shrink-0 text-accent transition-transform duration-200 ${open ? "rotate-180" : ""
                            }`}
                    />
                </button>
            </h2>

            {open && (
                <div
                    id={contentId}
                    className="flex flex-col gap-[18px] px-2 pb-4 sm:px-6 sm:pb-6"
                >
                    {children}

                    {isLast ? (
                        <a
                            href="#forhandsvisning"
                            className="flex min-h-[50px] items-center justify-center gap-2 rounded-[14px] border border-accent-light bg-surface px-4 text-center text-[15px] font-semibold text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
                        >
                            Till förhandsvisningen
                            <ChevronDown size={18} aria-hidden="true" />
                        </a>
                    ) : onNext && nextLabel ? (
                        <button
                            type="button"
                            onClick={onNext}
                            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[14px] border border-accent-light bg-surface px-4 py-3 text-center text-[15px] font-semibold leading-snug text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
                        >
                            <span className="min-w-0">
                                Nästa: {nextLabel}
                            </span>
                            <ChevronDown
                                size={18}
                                className="shrink-0"
                                aria-hidden="true"
                            />
                        </button>
                    ) : null}
                </div>
            )}
        </section>
    );
}

export default SectionCard;