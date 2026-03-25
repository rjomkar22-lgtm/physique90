import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import "./App.css";

function PerformanceReport({ goHome }) {
  const [logs, setLogs] = useState([]);
  const [range, setRange] = useState(7);
  const [data, setData] = useState([]);

  const [custom, setCustom] = useState({
    from: "",
    to: "",
  });

  // FETCH
  useEffect(() => {
    const fetch = async () => {
      const snap = await getDocs(collection(db, "dailyLogs"));
      let temp = [];

      snap.forEach((doc) => {
        const d = doc.data();

        const weight = Number(d.weight || 0);
        const waist = Number(d.waist || 0);

        const calories =
          Number(d.meals?.breakfast?.cal || 0) +
          Number(d.meals?.lunch?.cal || 0) +
          Number(d.meals?.dinner?.cal || 0);

        const protein =
          Number(d.meals?.breakfast?.protein || 0) +
          Number(d.meals?.lunch?.protein || 0) +
          Number(d.meals?.dinner?.protein || 0);

        const carbs =
          Number(d.meals?.breakfast?.carbs || 0) +
          Number(d.meals?.lunch?.carbs || 0) +
          Number(d.meals?.dinner?.carbs || 0);

        const burned = Number(d.gym?.caloriesBurned || 0);
        const deficit = burned + 1800 - calories;

        const bmi = weight ? (weight / (1.65 * 1.65)).toFixed(1) : 0;

        temp.push({
          date: doc.id,
          weight,
          waist,
          bmi,
          protein,
          carbs,
          calories,
          deficit,
          smoking: Number(d.smokingCount || 0),
          sleep: Number(d.sleepHours || 0),
          raw: d,
        });
      });

      temp.sort((a, b) => new Date(a.date) - new Date(b.date));
      setLogs(temp);
    };

    fetch();
  }, []);

  // RANGE FILTER
  useEffect(() => {
    if (custom.from && custom.to) {
      const filtered = logs.filter(
        (d) => d.date >= custom.from && d.date <= custom.to
      );
      setData(filtered);
    } else {
      setData(logs.slice(-range));
    }
  }, [range, logs, custom]);

  const avg = (arr, key) =>
    arr.reduce((a, b) => a + b[key], 0) / (arr.length || 1);

  const weightLoss =
    data.length > 1
      ? (data[0].weight - data[data.length - 1].weight).toFixed(1)
      : 0;

  const waistLoss =
    data.length > 1
      ? (data[0].waist - data[data.length - 1].waist).toFixed(1)
      : 0;

  const bmiLoss =
    data.length > 1
      ? (data[0].bmi - data[data.length - 1].bmi).toFixed(1)
      : 0;

  const bestDay = data.reduce((a, b) =>
    b.deficit > a.deficit ? b : a,
    data[0] || {}
  );

  const worstDay = data.reduce((a, b) =>
    b.deficit < a.deficit ? b : a,
    data[0] || {}
  );

  const total = {
    calories: data.reduce((a, b) => a + b.calories, 0),
    protein: data.reduce((a, b) => a + b.protein, 0),
    carbs: data.reduce((a, b) => a + b.carbs, 0),
    deficit: data.reduce((a, b) => a + b.deficit, 0),
    smoking: data.reduce((a, b) => a + b.smoking, 0),
  };

  return (
    <div className="container">
      <h1>Performance Report</h1>
      <button onClick={goHome}>⬅ Back</button>

      {/* RANGE BUTTONS */}
      <div className="card">
        <h3>Select Range</h3>
        {[7, 15, 30, 90].map((r) => (
          <button key={r} onClick={() => setRange(r)}>
            {r} Days
          </button>
        ))}
      </div>

      {/* CUSTOM RANGE */}
      <div className="card">
        <h3>Custom Range</h3>
        <input
          type="date"
          onChange={(e) =>
            setCustom({ ...custom, from: e.target.value })
          }
        />
        <input
          type="date"
          onChange={(e) =>
            setCustom({ ...custom, to: e.target.value })
          }
        />
      </div>

      {/* MULTI GRAPH */}
      <div className="card">
        <h3>Overall Trends</h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid stroke="#444" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line dataKey="weight" stroke="#22c55e" />
            <Line dataKey="waist" stroke="#ef4444" />
            <Line dataKey="bmi" stroke="#f59e0b" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* INSIGHTS */}
      <div className="card">
        <h3>Insights</h3>

        <h2>{weightLoss} kg</h2>
        <p>📏 Waist: {waistLoss} cm</p>
        <p>📉 BMI: {bmiLoss}</p>
        <p>🔥 Avg Deficit: {avg(data, "deficit").toFixed(0)}</p>
        <p>🍗 Avg Protein: {avg(data, "protein").toFixed(0)}</p>
        <p>😴 Avg Sleep: {avg(data, "sleep").toFixed(1)}</p>
      </div>

      {/* BEST / WORST */}
      <div className="card">
        <h3>Performance Days</h3>

        <p>
          🔥 Best: {bestDay.date} ({bestDay.deficit})
        </p>

        <p>
          ⚠️ Worst: {worstDay.date} ({worstDay.deficit})
        </p>
      </div>

      {/* BEST DAY FULL BREAKDOWN */}
      <div className="card">
        <h3>Best Day Full Breakdown</h3>

        <p>Calories: {bestDay.calories}</p>
        <p>Protein: {bestDay.protein}</p>
        <p>Carbs: {bestDay.carbs}</p>
        <p>Deficit: {bestDay.deficit}</p>
        <p>Smoking: {bestDay.smoking}</p>
      </div>

      {/* TOTAL SUMMARY */}
      <div className="card">
        <h3>Total Summary</h3>

        <p>Total Calories: {total.calories}</p>
        <p>Total Protein: {total.protein}</p>
        <p>Total Carbs: {total.carbs}</p>
        <p>Total Deficit: {total.deficit}</p>
        <p>Total Smoking: {total.smoking}</p>

        <p>📉 Weight Loss: {weightLoss} kg</p>
        <p>📏 Waist Loss: {waistLoss} cm</p>
      </div>
    </div>
  );
}

export default PerformanceReport;