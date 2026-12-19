function MobileLoadingRows() {
    return (
        <div className="sm:hidden" aria-label="Laddar material">
            <div className="flex items-center justify-between border-b border-border bg-row-hover px-4 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                    Material
                </span>

                <span className="mr-7 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                    Per enhet
                </span>
            </div>

            <ul>
                {Array.from({ length: 6 }).map((_, index) => (
                    <li
                        key={index}
                        className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-2.5 border-b border-row-border px-4 py-3.5 last:border-b-0"
                    >
                        <div className="flex flex-col gap-2">
                            <div className="h-5 w-3/4 animate-pulse rounded bg-icon-default-bg" />
                            <div className="h-3.5 w-1/2 animate-pulse rounded bg-icon-default-bg" />
                        </div>

                        <div className="mt-1 h-4 w-12 animate-pulse rounded bg-icon-default-bg" />

                        <div className="mt-0.5 h-[18px] w-[18px] animate-pulse rounded bg-icon-default-bg" />
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default MobileLoadingRows