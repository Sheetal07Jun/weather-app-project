
const loader = document.getElementById("loader");
function showLoader() {
    loader.classList.remove("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
}


const apiKey = "c7016186146fb35165a565de25613fa6";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherContainer = document.getElementById("weatherContainer");
const forecastContainer = document.getElementById("forecastContainer");
const errorMsg = document.getElementById("errorMsg");
const toggleUnit = document.getElementById("toggleUnit");
const recentContainer = document.getElementById("recentContainer");
const recentCities = document.getElementById("recentCities");

let currentTempC = null;
let isCelsius = true;

/* ---------------- SEARCH BUTTON ---------------- */

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) {
        showError("Please enter a valid city name.");
        return;
    }
    fetchWeatherByCity(city);
});

/* ---------------- CURRENT LOCATION ---------------- */

locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        showError("Geolocation not supported.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoords(latitude, longitude);
        },
        () => showError("Location access denied.")
    );
});


/* ---------------- FETCH WEATHER BY CITY ---------------- */

async function fetchWeatherByCity(city) {
    if (!navigator.onLine) {
        showError("No internet connection.");
        return;
    }
    showLoader();
    try {
        hideError();

        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );

        if (!res.ok) throw new Error("City not found.");

        const data = await res.json();
        displayWeather(data);
        fetchForecast(city);
        saveRecent(city);

    } catch (err) {
        showError(err.message);
    }
    finally{
        hideLoader();
    }
    
}

/* ---------------- FETCH WEATHER BY COORDS ---------------- */

async function fetchWeatherByCoords(lat, lon) {
    try {
        hideError();

        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );
        if(!res.ok) throw new error("Unable to fetch weather.");

        const data = await res.json();
        displayWeather(data);
        fetchForecast(data.name);

    } catch {
        showError("Unable to fetch weather.");
    }
}

/* ---------------- DISPLAY WEATHER ---------------- */

function displayWeather(data) {
    weatherContainer.classList.remove("hidden");

    document.getElementById("cityName").textContent = data.name;
    document.getElementById("weatherDescription").textContent =
        data.weather[0].description;

    currentTempC = data.main.temp;
    document.getElementById("temperature").textContent =
        `${currentTempC.toFixed(1)} °C`;

    document.getElementById("humidity").textContent = data.main.humidity;
    document.getElementById("wind").textContent = data.wind.speed;

    // Extreme temperature alert
    if (currentTempC > 40) {
        showError("⚠ Extreme Heat Alert! Stay Hydrated.");
    }

    changeBackground(data.weather[0].main);
}

/* ---------------- FORECAST ---------------- */

async function fetchForecast(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!res.ok) throw new Error("Forecast unavailable.");

    const data = await res.json();
    forecastContainer.innerHTML = "";

    const dailyData = data.list.filter(item =>
      item.dt_txt.includes("12:00:00")
    );

    dailyData.slice(0, 5).forEach(day => {
      const icon = day.weather[0].icon;

      const card = document.createElement("div");
      card.className =
        "bg-white/30 backdrop-blur-lg p-4 rounded-xl text-center hover:scale-105 transition duration-300 shadow-lg";

      card.innerHTML = `
        <p class="font-semibold">${day.dt_txt.split(" ")[0]}</p>
        <img class="mx-auto w-16"
             src="https://openweathermap.org/img/wn/${icon}@2x.png">
        <p>${day.main.temp.toFixed(1)} °C</p>
        <p>💨 ${day.wind.speed} m/s</p>
        <p>💧 ${day.main.humidity}%</p>
      `;

      forecastContainer.appendChild(card);
    });

  } catch (error) {
    showError(error.message);
  }
}

/* ---------------- TEMPERATURE TOGGLE ---------------- */

toggleUnit.addEventListener("click", () => {
    if (currentTempC === null) return;

    if (isCelsius) {
        const f = (currentTempC * 9) / 5 + 32;
        document.getElementById("temperature").textContent =
            `${f.toFixed(1)} °F`;
        toggleUnit.textContent = "°C";
    } else {
        document.getElementById("temperature").textContent =
            `${currentTempC.toFixed(1)} °C`;
        toggleUnit.textContent = "°F";
    }

    isCelsius = !isCelsius;
});

/* ---------------- RECENT SEARCH (LOCAL STORAGE) ---------------- */

function saveRecent(city) {
    let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

    if (!cities.includes(city)) {
        cities.unshift(city);
        if (cities.length > 5) cities.pop();
    }

    localStorage.setItem("recentCities", JSON.stringify(cities));
    loadRecent();
}

function loadRecent() {
    let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

    if (cities.length === 0) {
        recentContainer.classList.add("hidden");
        return;
    }

    recentContainer.classList.remove("hidden");
    recentCities.innerHTML = `<option disabled selected>Recent Cities</option>`;

    cities.forEach(city => {
        const option = document.createElement("option");
        option.value = city;
        option.textContent = city;
        recentCities.appendChild(option);
    });
}

recentCities.addEventListener("change", (e) => {
    fetchWeatherByCity(e.target.value);
});

/* ---------------- BACKGROUND CHANGE ---------------- */

function changeBackground(condition) {
    const body = document.body;
    const rainOverlay = document.getElementById("rainOverlay");

    rainOverlay.style.display = "none";

    if (condition === "Rain") {
        body.className =
            "min-h-screen bg-gradient-to-br from-gray-800 to-blue-900 flex items-center justify-center p-4 transition-all duration-500";
        rainOverlay.style.display = "block";
    } else if (condition === "Clear") {
        body.className =
            "min-h-screen bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center p-4 transition-all duration-500";
    } else {
        body.className =
            "min-h-screen bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 flex items-center justify-center p-4 transition-all duration-500";
    }

    
}

/* ---------------- ERROR HANDLING ---------------- */

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");

  setTimeout(() => {
    errorMsg.classList.add("hidden");
  }, 4000);
}

function hideError(){
    errorMsg.classList.add("hidden");
}

/* ---------------- INITIAL LOAD ---------------- */

window.onload = loadRecent;






