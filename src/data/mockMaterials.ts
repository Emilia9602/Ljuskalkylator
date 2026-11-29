export interface MockContainer {
    id: string;
    name: string;
    volume: number | null;
    price: number;
    archived: boolean;
}

export const mockContainers: MockContainer[] = [
    {
        id: "glasburk-200",
        name: "Glasburk 200 ml",
        volume: 200,
        price: 15,
        archived: false,
    },
    {
        id: "glasburk-120",
        name: "Glasburk 120 ml",
        volume: 120,
        price: 12,
        archived: false,
    },
    {
        id: "glasburk-utan-volym",
        name: "Glasburk, utan registrerad volym",
        volume: null,
        price: 14,
        archived: false,
    },
];