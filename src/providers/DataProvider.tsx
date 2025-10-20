"use client"

import { createContext, type ReactNode, useContext } from "react";
import { acledIISSTestdata } from "../data/srcData";
import type { Incident } from "../types";

type DataProviderProps = {
    incidentsRawData: Incident[],
}

const DataContext = createContext<DataProviderProps | null>(null);

export const DataProvider = ({ children }: { children: ReactNode }) => {

    const incidentsData = acledIISSTestdata.features.map(feature => feature.properties);

    return (
        <DataContext.Provider value={
            {
                incidentsRawData: incidentsData
            }
        }>
            {children}
        </DataContext.Provider>
    )
}

export const useData = () => {
    const context = useContext(DataContext);

    if (!context) {
        throw new Error("Data should be used only within Data Context Provider")
    }

    return context;
}