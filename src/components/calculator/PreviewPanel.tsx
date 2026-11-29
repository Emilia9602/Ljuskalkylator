import Button from "../ui/Button";

function PreviewPanel() {
    return (
        <section
            id="forhandsvisning"
            className="flex flex-col gap-4 rounded-[20px] border border-[#E6D3B4] bg-[#FAF7F2] p-[22px] shadow-[0_1px_3px_rgba(52,45,38,0.06)]"
        >
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#342D26]">
                    Förhandsvisning
                </h2>
                <span className="text-xs text-[#6B625A]">
                    Uppdateras direkt
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]">
                        Antal ljus
                    </p>
                    <p className="mt-1 text-[22px] font-bold text-[#342D26]">–</p>
                </div>

                <div className="rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]">
                        Total vikt
                    </p>
                    <p className="mt-1 text-[22px] font-bold text-[#342D26]">–</p>
                </div>
            </div>

            <div className="flex items-center justify-between border-b border-[#EADBC2] pb-3">
                <span className="text-sm text-[#6B625A]">
                    Total materialkostnad
                </span>
                <span className="font-semibold text-[#342D26]">–</span>
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[#342D26]">
                    Per ljusstorlek
                </h3>

                <div className="rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3">
                    <p className="font-semibold text-[#342D26]">Storlek A</p>

                    <div className="mt-3 flex flex-col gap-2 text-sm text-[#6B625A]">
                        <div className="flex justify-between gap-3">
                            <span>Kostnad per ljus</span>
                            <span className="font-medium text-[#342D26]">–</span>
                        </div>

                        <div className="flex justify-between gap-3">
                            <span>Prisförslag</span>
                            <span className="font-medium text-[#342D26]">–</span>
                        </div>

                        <div className="flex justify-between gap-3">
                            <span>Belopp kvar per ljus</span>
                            <span className="font-medium text-[#342D26]">–</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-[14px] border border-[#EADBC2] bg-[#FAF6EE] p-3">
                <h3 className="mb-3 text-sm font-semibold text-[#342D26]">
                    Status
                </h3>

                <div className="flex flex-col gap-2 text-sm">
                    {["Materialmängder", "Materialkostnader", "Volymberäkning"].map(
                        (item) => (
                            <div
                                key={item}
                                className="flex items-center justify-between gap-3"
                            >
                                <span className="text-[#6B625A]">{item}</span>
                                <span className="font-medium text-[#342D26]">–</span>
                            </div>
                        ),
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-3 pt-1">
                <Button variant="secondary" className="w-full">
                    Spara utkast
                </Button>

                <Button variant="primary" className="w-full">
                    Spara som Ej testat
                </Button>

                <p className="text-center text-xs text-[#6B625A]">
                    Utkastet sparas automatiskt en kort stund efter varje ändring.
                </p>
            </div>
        </section>
    );
}

export default PreviewPanel;