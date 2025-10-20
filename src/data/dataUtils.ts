import * as d3 from "d3";
import type { Incident, IncidentsGroupedByAdmin, IncidentsMonthlyCount, IncidentWithTransformedMonth } from "../types";

// Function to convert date to display format "MMM 'YY"
export const formatDateToMonthYear = (date: Date | string | number): string => {
    const newDate = new Date(date);

    if (isNaN(newDate.getTime())) {
        console.warn(`Invalid date provided: ${date}`);
    }

    return newDate.toLocaleString('en-US', { 
        month: 'short', 
        year: '2-digit'
    });
};

// Function to enrich incident data with a formatted month property
export const transformIncidentsWithMonth = (incidentsData: Incident[]): IncidentWithTransformedMonth[] => {
    return incidentsData.map(incident => {
        const month = formatDateToMonthYear(incident.event_date);
        return {
            ...incident,
            month
        };
    });
};

// Generice function to get unique values from a specified column in the data
export const getUniqueValuesFromColumns = <T, K extends keyof T>(
    data: T[], 
    key: K
): Array<T[K]> => {
    const uniqueValues = new Set<T[K]>();
    
    data.forEach(item => {
        const value = item[key];
        if (value !== null && value !== undefined) {
            uniqueValues.add(value);
        }
    });
    
    return Array.from(uniqueValues);
};

// Generic Function to sort data based on a transform function and slice to a specified size
export const sortDataAndSlice = <T>(
    data: T[],
    transformFn: (item: T) => number,
    options?: {
        size?: number;
        order?: 'asc' | 'desc';
    }
): T[] => {
    const { size, order = 'desc' } = options ?? {};

    const sorted = d3.sort(data, (a, b) => {
        const aValue = transformFn(a);
        const bValue = transformFn(b);
        return order === 'desc' ? bValue - aValue : aValue - bValue;
    });

    return size ? sorted.slice(0, size) : sorted;
};

export const aggregateIncidentsByMonthAndEventType = (incidentsData: Incident[]) => {
    const rolled = d3.rollups(
        incidentsData,
        monthGroup => d3.rollups(
            monthGroup,
            v => v.length,
            d => (d.event_type ?? "Unknown")
        ),
        d => {
            const date = new Date(d.event_date);
            return new Date(date.getFullYear(), date.getMonth(), 1).getTime();
        }
    );

    return Array.from(rolled)
        .sort(([a], [b]) => a - b) // sort Ascending by month timestamp
        .map(([monthTs, subArray]) => {
            const month = new Date(monthTs).toLocaleString('default', { month: 'short', year: '2-digit' });
            return {
                month,
                ...Object.fromEntries(subArray) as Record<string, number>
            } as IncidentsMonthlyCount;
        });
};

export const aggregateIncidentsByAdminAndSubEventType = (incidentsData: Incident[], month?: string | "all"): IncidentsGroupedByAdmin[] => {
    const filteredData = month && month !== "all" ? incidentsData.filter(incident => {
        const incidentDate = new Date(incident.event_date);
        return incidentDate.getMonth() === new Date(month).getMonth();
    }) : incidentsData;
    
    const rolled = d3.rollups(
        filteredData,
        adminGroup => d3.rollups(
            adminGroup,
            v => v.length,
            d => (d.sub_event_type ?? "Unknown")
        ),
        d => (d.admin1 ?? "Unknown")
    );

    return Array.from(rolled)
        .sort(([a], [b]) => String(a).localeCompare(String(b)))
        .map(([admin1, eventArray]) => {
            return {
                admin1,
                ...Object.fromEntries(eventArray) as Record<string, number>
            } as IncidentsGroupedByAdmin;
        });
};
