import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import "./App.css";

function DailyAnalysis({ goHome }) {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [isEdit, setIsEdit] = useState(false);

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
      cardioKm: "",
      eveningKm: "",
      morningStrength: "",
      strengthMin: "",
      caloriesBurned: "",
    },
    meals: {
      breakfast: { cal: "", protein: "", carbs: "", fats: "", desc: "" },
      lunch: { cal: "", protein: "", carbs: "", fats: "", desc: "" },
      dinner: { cal: "", protein: "", carbs: "", fats: "", desc: "" },
    },
  };

  const [data, setData] = useState(defaultData);

  // FETCH
  useEffect(() => {
    const fetchData = async () => {
      const ref = doc(db, "dailyLogs", selectedDate);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setData({ ...defaultData, ...snap.data() });
      } else {
        setData(defaultData);
      }

      setIsEdit(false); // reset edit mode
    };

    fetchData();
  }, [selectedDate]);

  const handleSave = async () => {
    const ref = doc(db, "dailyLogs", selectedDate);
    await setDoc(ref, data);
    alert("Updated ✅");
    setIsEdit(false);
  };

  // CALCULATIONS
  const weight = Number(data.weight || 0);

  const BMR = weight
    ? Math.round(10 * weight + 6.25 * 165 - 5 * 22 + 5)
    : 0;

  const caloriesNeeded = Math.round(BMR * 1.2);
  const targetCalories = caloriesNeeded - 500;

  const totalCalories =
    Number(data.meals.breakfast.cal || 0) +
    Number(data.meals.lunch.cal || 0) +
    Number(data.meals.dinner.cal || 0);

  const totalProtein =
    Number(data.meals.breakfast.protein || 0) +
    Number(data.meals.lunch.protein || 0) +
    Number(data.meals.dinner.protein || 0);

  const totalCarbs =
    Number(data.meals.breakfast.carbs || 0) +
    Number(data.meals.lunch.carbs || 0) +
    Number(data.meals.dinner.carbs || 0);

  const totalFats =
    Number(data.meals.breakfast.fats || 0) +
    Number(data.meals.lunch.fats || 0) +
    Number(data.meals.dinner.fats || 0);

  const burned = Number(data.gym.caloriesBurned || 0);

  const deficit = caloriesNeeded + burned - totalCalories;

  return (
    <div className="container">
      <h1>Daily Analysis</h1>

      <button onClick={goHome}>⬅ Back</button>

      {/* DATE */}
      <div className="card">
        <h3>Select Date</h3>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>

      {/* 🔥 EDIT BUTTON */}
      {!isEdit && (
        <button onClick={() => setIsEdit(true)}>✏️ Edit</button>
      )}

      {/* BODY */}
      <div className="card">
        <h3>Body</h3>

        {isEdit ? (
          <>
            <input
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
          </>
        ) : (
          <>
            <p>Weight: {data.weight}</p>
            <p>Waist: {data.waist}</p>
          </>
        )}
      </div>

      {/* MEALS */}
      {["breakfast", "lunch", "dinner"].map((meal) => (
        <div className="card" key={meal}>
          <h3>{meal}</h3>

          {isEdit ? (
            <>
              <input
                placeholder="Calories"
                value={data.meals[meal].cal}
                onChange={(e) =>
                  setData({
                    ...data,
                    meals: {
                      ...data.meals,
                      [meal]: {
                        ...data.meals[meal],
                        cal: e.target.value,
                      },
                    },
                  })
                }
              />

              <input
                placeholder="Protein"
                value={data.meals[meal].protein}
                onChange={(e) =>
                  setData({
                    ...data,
                    meals: {
                      ...data.meals,
                      [meal]: {
                        ...data.meals[meal],
                        protein: e.target.value,
                      },
                    },
                  })
                }
              />

              <input
                placeholder="Carbs"
                value={data.meals[meal].carbs}
                onChange={(e) =>
                  setData({
                    ...data,
                    meals: {
                      ...data.meals,
                      [meal]: {
                        ...data.meals[meal],
                        carbs: e.target.value,
                      },
                    },
                  })
                }
              />

              <input
                placeholder="Fats"
                value={data.meals[meal].fats}
                onChange={(e) =>
                  setData({
                    ...data,
                    meals: {
                      ...data.meals,
                      [meal]: {
                        ...data.meals[meal],
                        fats: e.target.value,
                      },
                    },
                  })
                }
              />
            </>
          ) : (
            <>
              <p>Calories: {data.meals[meal].cal}</p>
              <p>Protein: {data.meals[meal].protein}</p>
              <p>Carbs: {data.meals[meal].carbs}</p>
              <p>Fats: {data.meals[meal].fats}</p>
            </>
          )}
        </div>
      ))}

      {/* SUMMARY */}
      <div className="card">
        <h3>Summary</h3>

        <p>Maintenance: {caloriesNeeded}</p>
        <p>Target: {targetCalories}</p>

        <p>Consumed: {totalCalories}</p>
        <p>Burned: {burned}</p>

        <p>
          Deficit: {deficit}{" "}
          {deficit > 400 ? "🔥 GOOD" : "⚠️ IMPROVE"}
        </p>

        <p>Protein: {totalProtein}</p>
        <p>Carbs: {totalCarbs}</p>
        <p>Fats: {totalFats}</p>
      </div>

      {/* SAVE */}
      {isEdit && (
        <button className="saveBtn" onClick={handleSave}>
          Save Changes
        </button>
      )}
    </div>
  );
}

export default DailyAnalysis;