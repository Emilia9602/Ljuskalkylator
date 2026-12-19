import type { DisplayAmount, SizeRow } from "./materialOverview.types";
import MaterialOverviewMobile from "./MaterialOverviewMobile";
import MaterialOverviewDesktop from "./MaterialOverviewDesktop";

interface MaterialOverviewRowProps {
    materialName: string;
    sizeRows: SizeRow[];
    totalDisplay: DisplayAmount;
    materialCostDisplay: string;
}

function MaterialOverviewRow({
    materialName,
    sizeRows,
    totalDisplay,
    materialCostDisplay,
}: MaterialOverviewRowProps) {
    return (
        <div className="border-t border-[#EADBC2] py-2.5 first:border-t-0 md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)] md:items-start md:gap-x-4 md:gap-y-2 md:border-t-0 md:py-3">
            <MaterialOverviewMobile
                materialName={materialName}
                sizeRows={sizeRows}
                totalDisplay={totalDisplay}
                materialCostDisplay={materialCostDisplay}
            />

            <MaterialOverviewDesktop
                materialName={materialName}
                sizeRows={sizeRows}
                totalDisplay={totalDisplay}
                materialCostDisplay={materialCostDisplay}
            />
        </div>
    );
}

export default MaterialOverviewRow;