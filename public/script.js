
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

// Search button
searchBtn.addEventListener("click", () => {
    searchWeather();
});

// Press Enter to search
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchWeather();
    }
});

async function searchWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    try {
        message.textContent = "Loading weather information...";
        searchBtn.disabled = true;

        const response = await fetch(
            `/api/weather?city=${encodeURIComponent(city)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to fetch weather");
        }

        message.textContent = "";

        displayCurrentWeather(data);
        displayForecast(data.forecast);
        displayAirQuality(data.airQuality);

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
}


// Display current weather
function displayCurrentWeather(data) {

    const location = data.location;
    const weather = data.current;

    document.getElementById("cityName").textContent =
        location.name;

    document.getElementById("countryName").textContent =
        location.country;

    document.getElementById("temperature").textContent =
        `${weather.temp}°C`;

    document.getElementById("condition").textContent =
        weather.condition;

    document.getElementById("weatherIcon").src =
        "https:" + weather.icon;

    document.getElementById("feelsLike").textContent =
        `${weather.feelsLike}°C`;

    document.getElementById("humidity").textContent =
        `${weather.humidity}%`;

    document.getElementById("wind").textContent =
        `${weather.wind} km/h (${weather.windDirection})`;

    document.getElementById("pressure").textContent =
        `${weather.pressure} mb`;

    document.getElementById("uv").textContent =
        weather.uv;

    document.getElementById("visibility").textContent =
        `${weather.visibility} km`;
}


// Display five-day forecast
function displayForecast(forecast) {

    const container =
        document.getElementById("forecastContainer");

    container.innerHTML = "";

    forecast.forEach(day => {

        const card = document.createElement("div");

        card.className = "forecast-card";

        const date = new Date(day.date + "T00:00:00");

        const formattedDate = date.toLocaleDateString(
            "en-US",
            {
                weekday: "short",
                month: "short",
                day: "numeric"
            }
        );

        const dateElement = document.createElement("p");
        dateElement.textContent = formattedDate;

        const icon = document.createElement("img");
        icon.src = "https:" + day.icon;
        icon.alt = day.condition;

        const condition = document.createElement("p");
        condition.textContent = day.condition;

        const temperature = document.createElement("h3");
        temperature.textContent =
            `${day.maxTemp}°C / ${day.minTemp}°C`;

        const rain = document.createElement("p");
        rain.textContent =
            `Rain: ${day.chanceOfRain}%`;

        card.append(
            dateElement,
            icon,
            condition,
            temperature,
            rain
        );

        container.appendChild(card);
    });
}


// Display air quality
function displayAirQuality(air) {

    const aqi = air.aqi;

    document.getElementById("aqi").textContent =
        aqi === null ? "N/A" : aqi;

    document.getElementById("aqiStatus").textContent =
        getAQIStatus(aqi);

    document.getElementById("pm25").textContent =
        formatValue(air.pm25);

    document.getElementById("pm10").textContent =
        formatValue(air.pm10);

    document.getElementById("no2").textContent =
        formatValue(air.no2);

    document.getElementById("o3").textContent =
        formatValue(air.o3);

    document.getElementById("co").textContent =
        formatValue(air.co);
}


// Convert AQI index into readable status
function getAQIStatus(aqi) {

    if (aqi === null) return "Unavailable";

    const statuses = {
        1: "Good",
        2: "Moderate",
        3: "Unhealthy for Sensitive Groups",
        4: "Unhealthy",
        5: "Very Unhealthy",
        6: "Hazardous"
    };

    return statuses[aqi] || "Unknown";
}


// Handle unavailable measurements
function formatValue(value) {
    return value === null ? "N/A" : Number(value).toFixed(2);
}
