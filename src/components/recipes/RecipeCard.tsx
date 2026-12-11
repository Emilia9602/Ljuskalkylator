import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
    Droplets,
    Flame,
    LayoutGrid,
    MoreHorizontal,
    RotateCcw,
} from "lucide-react"
import StatusBadge from "../ui/StatusBadge"
import Button from "../ui/Button"

export type RecipeStatus = "utkast" | "ejTestat" | "godkant"

export type RecipeCardData = {
    id: number
    name: string | null
    status: RecipeStatus
    isArchived: boolean
    candleCount: number | null
    sizeCount: number
    fragranceName: string | null
    updatedAt: string
}

export type RecipeCardAction =
    | "open"
    | "edit"
    | "copy"
    | "archive"
    | "restore"
    | "delete"

type RecipeCardProps = {
    recipe: RecipeCardData
    onAction: (recipe: RecipeCardData, action: RecipeCardAction) => void
}

const MENU_ITEMS: Record<
    "active" | "archived",
    { label: string; action: RecipeCardAction; destructive?: boolean }[]
> = {
    active: [
        { label: "Öppna", action: "open" },
        { label: "Redigera", action: "edit" },
        { label: "Kopiera", action: "copy" },
        { label: "Arkivera", action: "archive" },
    ],
    archived: [
        { label: "Öppna", action: "open" },
        { label: "Återställ", action: "restore" },
        { label: "Kopiera", action: "copy" },
        {
            label: "Radera permanent",
            action: "delete",
            destructive: true,
        },
    ],
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat("sv-SE", {
        day: "numeric",
        month: "short",
        year: "numeric",
    })
        .format(new Date(value))
        .replace(".", "")
}

function RecipeCard({ recipe, onAction }: RecipeCardProps) {
    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!menuOpen) return

        const handlePointerDown = (event: PointerEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false)
            }
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuOpen(false)
            }
        }

        document.addEventListener("pointerdown", handlePointerDown)
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown)
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [menuOpen])

    const menuItems = MENU_ITEMS[recipe.isArchived ? "archived" : "active"]
    const displayName = recipe.name?.trim() || "Namnlöst utkast"

    const handleAction = (action: RecipeCardAction) => {
        setMenuOpen(false)
        onAction(recipe, action)
    }

    return (
        <article
            className={`group relative isolate flex h-full flex-col gap-3 rounded-[18px] border border-border p-[18px] shadow-sm transition-all duration-200 hover:border-accent-light hover:shadow-md ${menuOpen ? "z-20" : "z-0"
                } ${recipe.isArchived
                    ? "bg-background text-muted"
                    : "bg-surface"
                }`}
        >
            <Link
                to={`/recipes/${recipe.id}`}
                aria-label={`Öppna ${displayName}`}
                className="absolute inset-0 z-0 rounded-[18px] focus-visible:outline-none"
                onClick={(event) => {
                    if (menuOpen) event.preventDefault()
                }}
            />

            {/* Status och meny */}
            <div className="relative z-30 flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <StatusBadge status={recipe.status} size="sm" />

                    {recipe.isArchived && (
                        <span className="inline-flex items-center rounded-full bg-icon-default-bg px-2.5 py-1 text-[11px] font-semibold text-muted">
                            Arkiverat
                        </span>
                    )}
                </div>

                <div className="relative z-20 shrink-0" ref={menuRef}>
                    <button
                        type="button"
                        aria-label={`Fler val för ${displayName}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-accent transition-colors hover:bg-icon-default-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <MoreHorizontal size={20} aria-hidden="true" />
                    </button>

                    {menuOpen && (
                        <div
                            role="menu"
                            aria-label={`Åtgärder för ${displayName}`}
                            className="absolute right-0 top-full z-50 mt-1 min-w-[200px] rounded-[14px] border border-border bg-surface p-1.5 shadow-lg"
                        >
                            {menuItems.map((item) => (
                                <button
                                    key={item.action}
                                    type="button"
                                    role="menuitem"
                                    onClick={() => handleAction(item.action)}
                                    className={`flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm transition-colors hover:bg-icon-default-bg focus-visible:bg-icon-default-bg focus-visible:outline-none ${item.destructive
                                        ? "mt-1 border-t border-row-border pt-1 text-danger"
                                        : "text-foreground"
                                        }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Receptnamn */}
            <h2
                title={displayName}
                className={`relative z-10 line-clamp-2 break-words text-[17px] font-semibold leading-[1.3] ${recipe.name?.trim()
                    ? "text-foreground"
                    : "italic text-muted"
                    }`}
            >
                {displayName}
            </h2>

            {/* Receptinformation */}
            <ul className="relative z-10 m-0 flex list-none flex-col gap-[7px] p-0 text-sm text-status-pending-text">
                <li className="flex items-center gap-2">
                    <Flame
                        size={15}
                        className="shrink-0 text-accent"
                        aria-hidden="true"
                    />
                    <span>{recipe.candleCount ?? "–"} ljus</span>
                </li>

                <li className="flex items-center gap-2">
                    <LayoutGrid
                        size={15}
                        className="shrink-0 text-accent"
                        aria-hidden="true"
                    />
                    <span>
                        {recipe.sizeCount}{" "}
                        {recipe.sizeCount === 1
                            ? "ljusstorlek"
                            : "ljusstorlekar"}
                    </span>
                </li>

                <li className="flex items-center gap-2">
                    <Droplets
                        size={15}
                        className="shrink-0 text-accent"
                        aria-hidden="true"
                    />
                    <span className="break-words">
                        {recipe.fragranceName || "Doftfritt"}
                    </span>
                </li>
            </ul>

            {/* Senast uppdaterat */}
            <p className="relative z-10 m-0 text-xs text-muted">
                Uppdaterad {formatDate(recipe.updatedAt)}
            </p>

            {/* Återställ för arkiverade recept */}
            {recipe.isArchived && (
                <div className="relative z-10 mt-auto border-t border-row-border pt-3">
                    <Button
                        variant="secondary"
                        className="inline-flex w-full items-center justify-center gap-2"
                        onClick={() => handleAction("restore")}
                    >
                        <RotateCcw size={16} aria-hidden="true" />
                        Återställ
                    </Button>
                </div>
            )}
        </article>
    )
}

export default RecipeCard
