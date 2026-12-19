import { Link } from "react-router-dom"
import { SearchX } from "lucide-react"

function NotFoundPage() {
    return (
        <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-icon-default-bg text-accent">
                <SearchX size={26} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <p className="mt-5 text-sm font-semibold tracking-[0.2em] text-accent">
                404
            </p>

            <h1 className="mt-2 text-xl font-semibold text-foreground">
                Sidan kunde inte hittas
            </h1>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                Sidan du försöker nå finns inte eller har flyttats.
            </p>

            <Link
                to="/"
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl border border-accent bg-accent px-5 py-2.5 text-sm font-semibold text-surface no-underline transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                Tillbaka till översikten
            </Link>
        </section>
    )
}

export default NotFoundPage