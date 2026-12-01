const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const countryName = document.getElementById("countryName");

const temperature = document.getElementById("temperature");
const feelsLike = document.getElementById("feelsLike");

const weatherIcon = document.getElementById("weatherIcon");
const weatherDescription = document.getElementById("weatherDescription");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const forecastContainer = document.getElementById("forecast");


// Weather condition information

function getWeatherInfo(code) {

    if (code === 0) {
        return {
            description: "Clear Sky",
            icon: "☀️"
        };
    }

    if (code === 1 || code === 2) {
        return {
            description: "Partly Cloudy",
            icon: "🌤️"
        };
    }

    if (code === 3) {
        return {
            description: "Cloudy",
            icon: "☁️"
        };
    }

    if (code === 45 || code === 48) {
        return {
            description: "Fog",
            icon: "🌫️"
        };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return {
            description: "Drizzle",
            icon: "🌦️"
        };
    }

    if ([61, 63, 65, 66, 67].includes(code)) {
        return {
            description: "Rain",
            icon: "🌧️"
        };
    }

    if ([71, 73, 75, 77].includes(code)) {
        return {
            description: "Snow",
            icon: "❄️"
        };
    }

    if ([80, 81, 82].includes(code)) {
        return {
            description: "Rain Showers",
            icon: "🌧️"
        };
    }

    if ([85, 86].includes(code)) {
        return {
            description: "Snow Showers",
            icon: "🌨️"
        };
    }

    if (code === 95 || code === 96 || code === 99) {
        return {
            description: "Thunderstorm",
            icon: "⛈️"
        };
    }

    return {
        description: "Unknown Weather",
        icon: "🌡️"
    };

}


// Search city

async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    message.textContent = "Loading weather information...";

    searchBtn.disabled = true;

    try {

        // Find city coordinates

        const locationURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const locationResponse = await fetch(locationURL);

        if (!locationResponse.ok) {
            throw new Error("Unable to search for the city.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = locationData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get current weather and forecast

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Display current weather

        cityName.textContent = location.name;

        countryName.textContent =
            `${location.admin1 ? location.admin1 + ", " : ""}${location.country}`;

        temperature.textContent =
            `${Math.round(weatherData.current.temperature_2m)}°C`;

        feelsLike.textContent =
            `Feels like ${Math.round(weatherData.current.apparent_temperature)}°C`;

        humidity.textContent =
            `${weatherData.current.relative_humidity_2m}%`;

        windSpeed.textContent =
            `${weatherData.current.wind_speed_10m} km/h`;

        pressure.textContent =
            `${Math.round(weatherData.current.pressure_msl)} hPa`;

        const currentWeather = getWeatherInfo(
            weatherData.current.weather_code
        );

        weatherIcon.textContent = currentWeather.icon;

        weatherDescription.textContent =
            currentWeather.description;

        // Display forecast

        displayForecast(weatherData.daily);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

    }

}


// Display 5-day forecast

function displayForecast(dailyData) {

    forecastContainer.innerHTML = "";

    for (let i = 0; i < dailyData.time.length; i++) {

        const date = new Date(
            dailyData.time[i] + "T12:00:00"
        );

        const dayName = date.toLocaleDateString(
            "en-US",
            {
                weekday: "short"
            }
        );

        const weather = getWeatherInfo(
            dailyData.weather_code[i]
        );

        const maxTemp = Math.round(
            dailyData.temperature_2m_max[i]
        );

        const minTemp = Math.round(
            dailyData.temperature_2m_min[i]
        );

        const forecastCard = document.createElement("div");

        forecastCard.className = "forecast-card";

        forecastCard.innerHTML = `
            <h3>${dayName}</h3>

            <div class="icon">
                ${weather.icon}
            </div>

            <p>${weather.description}</p>

            <p class="forecast-temp">
                ${maxTemp}° / ${minTemp}°
            </p>
        `;

        forecastContainer.appendChild(forecastCard);

    }

}


// Button click event

searchBtn.addEventListener("click", searchWeather);


// Enter key event

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});


// Load default city

cityInput.value = "Colombo";

searchWeather();