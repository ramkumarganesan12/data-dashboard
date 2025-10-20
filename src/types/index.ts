export type Incident = {
    data_id: number,
    event_date: string,
    year: number,
    event_type: string,
    sub_event_type: string,
    actor1: string,
    actor2?: string,
    region: string,
    country: string,
    admin1: string,
    lat: number,
    lon: number,
    fatalities: number,
}

export type IncidentsMonthlyCount = {
    month: string;
} & Partial<Record<string, number>>;

export type IncidentsGroupedByAdmin = {
    admin1: string;
} & Partial<Record<string, number>>;

export type IncidentWithTransformedMonth = Incident & {
    month: string;
}

export type GeoFeature = {
    type: "Feature",
    geometry: {
        type: "Point",
        coordinates: [number, number]
    },
    properties: Incident
}
