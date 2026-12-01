import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

type SectionStatus = "done" | "neutral" | "warn";

interface SectionCardProps {
    id: string;
    number: number;
    title: string;
    summary: string;
    status: SectionStatus;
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
    open,
    onToggle,
    onNext,
    nextLabel,
    isLast = false,
    children,
}: SectionCardProps) {
    const contentId = `${id}-content`;

    return (
        <section
            id={id}
            className={`overflow-hidden rounded-[18px] border bg-[#FAF7F2] shadow-[0_1px_3px_rgba(52,45,38,0.06)] transition-colors lg:rounded-[20px] ${open
                ? "border-[#D9BE95] lg:border-[#E6D3B4]"
                : "border-[#E6D3B4]"
                }`}
        >
            <h2>
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={open}
                    aria-controls={contentId}
                    className="flex min-h-[72px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF6EE] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8C6843] sm:px-6 sm:py-5"
                >
                    <span
                        aria-label={
                            status === "done"
                                ? "Klar"
                                : status === "warn"
                                    ? "Något saknas"
                                    : undefined
                        }
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold sm:h-[30px] sm:w-[30px] sm:text-sm ${status === "done"
                            ? "bg-[#DCE3D0] text-[#3F5434]"
                            : status === "warn"
                                ? "bg-[#F3E3DE] text-[#9B6257]"
                                : open
                                    ? "bg-[#D9BE95] text-[#342D26] lg:bg-[#EFE4D2] lg:text-[#8C6843]"
                                    : "bg-[#EFE4D2] text-[#8C6843]"
                            }`}
                    >
                        {status === "done" ? (
                            <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                        ) : status === "warn" ? (
                            "!"
                        ) : (
                            number
                        )}
                    </span>

                    <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-semibold text-[#342D26] sm:text-lg">
                            {title}
                        </span>

                        <span
                            className={`mt-0.5 block text-[13px] ${status === "warn"
                                ? "font-semibold text-[#9B6257]"
                                : "text-[#6B625A]"
                                }`}
                        >
                            {summary}
                        </span>
                    </span>

                    <span
                        className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold lg:inline-flex ${status === "done"
                            ? "bg-[#DCE3D0] text-[#3F5434]"
                            : status === "warn"
                                ? "bg-[#F3E3DE] text-[#9B6257]"
                                : "bg-[#E9D6B6] text-[#5C4630]"
                            }`}
                    >
                        {statusLabels[status]}
                    </span>

                    <ChevronDown
                        size={20}
                        aria-hidden="true"
                        className={`shrink-0 text-[#8C6843] transition-transform duration-200 ${open ? "rotate-180" : ""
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
                            className="flex min-h-[50px] items-center justify-center gap-2 rounded-[14px] border border-[#D9BE95] bg-[#FAF7F2] px-4 text-center text-[15px] font-semibold text-[#8C6843] transition-colors hover:bg-[#FAF6EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843] lg:hidden"
                        >
                            Till förhandsvisningen
                            <ChevronDown size={18} aria-hidden="true" />
                        </a>
                    ) : onNext && nextLabel ? (
                        <button
                            type="button"
                            onClick={onNext}
                            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[14px] border border-[#D9BE95] bg-[#FAF7F2] px-4 py-3 text-center text-[15px] font-semibold leading-snug text-[#8C6843] transition-colors hover:bg-[#FAF6EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843] lg:hidden"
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