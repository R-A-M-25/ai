// "use client";

// import { useState } from "react";
// import { speakAnjali } from "../../lib/anjaliVoice";

// export default function WeatherPage() {
//   const [city, setCity] = useState("");
//   const [weather, setWeather] = useState<any | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   const getWeather = async () => {
//     if (!city.trim()) {
//       setError("Please enter a city name.");
//       setWeather(null);
//       return;
//     }

//     setError(null);
//     setWeather(null);
//     setLoading(true);

//     try {
//       const q = encodeURIComponent(city.trim());
//       const res = await fetch(`/api/weather?city=${q}`);
//       const data = await res.json();

//       console.log("weather API response:", data); // helpful for debugging

//       // OpenWeather returns e.g. { cod: "404", message: "city not found" }
//       if (data?.cod && (data.cod === "404" || data.cod === 404)) {
//         setError("City not found. Try another name.");
//         setWeather(null);
//         setLoading(false);
//         return;
//       }

//       // If there's no weather array, treat as error
//       if (!data || !Array.isArray(data.weather) || data.weather.length === 0) {
//         setError("Unexpected response from weather service.");
//         setWeather(null);
//         setLoading(false);
//         return;
//       }

//       // success
//       setWeather(data);
//     } catch (e) {
//       console.error("Weather fetch error:", e);
//       setError("Network error while fetching weather.");
//       setWeather(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="p-6">
//       <h1 className="text-2xl font-semibold mb-4">Weather</h1>

//       <div className="flex gap-2 mb-4">
//         <input
//           value={city}
//           onChange={(e) => setCity(e.target.value)}
//           className="p-2 rounded bg-gray-800 w-full"
//           placeholder="Enter city (e.g. Hyderabad)"
//         />
//         <button
//           onClick={getWeather}
//           className="bg-blue-600 px-4 py-2 rounded"
//           disabled={loading}
//         >
//           {loading ? "Searching..." : "Search"}
//         </button>
//       </div>

//       {error && <p className="text-red-400 mb-4">{error}</p>}

//       {weather && (
//         <div className="bg-gray-800 p-4 rounded-xl">
//           <h2 className="text-xl font-bold">{weather.name ?? "—"}</h2>

//           {/* guard access to nested props */}
//           <p className="text-gray-300">
//             {weather.weather && weather.weather[0] && weather.weather[0].description
//               ? String(weather.weather[0].description).toUpperCase()
//               : "No description available"}
//           </p>

//           <p className="text-lg mt-2">
//             🌡 Temperature:{" "}
//             {weather.main && typeof weather.main.temp !== "undefined"
//               ? `${weather.main.temp}°C`
//               : "N/A"}
//           </p>

//           <p>💧 Humidity: {weather.main?.humidity ?? "N/A"}%</p>
//           <p>🌬 Wind: {weather.wind?.speed ?? "N/A"} m/s</p>
//         </div>
//       )}
//     </div>
//   );
// }


"use client";

import { useState } from "react";
import { speakAnjali } from "../../lib/anjaliVoice";

export default function WeatherPage() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    setError(null);
    setWeather(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      const data = await res.json();

      if (data.cod !== 200) {
        setError(data.error || "City not found");
        setLoading(false);
        return;
      }

      setWeather(data);

      // Speak weather
      speakAnjali(
        `Ram, the weather in ${data.name} is ${data.weather[0].description}. The temperature is ${data.main.temp} degrees, humidity is ${data.main.humidity} percent.`
      );
    } catch (e) {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Weather</h1>

      <div className="flex gap-2 mb-4">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="p-2 rounded bg-gray-800 w-full"
          placeholder="Enter city (e.g. Hyderabad)"
        />
        <button
          onClick={getWeather}
          className="bg-blue-600 px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && <p className="text-red-400 mb-4">{error}</p>}

      {weather && (
        <div className="bg-gray-800 p-4 rounded-xl">
          <h2 className="text-xl font-bold">{weather.name}</h2>
          <p className="text-gray-300">
            {weather.weather[0].description.toUpperCase()}
          </p>
          <p className="text-lg mt-2">🌡 Temperature: {weather.main.temp}°C</p>
          <p>💧 Humidity: {weather.main.humidity}%</p>
          <p>🌬 Wind: {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  );
}

