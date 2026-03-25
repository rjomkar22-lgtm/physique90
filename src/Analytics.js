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
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import "./App.css";

function Analytics({ goHome }) {
    const [logs, setLogs] = useState([]);
    const [weekly, setWeekly] = useState({});
    const [monthly, setMonthly] = useState({});
    const [insights, setInsights] = useState([]);
    const [flow, setFlow] = useState({});
    const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444"];
    const START_WEIGHT = 111;
    const TARGET_WEIGHT = 90;
    const CHALLENGE_DAYS = 90;
    const START_DATE = new Date("2026-03-18");
    useEffect(() => {
        const fetchAll = async () => {
            const snapshot = await getDocs(collection(db, "dailyLogs"));

            let temp = [];

            snapshot.forEach((doc) => {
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

                const bmi = weight ? (weight / (1.65 * 1.65)).toFixed(1) : 0;

                const BMR = weight
                    ? 10 * weight + 6.25 * 165 - 5 * 22 + 5
                    : 0;
                const maintenance = Math.round(BMR * 1.2);
                const deficit = maintenance + burned - calories;

                let sleepHours = 0;
                if (d.sleep?.sleepTime && d.sleep?.wakeTime) {
                    const sleep = new Date(`1970-01-01T${d.sleep.sleepTime}`);
                    const wake = new Date(`1970-01-01T${d.sleep.wakeTime}`);
                    let diff = (wake - sleep) / (1000 * 60 * 60);
                    if (diff < 0) diff += 24;
                    sleepHours = diff.toFixed(1);
                }

                const smoking = Number(d.smokingCount || 0);

                temp.push({
                    date: doc.id,
                    weight,
                    bmi,
                    waist,
                    calories,
                    protein,
                    carbs,
                    deficit,
                    sleep: Number(sleepHours),
                    smoking,
                });
            });

            temp.sort((a, b) => new Date(a.date) - new Date(b.date));

            setLogs(temp);

            // 🔥 WEEKLY
            const last7 = temp.slice(-7);
            const weeklyData = {
                avgWeight: last7.reduce((a, b) => a + b.weight, 0) / (last7.length || 1),
                avgDeficit: last7.reduce((a, b) => a + b.deficit, 0) / (last7.length || 1),
                avgProtein: last7.reduce((a, b) => a + b.protein, 0) / (last7.length || 1),
                avgSleep: last7.reduce((a, b) => a + b.sleep, 0) / (last7.length || 1),
            };
            setWeekly(weeklyData);

            // 🔥 MONTHLY
            const last30 = temp.slice(-30);
            const monthlyData = {
                avgWeight: last30.reduce((a, b) => a + b.weight, 0) / (last30.length || 1),
                avgDeficit: last30.reduce((a, b) => a + b.deficit, 0) / (last30.length || 1),
                avgProtein: last30.reduce((a, b) => a + b.protein, 0) / (last30.length || 1),
            };
            setMonthly(monthlyData);

            // 🔥 AI INSIGHTS
            let ai = [];

            if (weeklyData.avgProtein < 100)
                ai.push("⚠️ Protein intake low — increase protein");

            if (weeklyData.avgSleep < 6)
                ai.push("😴 Sleep is low — recovery affected");

            if (weeklyData.avgDeficit < 300)
                ai.push("⚠️ Deficit too low — fat loss slow");

            if (weeklyData.avgDeficit > 800)
                ai.push("🔥 High deficit — risk of muscle loss");

            if (last7.length >= 2 && last7[last7.length - 1].weight < last7[0].weight)
                ai.push("🔥 Weight dropping — great progress!");

            if (ai.length === 0)
                ai.push("✅ Everything looks balanced — keep going!");

            setInsights(ai);
            // 🔥 TARGET vs ACTUAL FLOW

            const today = new Date();

            const daysPassed = Math.floor(
                (today - START_DATE) / (1000 * 60 * 60 * 24)
            );

            const totalLossNeeded = START_WEIGHT - TARGET_WEIGHT;
            const dailyLossTarget = totalLossNeeded / CHALLENGE_DAYS;

            // expected weight today
            const expectedWeight =
                START_WEIGHT - dailyLossTarget * daysPassed;

            // actual latest weight
            const actualWeight =
                temp.length ? temp[temp.length - 1].weight : START_WEIGHT;

            // difference
            const diff = (actualWeight - expectedWeight).toFixed(1);

            setFlow({
                expectedWeight,
                actualWeight,
                diff,
            });
        };

        fetchAll();
    }, []);

    const renderChart = (title, dataKey, color) => (
        <div className="card">
            <h3>{title}</h3>

            <ResponsiveContainer width="100%" height={250}>
                <LineChart data={logs}>
                    <CartesianGrid stroke="#444" strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );

    const macroData = [
        { name: "Protein", value: logs.reduce((a, b) => a + b.protein, 0) },
        { name: "Carbs", value: logs.reduce((a, b) => a + b.carbs, 0) },
    ];

    const smokingData = [
        { name: "Smoking", value: logs.reduce((a, b) => a + b.smoking, 0) },
        { name: "Clean Days", value: logs.length },
    ];

    return (
        <div className="container">
            <h1>Analytics</h1>

            <button onClick={goHome}>⬅ Back</button>


            <div className="card">
                <h3>Target vs Actual Progress</h3>

                <p>Expected Weight: {flow.expectedWeight?.toFixed(1)} kg</p>
                <p>Current Weight: {flow.actualWeight} kg</p>

                <p>
                    Difference: {flow.diff} kg{" "}
                    {flow.diff > 0 ? "⚠️ Behind Plan" : "🔥 Ahead of Plan"}
                </p>
            </div>
            {/* 🔥 AI INSIGHTS */}
            <div className="card">
                <h3>AI Insights</h3>
                {insights.map((i, idx) => (
                    <p key={idx}>{i}</p>
                ))}
            </div>

            {/* 🔥 WEEKLY */}
            <div className="card">
                <h3>Weekly Summary</h3>
                <p>Avg Weight: {weekly.avgWeight?.toFixed(1)}</p>
                <p>Avg Deficit: {weekly.avgDeficit?.toFixed(0)}</p>
                <p>Avg Protein: {weekly.avgProtein?.toFixed(0)}</p>
                <p>Avg Sleep: {weekly.avgSleep?.toFixed(1)}</p>
            </div>

            {/* 🔥 MONTHLY */}
            <div className="card">
                <h3>Monthly Summary</h3>
                <p>Avg Weight: {monthly.avgWeight?.toFixed(1)}</p>
                <p>Avg Deficit: {monthly.avgDeficit?.toFixed(0)}</p>
                <p>Avg Protein: {monthly.avgProtein?.toFixed(0)}</p>
            </div>

            {/* 🔥 PIE CHART */}
            <div className="card">
                <h3>Macro Distribution</h3>

                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie data={macroData} dataKey="value" outerRadius={80}>
                            {macroData.map((entry, index) => (
                                <Cell key={index} fill={COLORS[index]} />
                            ))}
                        </Pie>
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* 🔥 SMOKING PIE */}
            <div className="card">
                <h3>Smoking Overview</h3>

                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie data={smokingData} dataKey="value" outerRadius={80}>
                            {smokingData.map((entry, index) => (
                                <Cell key={index} fill={COLORS[index]} />
                            ))}
                        </Pie>
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* 🔥 ALL TRENDS */}
            {renderChart("Weight Trend", "weight", "#22c55e")}
            {renderChart("BMI Trend", "bmi", "#f59e0b")}
            {renderChart("Waist Trend", "waist", "#ef4444")}
            {renderChart("Calorie Deficit", "deficit", "#3b82f6")}
            {renderChart("Protein Intake", "protein", "#a855f7")}
            {renderChart("Carbs Intake", "carbs", "#06b6d4")}
            {renderChart("Sleep Trend", "sleep", "#84cc16")}
            {renderChart("Smoking Trend", "smoking", "#f97316")}
        </div>
    );
}

export default Analytics;