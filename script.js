const form = document.getElementById("form");
const input = document.getElementById("query");
const btn = document.getElementById("btn");
const card = document.getElementById("card");

function codeToInfo(code){

    if(code === 0){
        return {
            label:"Clear Sky",
            emoji:"☀️"
        };
    }

    if([1,2].includes(code)){
        return {
            label:"Partly Cloudy",
            emoji:"⛅"
        };
    }

    if(code === 3){
        return {
            label:"Overcast",
            emoji:"☁️"
        };
    }

    if([61,63,65,80,81,82].includes(code)){
        return {
            label:"Rainy",
            emoji:"🌧️"
        };
    }

    if([71,73,75].includes(code)){
        return {
            label:"Snowy",
            emoji:"🌨️"
        };
    }

    return {
        label:"Weather",
        emoji:"🌡️"
    };
}

function render(html){
    card.innerHTML = html;
}

async function getWeather(city){

    if(!city.trim()){
        return;
    }

    btn.disabled = true;
    btn.textContent = "...";

    render(`<p>Loading weather...</p>`);

    try{

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        const geoData = await geoResponse.json();

        if(!geoData.results){

            render(`<p>City not found ❌</p>`);

            return;
        }

        const place = geoData.results[0];

        const latitude = place.latitude;
        const longitude = place.longitude;

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
        );

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        const info = codeToInfo(current.weather_code);

        render(`
            <div style="width:100%">

                <p class="city">
                    ${place.name}, ${place.country}
                </p>

                <div class="emoji">
                    ${info.emoji}
                </div>

                <p class="temp">
                    ${Math.round(current.temperature_2m)}°C
                </p>

                <p class="label">
                    ${info.label}
                </p>

                <p class="feels">
                    Feels like ${Math.round(current.apparent_temperature)}°C
                </p>

                <div class="stats">

                    <div class="stat">
                        <p>Humidity</p>
                        <p>${current.relative_humidity_2m}%</p>
                    </div>

                    <div class="stat">
                        <p>Wind</p>
                        <p>${Math.round(current.wind_speed_10m)} km/h</p>
                    </div>

                </div>

            </div>
        `);

    }
    catch(error){

        render(`
            <p>
                Something went wrong ❌
            </p>
        `);
    }

    btn.disabled = false;
    btn.textContent = "Search";
}

form.addEventListener("submit", function(e){

    e.preventDefault();

    getWeather(input.value);
});