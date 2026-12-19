type RecipeInfoItemProps = {
    label: string
    value: string
}

function RecipeInfoItem({ label, value }: RecipeInfoItemProps) {
    return (
        <div className="flex min-w-0 flex-col gap-[3px]">
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                {label}
            </dt>

            <dd className="m-0 break-words text-[15px] font-normal text-foreground">
                {value}
            </dd>
        </div>
    )
}

export default RecipeInfoItem