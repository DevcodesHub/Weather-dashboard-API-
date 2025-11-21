const apiKey = "201fd83637df10f86f9af340321e33f1" // Verified OpenWeather API key

document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value.trim();
  if (city) {
    getWeatherByCity(city);
  }
});

document.getElementById("geoBtn").addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      getWeatherByCoords(latitude, longitude);
    }, () => {
      alert("Unable to access location.");
    });
  } else {
    alert("Geolocation not supported.");
  }
});

document.getElementById("toggleTheme").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

function getWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.cod !== 200) throw new Error(data.message);
      displayWeather(data);
      getForecast(data.coord.lat, data.coord.lon);
    })
    .catch(err => {
      document.getElementById("weatherResult").innerHTML = `<p style='color:red;'>${err.message}</p>`;
    });
}

function getWeatherByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      displayWeather(data);
      getForecast(lat, lon);
    });
}

function displayWeather(data) {
  const { name, main, weather, wind } = data;
  document.getElementById("weatherResult").innerHTML = `
    <h2>${name}</h2>
    <p><strong>${weather[0].main}</strong> - ${weather[0].description}</p>
    <p>🌡️ Temp: ${main.temp}°C</p>
    <p>💧 Humidity: ${main.humidity}%</p>
    <p>💨 Wind: ${wind.speed} m/s</p>
  `;
}

function getForecast(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      const forecastHTML = data.list
        .filter((_, i) => i % 8 === 0)
        .map(item => {
          const date = new Date(item.dt * 1000);
          return `
            <div>
              <h4>${date.toDateString()}</h4>
              <p>${item.weather[0].main} - ${item.weather[0].description}</p>
              <p>🌡️ ${item.main.temp}°C</p>
            </div>
          `;
        }).join("");
      document.getElementById("forecastResult").innerHTML = `<h3>5-Day Forecast</h3>${forecastHTML}`;
    });
}