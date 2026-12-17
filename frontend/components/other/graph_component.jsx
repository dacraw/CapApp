import React, { Component, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useMatch, useParams } from "react-router";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

// Change from the previous point to the point at `index`, as strings with two
// decimals. The percentage is 0 when the previous value is 0 (e.g. the first day
// a portfolio holds anything), instead of Infinity or NaN.
export const dayChange = (chart, index) => {
  const current = chart[index] ? Number(chart[index].vw) || 0 : 0;
  const previous = index > 0 && chart[index - 1] ? Number(chart[index - 1].vw) || 0 : current;
  const dollars = current - previous;
  const percentage = previous === 0 ? 0 : (dollars / previous) * 100;
  return { dollarChange: dollars.toFixed(2), percentageChange: percentage.toFixed(2) };
};

export const formatDate = (label) =>
  new Date(`${label}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

// The ranges the graph can show, each a number of calendar days back from the
// latest point. The API sends a year of daily points; the graph slices out the rest.
export const RANGES = [
  { label: "1W", days: 7 },
  { label: "1M", days: 30 },
  { label: "3M", days: 91 },
  { label: "1Y", days: 365 },
];
const DEFAULT_RANGE = "1M";

// Index of the first point within `days` days of the chart's last point
export const rangeStart = (chart, days) => {
  if (!chart.length) return 0;
  // UTC, so the date math doesn't shift a day in time zones ahead of UTC
  const last = new Date(`${chart[chart.length - 1].label}T00:00:00Z`);
  last.setUTCDate(last.getUTCDate() - days);
  const cutoff = last.toISOString().slice(0, 10);
  const index = chart.findIndex((point) => point.label >= cutoff);
  return index === -1 ? 0 : index;
};

const GraphComponent = (props) => {
  const [price, setPrice] = useState(props.stock.price);
  const [dollarChange, setDollarChange] = useState(props.stock.dollarChange);
  const [percentageChange, setPercentageChange] = useState(
    props.stock.percentageChange
  );
  const [timeframe, setTimeframe] = useState("Today");
  const [range, setRange] = useState(DEFAULT_RANGE);

  useEffect(() => {
    setPrice(props.stock.price);
    setDollarChange(props.stock.dollarChange);
    setPercentageChange(props.stock.percentageChange);
    setTimeframe("Today");
  }, [
    props.stock.price,
    props.stock.dollarChange,
    props.stock.percentageChange,
  ]);

  const chart = props.stock.chart || [];
  const start = rangeStart(
    chart,
    RANGES.find((option) => option.label === range).days
  );

  // Hovering a point shows that day's value and its change from the day before.
  // The index is into the shown range, so offset it into the full chart: the
  // first shown day's change still uses the day before it.
  const handleEnter = (e) => {
    if (e.activeTooltipIndex == null) return null;
    const index = Number(e.activeTooltipIndex) + start;
    if (index == null || !chart[index]) return null;
    const change = dayChange(chart, index);
    setPrice(parseFloat(chart[index].vw));
    setDollarChange(change.dollarChange);
    setPercentageChange(change.percentageChange);
    setTimeframe(formatDate(chart[index].label));
  };

  const handleLeave = (value) => {
    setPrice(value);
    setDollarChange(props.stock.dollarChange);
    setPercentageChange(props.stock.percentageChange);
    setTimeframe("Today");
  };

  const formatMoney = (number) =>
    (Number(number) || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const { stock } = props;

  if (!stock || !stock.chart) return null;

  const data = stock.chart.slice(start);
  if (!data.length) return null;

  function CustomTooltip({ label, active }) {
    if (active) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`${label}`}</p>
        </div>
      );
    }

    return null;
  }

  const strokeColor = stock.dollarChange >= 0 ? "rgb(16, 197, 40)" : "#ff4f0b";
  // Follows the change being shown (today's, or the hovered day's)
  const changeColor = Number(dollarChange) >= 0 ? "rgb(16, 197, 40)" : "#ff4f0b";
  const dollarChangeDirection =
    stock.dollarChange >= 0 ? "" : "negative-change";
  return (
    <section className="stock-graph">
      <h2 className="company-name">{stock.company ? stock.company : ""}</h2>
      <h2 className="current-price">${formatMoney(price)}</h2>
      <h2 className="percentage-change">
        <span className="dollar" style={{ color: changeColor }}>
          {Number(dollarChange) < 0 ? "-" : ""}${formatMoney(Math.abs(Number(dollarChange) || 0))}
        </span>
        <span className="percentage" style={{ color: changeColor }}>
          ({isFinite(percentageChange) ? percentageChange : "0.00"}%)
        </span>
        <span className="timeframe">{timeframe}</span>
      </h2>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart
          className="stock-graph"
          onMouseMove={handleEnter}
          onMouseLeave={() => handleLeave(stock.price)}
          data={data}
        >
          <Line
            isAnimationActive={false}
            connectNulls={true}
            type="linear"
            dataKey="vw"
            stroke={strokeColor}
            dot={false}
            strokeWidth="2"
          />
          <ReferenceLine
            y={data[0].open}
            stroke="rgb(184, 181, 181)"
            strokeDasharray="3 3"
          />
          <XAxis hide={true} dataKey="label" />
          <YAxis domain={["auto", "auto"]} hide={true} />
          <Tooltip
            wrapperStyle={{ left: -30, fontSize: ".8em" }}
            isAnimationActive={false}
            filterNull={true}
            position={{ y: -20 }}
            content={<CustomTooltip />}
            payload={[{ name: "label", value: "vw" }]}
          />
        </LineChart>
      </ResponsiveContainer>
      <ul className="time-frame">
        {RANGES.map((option) => (
          <li key={option.label}>
            <button
              type="button"
              className={`${option.label === range ? "selected" : ""} ${dollarChangeDirection}`}
              aria-pressed={option.label === range}
              onClick={() => setRange(option.label)}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default GraphComponent;
