
export interface MockContainer {
    id: string;
    name: string;
    volume: number | null;
    price: number;
    archived: boolean;
}

export interface MockWax {
    id: string;
    name: string;
    density: number | null;
    archived: boolean;
}

export interface MockFragrance {
    id: string;
    name: string;
    density: number | null;
    archived: boolean;
}

export interface MockDye {
    id: string;
    name: string;
    density: number | null;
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

export const mockWaxes: MockWax[] = [
    {
        id: "sojavax",
        name: "Sojavax",
        archived: false,
        density: null,
    },
    {
        id: "paraffin",
        name: "Paraffin",
        archived: false,
        density: null,
    },
    {
        id: "gelevax",
        name: "Gelvax",
        archived: false,
        density: null,
    },
];

export const mockFragrances: MockFragrance[] = [
    {
        id: "golden-amber",
        name: "Golden Amber",
        archived: false,
        density: null,
    },
    {
        id: "rabarber",
        name: "Rabarber",
        archived: false,
        density: null,
    },
];

export const mockDyes: MockDye[] = [
    {
        id: "rosa",
        name: "Rosa",
        archived: false,
        density: 0.8
    },
    {
        id: "bla",
        name: "Blå",
        archived: false,
        density: null,
    },
];

export interface MockWick {
    id: string;
    name: string;
    archived: boolean;
}

export const mockWicks: MockWick[] = [
    {
        id: "wedo-12",
        name: "WEDO 12",
        archived: false,
    },
    {
        id: "wedo-13",
        name: "WEDO 13",
        archived: false,
    },
    {
        id: "swh-60",
        name: "SWH 60",
        archived: false,
    },
];