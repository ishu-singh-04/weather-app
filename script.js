let cityInput = document.getElementById("cityInput");
let searchbtn = document.getElementById("searchBtn");
const loadingMessage = document.getElementById("loadingMessage");

// function searchCity() {
//   const city = cityInput.value.trim();

//   if (city === "") {
//     errorMessage.textContent = "please enter a valid city name : "
//   } else {
//     console.log(city);
//     getCoordinates(city);
//   }
// }

// after adding loadingg screen during search
async function searchCity() {
  const city = cityInput.value.trim();

  if (city === "") {
    errorMessage.textContent = "Please enter a valid city name";
    clearWeather();
    return; // ye return ki wajah se aage ka function execute nhi ho raha tha iss liye inavalid city enter karen par bhi previous wweatherr display ho raha tha so call clearweather() here also
  }
  errorMessage.textContent = ""; // clearn the previous error
  clearWeather(); // clear the previous weather of city

  searchbtn.disabled = true; // search btn disable when user want to search an city
  errorMessage.textContent = ""; //Clear the previous error when a new valid search starts:
  loadingMessage.textContent = "Loading weather...";

  try {
    await getCoordinates(city);
  } finally {
    searchbtn.disabled = false; // search button will enable when we get our data
    loadingMessage.textContent = "";
  }
}

searchbtn.addEventListener("click", searchCity); // if user click on input section and enter city name we reterive a string that user enter

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchCity(); // if user press button search button also trigger
  }
});

const errorMessage = document.getElementById("errorMessage");

async function getCoordinates(city) {
  errorMessage.textContent = ""; // clear the previous error

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const location = data.results[0];

      // pehle hum kuch bhi inavalid input de rahe the to api matching se kahi ka bhi weather nikal kar de dera tha so we handle this here

      // Check whether API returned the correct city
      if (location.name.toLowerCase() === city.toLowerCase()) {
        console.log("location is:", location);

        const latitude = location.latitude;
        const longitude = location.longitude;
        const cityName = location.name;

        console.log(latitude);
        console.log(longitude);

        await getWeather(latitude, longitude, cityName);
      } else {
        errorMessage.textContent = "City not found. Please enter a valid city.";
        clearWeather();
      }
    } else {
      errorMessage.textContent = "City not found. Please enter a valid city.";
      clearWeather();
    }

    console.log("API Data:", data);
  } catch (err) {
    errorMessage.textContent = err.message;
    clearWeather();
  }
}

/* getCordinates() function ke nesting samjho yaha 
    1. API results available hain?
       YES
       location nikalo.

    2. City name match karta hai?
        YES
        Weather API call.

        NO
        Error + clearWeather().

        NO RESULTS
         aError + clearWeather(). */

async function getWeather(latitude, longitude, cityName) {
  // 1. Create API URL
  const weatherurl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

  try {
    // 2. Fetch API response
    const response = await fetch(weatherurl);
    // here http error like 404 and 500 ko fetch() automatically reject nahi karta so add response.ok for this situation '
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    // 3. Convert response into JSON
    const jsonValue = await response.json();

    // 4. Console.log the weather data
    console.log("weather report: ", jsonValue);

    // extract value from jsonValue
    const weatherDetails = {
      cityName: cityName,
      temperature: jsonValue.current.temperature_2m,
      humidity: jsonValue.current.relative_humidity_2m,
      feelslike: jsonValue.current.apparent_temperature,
      windspeed: jsonValue.current.wind_speed_10m,
      weathercode: jsonValue.current.weather_code,
      isDay: jsonValue.current.is_day,
    };

    displayWeather(weatherDetails);
    // print those value in cosole
    console.log(weatherDetails.temperature);
    console.log(weatherDetails.humidity);
    console.log(weatherDetails.feelslike);
    console.log(weatherDetails.windspeed);
    console.log(weatherDetails.weathercode);
  } catch (err) {
    console.log(err);
    errorMessage.textContent = err.message;
  }
}

// select some html element into variable using dom to display data on web page

const cityNameElement = document.getElementById("cityName");
const temperatureElement = document.getElementById("temperature");
const weatherConditionElement = document.getElementById("weatherCondition");
const humidityElement = document.getElementById("humidity");
const windSpeedElement = document.getElementById("windSpeed");
const dayStatusElement = document.getElementById("dayStatus");

function getWeatherCondition(code) {
  switch (code) {
    case 0:
      return "Clear Sky";

    case 1:
      return "Mainly Clear";

    case 2:
      return "Partly Cloudy";

    case 3:
      return "Overcast";

    case 45:
    case 48:
      return "Fog";

    case 95:
      return "Thunderstorm";

    default:
      return "Unknown Weather";
  }
}

function displayWeather(weatherDetails) {
  // Update all weather information on webpage
  const condition = getWeatherCondition(weatherDetails.weathercode);
  weatherConditionElement.textContent = condition;

  cityNameElement.textContent = weatherDetails.cityName;
  temperatureElement.textContent = `${weatherDetails.temperature}°C`;
  humidityElement.textContent = `${weatherDetails.humidity}%`;
  windSpeedElement.textContent = `${weatherDetails.windspeed} km/h`;

  if (weatherDetails.isDay === 0) {
    document.body.classList.remove("day-theme");
    document.body.classList.add("night-theme");
    dayStatusElement.textContent = "Night 🌙";
  } else {
    document.body.classList.remove("night-theme");
    document.body.classList.add("day-theme");

    dayStatusElement.textContent = "Day ☀️";
  }
}

function clearWeather(){
  cityNameElement.textContent = "";
  temperatureElement.textContent = "--°C";
  weatherConditionElement.textContent = "";
  humidityElement.textContent = "--";
  windSpeedElement.textContent = "--";
  dayStatusElement.textContent = "";
  document.body.classList.remove("day-theme", "night-theme");

}
