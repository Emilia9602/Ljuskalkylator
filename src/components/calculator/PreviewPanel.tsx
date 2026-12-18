import { Info, CircleAlert } from "lucide-react";
import type { PreviewData } from "../../types/preview";
import type { RecipeValidationError } from "../../utils/validation/validateRecipe";
import Button from "../ui/Button";

interface PreviewPanelProps {
    preview: PreviewData;
    hasAttemptedSubmit?: boolean;
    validationErrors?: RecipeValidationError[];
    onSaveDraft?: () => void;
    onSubmitForTesting?: () => void;
    onErrorClick?: (error: RecipeValidationError) => void;
    isSaving?: boolean;
    setSaveButtonsElement: (element: HTMLDivElement | null) => void;
}

function PreviewPanel({
    preview,
    hasAttemptedSubmit = false,
    validationErrors = [],
    onSaveDraft,
    onSubmitForTesting,
    onErrorClick,
    isSaving = false,
    setSaveButtonsElement,
}: PreviewPanelProps) {
    return (
        <section
            className="flex flex-col gap-4 overflow-y-auto rounded-[18px] border border-border bg-surface p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] lg:max-h-[calc(100vh-3rem)] lg:overscroll-contain lg:gap-0 lg:rounded-[20px] lg:p-[22px]"
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-foreground">
                    Förhandsvisning
                </h2>

                <span className="hidden text-xs text-muted lg:block">
                    Uppdateras direkt
                </span>

                <a
                    href="#toppen"
                    className="flex min-h-[44px] items-center font-semibold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
                >
                    Till toppen
                </a>
            </div>

            {/* Innehåll */}
            <div className="flex flex-col gap-4 lg:pt-[18px]">
                {/* Antal ljus och total vikt */}
                <div className="grid grid-cols-2 gap-[10px]">
                    <div className="rounded-[14px] border border-border bg-background p-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                            Antal ljus
                        </p>
                        <p className="mt-1 text-[22px] font-bold tabular-nums text-foreground">
                            {preview.candleCount}
                        </p>
                    </div>

                    <div className="rounded-[14px] border border-border bg-background p-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                            Total vikt
                        </p>
                        <p className="mt-1 text-[22px] font-bold tabular-nums text-foreground">
                            {preview.totalWeight}
                        </p>
                    </div>
                </div>

                {/* Total materialkostnad */}
                <div className="flex items-baseline justify-between gap-3 rounded-xl border border-border bg-row-hover px-3.5 py-3">
                    <span className="text-sm font-semibold text-foreground">
                        Total materialkostnad
                    </span>
                    <span
                        className={`text-right text-sm font-bold tabular-nums ${preview.totalCostIncomplete
                                ? "text-danger"
                                : "text-foreground"
                            }`}
                    >
                        {preview.totalCost}
                    </span>
                </div>

                {/* Per ljusstorlek */}
                <div className="flex flex-col gap-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Per ljusstorlek
                    </h3>

                    {preview.sizes.map((size, index) => {
                        const hasKnownCost = size.costPer !== "–";

                        const hasKnownRemainingAmount =
                            size.leftPer !== "–" &&
                            size.leftPer !== "Kan inte beräknas än";

                        return (
                            <div
                                key={`${size.name}-${index}`}
                                className="flex flex-col gap-2 rounded-[14px] border border-border bg-background p-3.5"
                            >
                                <div>
                                    <p className="font-semibold text-foreground">
                                        {size.name}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {size.meta}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-2 text-sm">
                                    <div className="flex items-baseline justify-between gap-3">
                                        <span className="min-w-0 text-muted">
                                            Kostnad per ljus
                                        </span>
                                        <span
                                            className={`shrink-0 whitespace-nowrap text-right font-medium tabular-nums ${size.incomplete
                                                    ? "text-danger"
                                                    : "text-foreground"
                                                }`}
                                        >
                                            {size.incomplete &&
                                                hasKnownCost &&
                                                "Minst "}
                                            {size.costPer}
                                        </span>
                                    </div>

                                    <div className="flex items-baseline justify-between gap-3">
                                        <span className="min-w-0 text-muted">
                                            Prisförslag
                                        </span>
                                        <span className="shrink-0 whitespace-nowrap text-right font-medium tabular-nums text-foreground">
                                            {size.suggestion}
                                        </span>
                                    </div>

                                    {size.custom && (
                                        <div className="flex items-baseline justify-between gap-3">
                                            <span className="min-w-0 text-muted">
                                                Eget pris
                                            </span>
                                            <span className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-foreground">
                                                {size.custom}
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex items-baseline justify-between gap-3">
                                        <span className="min-w-0 text-muted">
                                            Belopp kvar per ljus
                                        </span>
                                        <span className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-foreground">
                                            {size.incomplete &&
                                                hasKnownRemainingAmount &&
                                                "Högst "}
                                            {size.leftPer}
                                        </span>
                                    </div>
                                </div>

                                {size.incomplete && (
                                    <p className="text-xs text-danger">
                                        Baserat på ofullständig materialkostnad.
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Status */}
                <div
                    role="status"
                    className="flex flex-col gap-2 rounded-xl border border-border bg-row-hover p-3"
                >
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                        Status
                    </h3>

                    <div className="flex flex-col gap-1.5">
                        {preview.status.map((item) => (
                            <div
                                key={item.label}
                                className="flex items-baseline justify-between gap-3 text-sm"
                            >
                                <span className="text-muted">
                                    {item.label}
                                </span>
                                <span
                                    className="text-right font-medium"
                                    style={{ color: item.color }}
                                >
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Saknad information */}
                {preview.missing.length > 0 && (
                    <div className="flex gap-2 rounded-xl border border-danger-border bg-danger-soft p-3 text-[13px] text-danger">
                        <CircleAlert
                            size={16}
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                        />

                        <div>
                            <h3 className="font-semibold">
                                Det här saknas för kompletta mängder och kostnader
                            </h3>

                            <ul className="mt-1 list-disc space-y-0.5 pl-[18px]">
                                {preview.missing.map((item, index) => (
                                    <li key={`${item}-${index}`}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* Att notera */}
                {preview.notes.length > 0 && (
                    <div className="flex gap-2 rounded-xl border border-border bg-status-draft-bg p-3 text-[13px] text-status-pending-text">
                        <Info
                            size={16}
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                        />

                        <div>
                            <h3 className="font-semibold">Att notera</h3>

                            <ul className="mt-1 list-disc space-y-0.5 pl-[18px]">
                                {preview.notes.map((item, index) => (
                                    <li key={`${item}-${index}`}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* Referens till sektion 6 */}
                <p className="text-xs text-muted">
                    Hela materialöversikten och prissättningen finns i sektion 6.
                </p>

                {/* Valideringsfel */}
                {hasAttemptedSubmit && validationErrors.length > 0 && (
                    <div
                        aria-live="polite"
                        className="flex flex-col gap-2 rounded-[14px] border border-danger-border bg-danger-soft p-3.5"
                    >
                        <h3 className="text-sm font-semibold text-[#7A4A41]">
                            Åtgärda innan receptet kan sparas som Ej testat
                        </h3>

                        <ul className="flex flex-col gap-1">
                            {validationErrors.map((error) => (
                                <li key={error.id}>
                                    <button
                                        type="button"
                                        onClick={() => onErrorClick?.(error)}
                                        className="flex min-h-11 w-full items-center gap-1.5 text-left text-sm font-medium text-danger underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A4A41] lg:min-h-8"
                                    >
                                        <CircleAlert
                                            size={14}
                                            strokeWidth={2.2}
                                            className="shrink-0"
                                            aria-hidden="true"
                                        />
                                        <span>{error.text}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* Sparrad – bevakas för att styra den fasta mobilraden */}
            <div
                ref={setSaveButtonsElement}
                className="flex flex-col gap-3 border-t border-border pt-4 lg:mt-4"
            >
                <Button
                    variant="secondary"
                    className="min-h-12 w-full"
                    onClick={onSaveDraft}
                    disabled={isSaving}
                >
                    {isSaving ? "Sparar..." : "Spara utkast"}
                </Button>

                <Button
                    variant="primary"
                    className="min-h-12 w-full"
                    onClick={onSubmitForTesting}
                    disabled={isSaving}
                >
                    {isSaving ? "Sparar..." : "Spara som Ej testat"}
                </Button>

                <p className="-mt-1.5 text-center text-xs text-muted">
                    Spara utkastet för att behålla dina ändringar och fortsätta senare.
                </p>
            </div>
        </section>
    );
}

export default PreviewPanel;
