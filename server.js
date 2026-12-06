
const express = require("express");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WEATHER_API_KEY;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Get weather information
app.get("/api/weather", async (req, res) => {
    try {
        const city = req.query.city;

        if (!city) {
            return res.status(400).json({
                error: "Please enter a city name"
            });
        }

        if (!API_KEY) {
            return res.status(500).json({
                error: "Weather API key is not configured"
            });
        }

        const apiURL =
            `https://api.weatherapi.com/v1/forecast.json` +
            `?key=${API_KEY}` +
            `&q=${encodeURIComponent(city)}` +
            `&days=5` +
            `&aqi=yes` +
            `&alerts=no`;

        const response = await fetch(apiURL);
        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || "Unable to fetch weather data"
            });
        }

        // Current weather
        const current = data.current;

        // Five-day forecast
        const forecast = data.forecast.forecastday;

        // Air quality information
        const airQuality = current.air_quality || {};

        res.json({
            location: data.location,
            current: {
                temp: current.temp_c,
                feelsLike: current.feelslike_c,
                condition: current.condition.text,
                icon: current.condition.icon,
                humidity: current.humidity,
                wind: current.wind_kph,
                windDirection: current.wind_dir,
                pressure: current.pressure_mb,
                uv: current.uv,
                visibility: current.vis_km
            },

            airQuality: {
                co: airQuality.co ?? null,
                no2: airQuality.no2 ?? null,
                o3: airQuality.o3 ?? null,
                pm25: airQuality.pm2_5 ?? null,
                pm10: airQuality.pm10 ?? null,
                aqi: airQuality["us-epa-index"] ?? null
            },

            forecast: forecast.map(day => ({
                date: day.date,
                maxTemp: day.day.maxtemp_c,
                minTemp: day.day.mintemp_c,
                condition: day.day.condition.text,
                icon: day.day.condition.icon,
                chanceOfRain: day.day.daily_chance_of_rain
            }))
        });

    } catch (error) {
        console.error("Weather API error:", error);

        res.status(500).json({
            error: "Something went wrong while fetching weather"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Weathair running at http://localhost:${PORT}`);
});
