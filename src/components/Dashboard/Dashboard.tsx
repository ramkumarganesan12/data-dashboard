import { useState } from "react";
import { useData } from "../../providers/DataProvider";
import { GeoMap } from "../GeoMap/GeoMap";
import { StackedBarChart } from "../charts/StackedBarChart/StackedBarChart";
import { StackedAreaChart } from "../charts/StackedAreaChart/StackedAreaChart";
import styles from "./Dashboard.module.css";
import { getUniqueValuesFromColumns, transformIncidentsWithMonth } from "../../data/dataUtils";

export const Dashboard = () => {

    const { incidentsRawData } = useData();
    const [selectedMonth, setSelectedMonth] = useState<string | "all">("all");

    // Adding a month colum for display format
    const incidentsWithMonth = transformIncidentsWithMonth(incidentsRawData);

    // Extractung unique months for filter dropdown
    const availableMonths = getUniqueValuesFromColumns(incidentsWithMonth, "month");

    return (
        <div className={styles.dashboard}>
            <div className={`card ${styles.incidentsOverview}`}>
                <div className="card-title">Monthwise Violent Incidents</div>
                <StackedAreaChart></StackedAreaChart>
            </div>
            <div className={`card ${styles.incidentsFilters}`}>
                <label htmlFor="monthSelect">Select Month:</label>
                <select
                    id="monthSelect"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                >
                    <option value={"all"}>All Months</option>
                    {
                        availableMonths.map(month => (
                            <option key={month} value={month}>{month}</option>
                        ))
                    }
                </select>
            </div>
            <div className={`card`} >
                <div className="card-title">Fatalities from Violent Incidents - {selectedMonth !== "all" ? selectedMonth : "All Months"}</div>
                <GeoMap width={700} height={600} selectedMonth={selectedMonth}></GeoMap>
            </div>
            <div className={`card`}>
                <div className="card-title">Administrations with most Incidents - {selectedMonth !== "all" ? selectedMonth : "All Months"}</div>
                <StackedBarChart selectedMonth={selectedMonth}></StackedBarChart>
            </div>
        </div>
    )
}