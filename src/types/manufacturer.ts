import type { SchoolItem } from "./school";

export interface ManufacturerItem {
    id: number;
    name: string;
    contact_person: string;
    contact_phone: string;
    createdAt: string;
    updatedAt: string;
    status: number;
}

export interface ManufacturerWithSchools extends ManufacturerItem {
    schools: SchoolItem[];
}

export interface ManufacturerParams {
    page?: number;
    pageSize?: number;

}

export interface ManufacturerSearchParams {
    name: string
    status: number
}
