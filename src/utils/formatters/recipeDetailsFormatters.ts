export function formatNumber(value: number, decimals = 1): string {
    return new Intl.NumberFormat("sv-SE", {
        maximumFractionDigits: decimals,
        minimumFractionDigits: 0,
    }).format(value)
}

export function formatMoney(value: number): string {
    return `${new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)} kr`
}

export function formatDate(value: string): string {
    return new Intl.DateTimeFormat("sv-SE", {
        day: "numeric",
        month: "short",
        year: "numeric",
    })
        .format(new Date(`${value}T12:00:00`))
        .replace(".", "")
}