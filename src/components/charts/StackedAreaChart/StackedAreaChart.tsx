import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useData } from '../../../providers/DataProvider';
import { aggregateIncidentsByMonthAndEventType } from '../../../data/dataUtils';
import { COLORS_PALETTE } from '../../../constants';
import styles from './StackedAreaChart.module.css';

export const StackedAreaChart = () => {

    const { incidentsRawData } = useData();

    const incidentsByMonthAndEventType = aggregateIncidentsByMonthAndEventType(incidentsRawData);

    // Extracting keys for all event types present in the data
    const allEventTypes = new Set<string>();
    incidentsByMonthAndEventType.forEach(monthData => {
        Object.keys(monthData).forEach(key => {
            if (key !== 'month') {
                allEventTypes.add(key);
            }
        });
    });

    return (
        <AreaChart
            className={styles.areaChart}
            responsive
            data={incidentsByMonthAndEventType}
        >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" height={60} label={{
                value: 'Month', angle: 0, position: 'outsideTop'
            }} />
            <YAxis width="auto" label={{ value: 'Number of Incidents', angle: -90, position: 'insideLeft' }} />
            <Legend />
            <Tooltip />
            {
                Array.from(allEventTypes).map((eventType, index) => (
                    <Area key={eventType} type="monotone" dataKey={eventType} stackId="1" stroke={COLORS_PALETTE[index % 8]} fill={COLORS_PALETTE[index % 8]} />
                ))
            }
        </AreaChart>
    );
};
