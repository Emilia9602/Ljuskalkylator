function DesktopLoadingRows() {
    const headings = [
        "Materialnamn",
        "Materialtyp",
        "Inköpspris inkl. moms",
        "Kostnad per enhet",
        "Redigera",
    ]

    return (
        <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="bg-row-hover">
                    <tr>
                        {headings.map((heading, index) => (
                            <th
                                key={heading}
                                scope="col"
                                className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-accent ${index === 2 || index === 3
                                        ? "text-right"
                                        : ""
                                    } ${index === 4 ? "text-center" : ""}`}
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {Array.from({ length: 6 }).map((_, index) => (
                        <tr
                            key={index}
                            className="border-b border-row-border last:border-b-0"
                        >
                            <td className="px-4 py-4">
                                <div className="flex flex-col gap-2">
                                    <div className="h-4 w-36 animate-pulse rounded bg-icon-default-bg" />
                                    <div className="h-3 w-24 animate-pulse rounded bg-icon-default-bg" />
                                </div>
                            </td>

                            <td className="px-4 py-4">
                                <div className="h-6 w-20 animate-pulse rounded-full bg-icon-default-bg" />
                            </td>

                            <td className="px-4 py-4">
                                <div className="ml-auto flex w-fit flex-col items-end gap-2">
                                    <div className="h-4 w-16 animate-pulse rounded bg-icon-default-bg" />
                                    <div className="h-3 w-12 animate-pulse rounded bg-icon-default-bg" />
                                </div>
                            </td>

                            <td className="px-4 py-4">
                                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-icon-default-bg" />
                            </td>

                            <td className="px-4 py-4">
                                <div className="mx-auto h-10 w-10 animate-pulse rounded-xl bg-icon-default-bg" />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default DesktopLoadingRows