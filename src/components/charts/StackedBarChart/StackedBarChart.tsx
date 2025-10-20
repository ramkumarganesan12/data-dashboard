import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useData } from '../../../providers/DataProvider';
import { aggregateIncidentsByAdminAndSubEventType, getUniqueValuesFromColumns, sortDataAndSlice } from '../../../data/dataUtils';
import { COLORS_PALETTE } from '../../../constants';
import styles from './StackedBarChart.module.css';
import type { IncidentsGroupedByAdmin } from '../../../types';

type StackedBarChartProps = {
    selectedMonth?: string | "all";
};

export const StackedBarChart = ({ selectedMonth }: StackedBarChartProps) => {

    const { incidentsRawData } = useData();

    const groupedByAdmin = aggregateIncidentsByAdminAndSubEventType(incidentsRawData, selectedMonth);

    const getSumofIncidents = (item: IncidentsGroupedByAdmin) => {
        const incidentCounts = Object.fromEntries(
            Object.entries(item).filter(([key]) => key !== 'admin1')
        );
        return Object.values(incidentCounts).reduce<number>((sum, val) => {
            return sum + Number(val);
        }, 0);
    };

    // Calculate top 20 administrations by total incidents
    const top20Grouped = sortDataAndSlice(
        groupedByAdmin,
        getSumofIncidents,
        { size: 20 }
    );

    // Extracting keys for all event types present in the data
    const allEventSubTypes = getUniqueValuesFromColumns(incidentsRawData, "sub_event_type");

    return (
        <BarChart
            className={styles.barChart}
            responsive
            data={top20Grouped}
        >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="admin1" label={{
                value: 'Month', angle: 0, position: 'outsideTop'
            }} height={50}/>
            <YAxis width={80} label={{ value: 'Number of Incidents', angle: -90, position: 'insideCenter' }} />
            <Tooltip />
            <Legend />
            {
                Array.from(allEventSubTypes).map((eventType, index) => (
                    <Bar key={eventType} dataKey={eventType} stackId="a" fill={COLORS_PALETTE[index % 8]} />
                ))
            }
        </BarChart>
    );
};
