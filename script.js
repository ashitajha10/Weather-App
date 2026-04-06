const apiKey = `06f0b8c91abc38e081cb4c5b4b69a0a2`;

const cityElement = document.querySelector(".city");
const temperature = document.querySelector(".temp");
const windSpeed = document.querySelector(".wind-speed");
const humidity = document.querySelector(".humidity");
const visibility = document.querySelector(".visibility-distance");
const descriptionText = document.querySelector(".description-text");
const date = document.querySelector(".date");
const descriptionIcon = document.getElementById("description-icon");
const weatherContent = document.getElementById("weather-content");
const messageContainer = document.getElementById("message-container");

const formElement = document.querySelector(".search-form");
const inputElement = document.querySelector(".city-input");

async function fetchWeatherData(city) {
    try {
        messageContainer.classList.add("hidden");
        weatherContent.classList.add("hidden");
        
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
        );

        if (!response.ok) {
            throw new Error("City not found");
        }
        
        const data = await response.json();
        updateWeatherUI(data);
    } catch(error) {
        console.error(error);
        weatherContent.classList.add("hidden");
        messageContainer.classList.remove("hidden");
        messageContainer.textContent = "City not found. Please try again.";
        messageContainer.style.animation = "none"; // Stop pulse animation on error
    }
}

async function fetchWeatherByCoordinates(lat, lon) {
    try {
        messageContainer.classList.add("hidden");
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
        );
        if (!response.ok) throw new Error("Unable to fetch data");
        const data = await response.json();
        updateWeatherUI(data);
    } catch(error) {
        messageContainer.classList.remove("hidden");
        messageContainer.textContent = "Unable to fetch local weather.";
        messageContainer.style.animation = "none";
    }
}

function getWeatherIconName(weatherMain) {
    switch (weatherMain.toLowerCase()) {
        case 'clear': return 'fa-sun';
        case 'clouds': return 'fa-cloud';
        case 'rain': return 'fa-cloud-rain';
        case 'drizzle': return 'fa-cloud-sun-rain';
        case 'thunderstorm': return 'fa-bolt';
        case 'snow': return 'fa-snowflake';
        case 'mist': 
        case 'smoke': 
        case 'haze': 
        case 'dust': 
        case 'fog': return 'fa-smog';
        default: return 'fa-cloud';
    }
}

function updateWeatherUI(data) {
    weatherContent.classList.remove("hidden");
    messageContainer.classList.add("hidden");

    cityElement.textContent = data.name;
    temperature.textContent = `${Math.round(data.main.temp)}°`;
    windSpeed.textContent = `${data.wind.speed} km/h`;
    humidity.textContent = `${data.main.humidity}%`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    
    // Capitalize first letter of description
    const desc = data.weather[0].description;
    descriptionText.textContent = desc.charAt(0).toUpperCase() + desc.slice(1);

    const currentDate = new Date();
    date.textContent = currentDate.toDateString();
    
    const weatherIconName = getWeatherIconName(data.weather[0].main);
    descriptionIcon.innerHTML = `<i class="fa-solid ${weatherIconName}"></i>`;
}

formElement.addEventListener("submit", function (e) {
    e.preventDefault();
    const city = inputElement.value.trim();
    if (city !== '') {
        // give a fetching feedback
        weatherContent.classList.add("hidden");
        messageContainer.classList.remove("hidden");
        messageContainer.textContent = "Fetching weather...";
        messageContainer.style.animation = "pulse 1.5s infinite ease-in-out";
        
        fetchWeatherData(city);
        inputElement.value = "";
    }
});

// Initialize with user's geolocation or a default city
window.addEventListener("load", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchWeatherByCoordinates(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                fetchWeatherData("New Delhi"); // Fallback
            },
            { timeout: 3000 } // Add a 3 second timeout so it doesn't hang indefinitely
        );
    } else {
        fetchWeatherData("New Delhi");
    }
});
