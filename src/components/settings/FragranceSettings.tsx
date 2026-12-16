type FragranceSettingsProps = {
    value: string
    onChange: (value: string) => void
    inputClass: string
}

function FragranceSettings({
    value,
    onChange,
    inputClass,
}: FragranceSettingsProps) {
    return (
        <div>
            <label
                htmlFor="default-fragrance"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent"
            >
                Standard doftprocent
            </label>

            <div className="flex items-center gap-2">
                <input
                    id="default-fragrance"
                    type="text"
                    inputMode="decimal"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className={`${inputClass} min-h-[46px] w-full max-w-[240px] rounded-xl text-[15px]`}
                />

                <span className="text-[13px] text-muted">%</span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted">
                Används som förvalt doftvärde när ett nytt recept skapas.
            </p>
        </div>
    )
}

export default FragranceSettings
