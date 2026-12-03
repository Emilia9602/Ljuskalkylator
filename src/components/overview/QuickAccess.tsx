import { Link } from "react-router-dom"
import { Package, Plus } from "lucide-react"
import Card from "../ui/Card"

function QuickAccess() {
    return (
        <Card className="flex h-full flex-col gap-4 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none sm:p-6">
            <h2 className="mb-0.5 hidden text-xs font-semibold uppercase tracking-[0.12em] text-accent sm:block">
                Snabbåtkomst
            </h2>

            <div className="flex flex-col gap-2.5 sm:gap-3">
                <Link
                    to="/calculator"
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2 text-[15px] font-semibold text-surface no-underline transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <Plus size={18} strokeWidth={2} aria-hidden="true" />
                    Nytt recept
                </Link>

                <Link
                    to="/materials"
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-accent-light bg-surface px-4 py-2 text-[15px] font-semibold text-accent no-underline transition-colors hover:bg-status-draft-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <Package size={18} strokeWidth={1.8} aria-hidden="true" />
                    Materialregister
                </Link>
            </div>
        </Card>
    )
}

export default QuickAccess