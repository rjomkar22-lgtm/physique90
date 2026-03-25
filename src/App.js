import React, { useEffect, useState } from "react";
import "./App.css";
import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import DailyAnalysis from "./DailyAnalysis";
import Analytics from "./Analytics"; import PerformanceReport from "./PerformanceReport";


function App() {

  const today = new Date().toISOString().split("T")[0];

  const startDate = new Date("2026-03-18");
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 90);

  const todayDate = new Date();
  const daysCompleted = Math.floor(
    (todayDate - startDate) / (1000 * 60 * 60 * 24)
  );

  const START_WEIGHT = 111;
  const START_BMI = 40.8;
  const START_WAIST = 130;

  const defaultData = {
    weight: "",
    waist: "",

    habits: {
      brushed: false,
      detox: false,
      detoxDesc: "",
      hairCare: false,
      faceCare: false,
      studied: false,
    },

    gym: {
      morning: false,
      evening: false,
      cardioKm: "",
      eveningKm: "",
      morningStrength: "",
      strengthMin: "",
      caloriesBurned: "", // ✅ ADDED
    },

    meals: {
      breakfast: { skip: false, cal: "", protein: "", carbs: "", fats: "", desc: "" },
      lunch: { skip: false, cal: "", protein: "", carbs: "", fats: "", desc: "" },
      dinner: { skip: false, cal: "", protein: "", carbs: "", fats: "", desc: "" },
    },

    sleep: {
      sleepTime: "",
      wakeTime: "",
    },
  };

  const [data, setData] = useState(defaultData);
  const [screen, setScreen] = useState("home");
  // FETCH
  useEffect(() => {
    const fetchData = async () => {
      const ref = doc(db, "dailyLogs", today);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const dbData = snap.data();

        setData({
          ...defaultData,
          ...dbData,
          habits: { ...defaultData.habits, ...dbData.habits },
          gym: { ...defaultData.gym, ...dbData.gym },
          meals: { ...defaultData.meals, ...dbData.meals },
          sleep: { ...defaultData.sleep, ...dbData.sleep },
        });
      }
    };

    fetchData();
  }, []);

  const handleSave = async () => {
    const ref = doc(db, "dailyLogs", today);
    await setDoc(ref, data);
    alert("Saved ✅");
  };

  // 🔥 CALCULATIONS

  const weight = Number(data.weight || 0);
  const height = 1.65;

  // ✅ Dynamic BMR
  const BMR = weight
    ? Math.round(10 * weight + 6.25 * 165 - 5 * 22 + 5)
    : 0;

  const caloriesNeeded = Math.round(BMR * 1.2); // maintenance
  // 🔥 SMART DEFICIT BASED ON GOAL

  const remainingWeight = weight - 90;

  let targetDeficit = 500;

  if (remainingWeight > 15) {
    targetDeficit = 800; // aggressive start
  } else if (remainingWeight > 8) {
    targetDeficit = 600; // moderate
  } else {
    targetDeficit = 400; // slow finish
  }
  const targetCalories = caloriesNeeded - targetDeficit;

  const bmi = weight ? (weight / (height * height)).toFixed(1) : 0;

  const proteinNeeded = weight ? Math.round(weight * 1.5) : 0;

  const totalCalories =
    Number(data.meals?.breakfast?.cal || 0) +
    Number(data.meals?.lunch?.cal || 0) +
    Number(data.meals?.dinner?.cal || 0);

  const totalProtein =
    Number(data.meals?.breakfast?.protein || 0) +
    Number(data.meals?.lunch?.protein || 0) +
    Number(data.meals?.dinner?.protein || 0);

  const totalCarbs =
    Number(data.meals?.breakfast?.carbs || 0) +
    Number(data.meals?.lunch?.carbs || 0) +
    Number(data.meals?.dinner?.carbs || 0);

  const totalFats =
    Number(data.meals?.breakfast?.fats || 0) +
    Number(data.meals?.lunch?.fats || 0) +
    Number(data.meals?.dinner?.fats || 0);

  const caloriesBurned = Number(data.gym?.caloriesBurned || 0);

  const actualDeficit =
    caloriesNeeded + caloriesBurned - totalCalories;

  const totalKm =
    Number(data.gym.cardioKm || 0) + Number(data.gym.eveningKm || 0);

  // SLEEP
  let sleepHours = 0;
  if (data.sleep.sleepTime && data.sleep.wakeTime) {
    const sleep = new Date(`1970-01-01T${data.sleep.sleepTime}`);
    const wake = new Date(`1970-01-01T${data.sleep.wakeTime}`);
    let diff = (wake - sleep) / (1000 * 60 * 60);
    if (diff < 0) diff += 24;
    sleepHours = diff.toFixed(1);
  }

  const sleepStatus = sleepHours >= 7 ? "✅ GOOD" : "❌ BAD";

  // PROGRESS
  const weightLoss = (START_WEIGHT - weight).toFixed(1);
  const bmiLoss = (START_BMI - bmi).toFixed(1);
  const currentWaist = data.waist || START_WAIST;
  const waistLoss = (START_WAIST - currentWaist).toFixed(1);

  if (screen === "analysis") {
    return <DailyAnalysis goHome={() => setScreen("home")} />;
  }

  if (screen === "analytics") {
    return <Analytics goHome={() => setScreen("home")} />;
  }

  if (screen === "report") {
    return <PerformanceReport goHome={() => setScreen("home")} />;
  }

  return (
    <div className="container">
     <div className="header">
  <h1>Physique90</h1>
  <p className="owner">Owned by Omkar Joshi</p>

  <div className="topNav">
    {["home", "analysis", "analytics", "report"].map((item) => (
      <button
        key={item}
        className={screen === item ? "active" : ""}
        onClick={() => setScreen(item)}
      >
        {item}
      </button>
    ))}
  </div>
</div>
 

      {/* ACTION STRIP */}
      <div className="card">
        <h3>Challenge</h3>
        <p>{startDate.toDateString()} → {endDate.toDateString()}</p>
        <p>
          Start: Wt {START_WEIGHT} | BMI {START_BMI} | Waist {START_WAIST}
        </p>
        <p>
          Now: Wt {data.weight} | BMI {bmi} | Waist {currentWaist}
        </p>
        <p>
          Days: {daysCompleted} | ↓Wt {weightLoss} | ↓BMI {bmiLoss} | ↓Waist {waistLoss}
        </p>
      </div>

      {/* TODAY */}
      <div className="card">
        <h3>Today's Data</h3>

        <input
          type="number"
          placeholder="Weight"
          value={data.weight}
          onChange={(e) =>
            setData({ ...data, weight: e.target.value })
          }
        />

        <input
          placeholder="Waist"
          value={data.waist}
          onChange={(e) =>
            setData({ ...data, waist: e.target.value })
          }
        />
      </div>

      {/* HABITS */}
      <div className="card">
        <h3>Habits</h3>

        {[
          ["brushed", "Brushed 2 times"],
          ["hairCare", "Hair Care"],
          ["faceCare", "Face Care"],
          ["studied", "Studied"],
        ].map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={data.habits[key]}
              onChange={(e) =>
                setData({
                  ...data,
                  habits: { ...data.habits, [key]: e.target.checked },
                })
              }
            />
            {label}
          </label>
        ))}

        <label>
          <input
            type="checkbox"
            checked={data.habits.detox}
            onChange={(e) =>
              setData({
                ...data,
                habits: { ...data.habits, detox: e.target.checked },
              })
            }
          />
          Morning Detox Drink
        </label>

        <input
          placeholder="What did you drink?"
          value={data.habits.detoxDesc}
          onChange={(e) =>
            setData({
              ...data,
              habits: { ...data.habits, detoxDesc: e.target.value },
            })
          }
        />
      </div>

      {/* GYM */}
      <div className="card">
        <h3>Gym</h3>

        <input
          placeholder="Calories Burned"
          value={data.gym.caloriesBurned}
          onChange={(e) =>
            setData({
              ...data,
              gym: { ...data.gym, caloriesBurned: e.target.value },
            })
          }
        />

        <label>
          <input
            type="checkbox"
            checked={data.gym.morning}
            onChange={(e) =>
              setData({
                ...data,
                gym: { ...data.gym, morning: e.target.checked },
              })
            }
          />
          Morning
        </label>

        <input
          placeholder="Morning KM"
          value={data.gym.cardioKm}
          onChange={(e) =>
            setData({
              ...data,
              gym: { ...data.gym, cardioKm: e.target.value },
            })
          }
        />

        <input
          placeholder="Morning Strength (min)"
          value={data.gym.morningStrength}
          onChange={(e) =>
            setData({
              ...data,
              gym: { ...data.gym, morningStrength: e.target.value },
            })
          }
        />

        <label>
          <input
            type="checkbox"
            checked={data.gym.evening}
            onChange={(e) =>
              setData({
                ...data,
                gym: { ...data.gym, evening: e.target.checked },
              })
            }
          />
          Evening
        </label>

        <input
          placeholder="Evening KM"
          value={data.gym.eveningKm}
          onChange={(e) =>
            setData({
              ...data,
              gym: { ...data.gym, eveningKm: e.target.value },
            })
          }
        />

        <input
          placeholder="Evening Strength (min)"
          value={data.gym.strengthMin}
          onChange={(e) =>
            setData({
              ...data,
              gym: { ...data.gym, strengthMin: e.target.value },
            })
          }
        />

        <p>Total KM: {totalKm}</p>
      </div>

      {/* MEALS */}
      {["breakfast", "lunch", "dinner"].map((meal) => (
        <div className="card" key={meal}>
          <h3>{meal}</h3>

          <label>
            <input
              type="checkbox"
              checked={data.meals[meal].skip}
              onChange={(e) =>
                setData({
                  ...data,
                  meals: {
                    ...data.meals,
                    [meal]: {
                      ...data.meals[meal],
                      skip: e.target.checked,
                    },
                  },
                })
              }
            />
            Skip
          </label>

          {!data.meals[meal].skip && (
            <>
              <input placeholder="Calories" value={data.meals[meal].cal}
                onChange={(e) => setData({ ...data, meals: { ...data.meals, [meal]: { ...data.meals[meal], cal: e.target.value } } })} />

              <input placeholder="Protein" value={data.meals[meal].protein}
                onChange={(e) => setData({ ...data, meals: { ...data.meals, [meal]: { ...data.meals[meal], protein: e.target.value } } })} />

              <input placeholder="Carbs" value={data.meals[meal].carbs}
                onChange={(e) => setData({ ...data, meals: { ...data.meals, [meal]: { ...data.meals[meal], carbs: e.target.value } } })} />

              <input placeholder="Fats" value={data.meals[meal].fats}
                onChange={(e) => setData({ ...data, meals: { ...data.meals, [meal]: { ...data.meals[meal], fats: e.target.value } } })} />

              <input placeholder="What I ate" value={data.meals[meal].desc}
                onChange={(e) => setData({ ...data, meals: { ...data.meals, [meal]: { ...data.meals[meal], desc: e.target.value } } })} />
            </>
          )}
        </div>
      ))}

      {/* SLEEP */}
      <div className="card">
        <h3>Sleep</h3>

        <input
          type="time"
          value={data.sleep.sleepTime}
          onChange={(e) =>
            setData({
              ...data,
              sleep: { ...data.sleep, sleepTime: e.target.value },
            })
          }
        />

        <input
          type="time"
          value={data.sleep.wakeTime}
          onChange={(e) =>
            setData({
              ...data,
              sleep: { ...data.sleep, wakeTime: e.target.value },
            })
          }
        />

        <p>
          Total Sleep: {sleepHours} hrs {sleepHours ? sleepStatus : ""}
        </p>
      </div>

      {/* SUMMARY */}
      <div className="card">
        <h3>Summary</h3>

        <p>Maintenance Calories: {caloriesNeeded}</p>
        <p>Target Calories: {targetCalories}</p>
        <p>
          Target Deficit: {targetDeficit} {" "}
          {targetDeficit >= 700 ? "🔥 Aggressive" : targetDeficit >= 500 ? "⚡ Moderate" : "🟢 Light"}
        </p>

        <p>Consumed: {totalCalories}</p>
        <p>Burned: {caloriesBurned}</p>

        <p>
          Actual Deficit: {actualDeficit}{" "}
          {actualDeficit >= targetDeficit ? "✅ GOOD" : "⚠️ LOW"}
        </p>

        <p>Protein: {totalProtein}/{proteinNeeded}</p>
        <p>Carbs: {totalCarbs}</p>
        <p>Fats: {totalFats}</p>
      </div>

      <button className="saveBtn" onClick={handleSave}>
        Save Data
      </button>
    </div>
  );
}

export default App;