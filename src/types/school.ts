import type { Class, Grade } from "./students";

export interface SchoolItem {
    id: number;
    name: string;
    manufacturer_id: number;
    education_years: number;
    created_at: string;
    updated_at: string;
    type: number;
    status: number;
    grades?: Grade[]
    classes?: Class[]
}

export interface SchoolParams {
    page?: number;
    pageSize?: number;
    name?: string;
    manufacturerId?: number;
}