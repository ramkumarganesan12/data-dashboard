import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { type GeoPath } from "d3";
import styles from "./GeoMap.module.css";
import { useData } from "../../providers/DataProvider";
import { colombiaGeoData } from "../../data/colombiaGeoData";

type GeoMapProps = {
  width?: number;
  height?: number;
  selectedMonth?: string | "all";
};

export const GeoMap = ({ width = 600, height = 700, selectedMonth }: GeoMapProps) => {
  // Reference for writing to svg
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);

  const { incidentsRawData } = useData();

  let incidentFilteredData;

  // If month is selected, filter data
  if (selectedMonth !== "all" && selectedMonth) {
    incidentFilteredData = incidentsRawData.filter(incident => {
      const incidentDate = new Date(incident.event_date);
      return incidentDate.getMonth() === new Date(selectedMonth).getMonth();
    });
  } else {
    incidentFilteredData = incidentsRawData;
  }

  // Effect tor render the map whenever data or dimensions change
  useEffect(() => {

    const svg = d3.select(svgRef.current);
    const tooltip = d3.select(tooltipRef.current);
    tooltip.style("opacity", 0);

    svg.selectAll("*").remove();

    const projection = d3
      .geoMercator()
      .center([-73, 4])
      .scale(2000)
      .translate([width / 2, height / 2]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const path: GeoPath<any, any> = d3.geoPath().projection(projection);

    const mapGroup = svg.append("g").attr("class", "map-layer");

    mapGroup
      .append("path")
      .datum(colombiaGeoData)
      .attr("d", path)
      .attr("fill", "#ffffff")
      .attr("stroke", "#000000")
      .attr("stroke-width", 2);

    // Calculate mean fatalities and thresholds
    const meanFatalities = d3.mean(incidentFilteredData, (d) => d.fatalities) ?? 0;
    const higherThreshold = meanFatalities * 1.15; // 15% above mean
    const lowerThreshold = meanFatalities * 0.85; // 15% below mean

    // Setting the Circle size scale
    const maxFatalities = d3.max(incidentFilteredData, (d) => d.fatalities) ?? 0;
    const radiusScale = d3
      .scaleSqrt()
      .domain([0, maxFatalities])
      .range([2, 25]);

    // Color scale for fatality categories
    const colorScale = (fatalities: number) => {
      if (fatalities >= higherThreshold) return "#8b0000";
      if (fatalities <= lowerThreshold) return "#ffcccb";
      return "#e25353ff";
    };

    const pointsGroup = svg.append("g").attr("class", "points-layer");

    // Plot incident circles
    pointsGroup
      .selectAll("circle")
      .data(incidentFilteredData)
      .join("circle")
      .attr("cx", (d) => {
        const p = projection([d.lon, d.lat]);
        return p ? p[0] : 0;
      })
      .attr("cy", (d) => {
        const p = projection([d.lon, d.lat]);
        return p ? p[1] : 0;
      })
      .attr("r", (d) => radiusScale(d.fatalities ?? 0))
      .attr("fill", (d) => colorScale(d.fatalities ?? 0))
      .attr("stroke", "#333")
      .attr("stroke-width", 2)
      .attr("opacity", 0.7)
      .style("cursor", "pointer")
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        tooltip
          .style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY - 10 + "px")
          .html(`<strong>${d.admin1 ?? d.country}</strong><br/>Fatalities: ${d.fatalities}<br/>Actor1: ${d.actor1}<br/>Actor 2: ${d.actor2} <br/>Event Type: ${d.event_type}<br/>Event date: ${d.event_date}`);
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
        tooltip.style("opacity", 0);
      });

  }, [incidentFilteredData, height, width]);

  return (
    <section className={styles.mapSection}>
      <div className={styles.mapView}>
        <svg
          ref={svgRef}
          width="100%"
          viewBox="0 0 700 700"
        />
        <div
          ref={tooltipRef}
          className={styles.mapToolTip}
        />
      </div>
      <div className={styles.legend}>
        <span><span className={styles.legendColorBox} style={{ background: "#8b0000" }}></span><span>Higher Fatalities</span></span>
        <span><span className={styles.legendColorBox} style={{ background: "#ffcccb" }}></span><span>Lower Fatalities</span></span>
      </div>
    </section>
  );
}
