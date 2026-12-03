import { Package, Plus } from "lucide-react"
import Card from "../ui/Card"
import LinkButton from "../ui/LinkButton"

function QuickAccess() {
    return (
        <Card className="flex h-full flex-col gap-4 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none sm:p-6">
            <h2 className="mb-0.5 hidden text-xs font-semibold uppercase tracking-[0.12em] text-accent sm:block">
                Snabbåtkomst
            </h2>

            <div className="flex flex-col gap-2.5 sm:gap-3">
                <LinkButton
                    to="/calculator"
                    variant="primary"
                    className="min-h-12 w-full text-[15px]"
                >
                    <Plus size={18} strokeWidth={2} aria-hidden="true" />
                    Nytt recept
                </LinkButton>

                <LinkButton
                    to="/materials"
                    className="min-h-12 w-full text-[15px]"
                >
                    <Package size={18} strokeWidth={1.8} aria-hidden="true" />
                    Materialregister
                </LinkButton>
            </div>
        </Card>
    )
}

export default QuickAccess