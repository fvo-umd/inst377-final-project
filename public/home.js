let allPlaces = [];
let myMap;
let markers = [];

// pin colors for each category, same colors as the dots in style.css
const categoryColors = {
    'Landmarks': '#E53935',
    'Nature': '#2E9E44',
    'Food': '#F5891F',
    'Cafés': '#0FA3A3',
    'Shopping': '#2F6FDE',
    'Local Favorites': '#A23BD6'
};


// turns the open-meteo weather code into words
// codes are from https://open-meteo.com/en/docs
function getWeatherText(code) {
    if (code == 0) {
        return 'Clear sky';
    } else if (code <= 2) {
        return 'Partly cloudy';
    } else if (code == 3) {
        return 'Cloudy';
    } else if (code == 45 || code == 48) {
        return 'Foggy';
    } else if (code >= 51 && code <= 57) {
        return 'Drizzle';
    } else if (code >= 61 && code <= 67) {
        return 'Rain';
    } else if (code >= 71 && code <= 77) {
        return 'Snow';
    } else if (code >= 80 && code <= 82) {
        return 'Rain showers';
    } else if (code == 85 || code == 86) {
        return 'Snow showers';
    } else if (code >= 95) {
        return 'Thunderstorm';
    }

    return 'Unknown';
}


// celsius to fahrenheit, rounded
function toFahrenheit(celsius) {
    return Math.round(celsius * 9 / 5 + 32);
}


// gets the kyoto weather from our server
async function loadWeather() {
    try {
        const weatherData = await fetch('/weather')
            .then((result) => result.json());

        console.log(weatherData);

        if (weatherData['temperature'] == null) {
            document.getElementById('weatherMessage').textContent =
                'Could not load the weather.';
            return;
        }

        document.getElementById('weatherTemp').textContent =
            toFahrenheit(weatherData['temperature']) + '°F / '
            + Math.round(weatherData['temperature']) + '°C';

        document.getElementById('weatherConditions').textContent =
            getWeatherText(weatherData['weatherCode']);

        document.getElementById('weatherHighLow').textContent =
            toFahrenheit(weatherData['high']) + '°F / '
            + toFahrenheit(weatherData['low']) + '°F';

        document.getElementById('weatherHumidity').textContent =
            weatherData['humidity'] + '%';

        document.getElementById('weatherDetails').style.display = 'block';
        document.getElementById('weatherMessage').textContent = '';

    } catch (error) {
        console.log(error);
        document.getElementById('weatherMessage').textContent =
            'Could not load the weather.';
    }
}


// sets up the leaflet map centered on kyoto
function createMap() {
    myMap = L.map('map').setView([35.0116, 135.7681], 12);

    // esri street map tiles with english labels
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
    }).addTo(myMap);
}


// makes the box that pops up when you click a pin
function createPopup(place) {
    const popup = document.createElement('div');
    popup.setAttribute('class', 'mapPopup');

    // the title is a link to the place page
    const title = document.createElement('a');
    title.textContent = place['name'];
    title.href = 'place.html?id=' + place['id'];

    const category = document.createElement('p');
    category.setAttribute('class', 'popupCategory');
    category.textContent = place['category'];

    // the photo is also a link to the place page
    const photoLink = document.createElement('a');
    photoLink.href = 'place.html?id=' + place['id'];

    const image = document.createElement('img');
    image.setAttribute('class', 'popupPhoto');
    image.src = place['photos'].split(',')[0];
    image.alt = 'Photo of ' + place['name'];

    photoLink.appendChild(image);

    const moreLink = document.createElement('a');
    moreLink.setAttribute('class', 'popupMore');
    moreLink.textContent = 'See more →';
    moreLink.href = 'place.html?id=' + place['id'];

    popup.appendChild(photoLink);
    popup.appendChild(title);
    popup.appendChild(category);
    popup.appendChild(moreLink);

    return popup;
}


// adds a pin for each place to the map
function addMarkers(places) {

    // clear the old pins first
    markers.forEach((marker) => {
        marker.remove();
    });

    markers = [];

    places.forEach((place) => {
        const marker = L.circleMarker([place['latitude'], place['longitude']], {
            radius: 9,
            color: '#FFF8EE',
            weight: 2,
            fillColor: categoryColors[place['category']],
            fillOpacity: 0.95
        });

        // name shows on hover, popup shows on click
        // the popup is only made when it's opened, so the photo doesn't load until then
        marker.bindTooltip(place['name']);
        marker.bindPopup(function () {
            return createPopup(place);
        });

        marker.addTo(myMap);
        markers.push(marker);
    });
}


// makes a card for each place under the map
function displayCards(places) {
    const cards = document.getElementById('placeCards');
    cards.innerHTML = '';

    places.forEach((place) => {
        const card = document.createElement('div');
        card.setAttribute('class', 'placeCard');
        card.style.borderTopColor = categoryColors[place['category']];

        const category = document.createElement('p');
        category.setAttribute('class', 'cardCategory');
        category.textContent = place['category'];

        const name = document.createElement('h3');
        name.textContent = place['name'];

        // shows the first photo of the place on the card
        const image = document.createElement('img');
        image.setAttribute('class', 'cardPhoto');
        image.src = place['photos'].split(',')[0];
        image.alt = 'Photo of ' + place['name'];

        // only loads the photo once the card is close to being on screen
        image.setAttribute('loading', 'lazy');

        const button = document.createElement('button');
        button.setAttribute('class', 'customButton');
        button.textContent = 'View Details';
        button.onclick = function () {
            location.href = 'place.html?id=' + place['id'];
        };

        card.appendChild(image);
        card.appendChild(category);
        card.appendChild(name);
        card.appendChild(button);

        cards.appendChild(card);
    });
}


// filters both the cards and the map pins by category
function filterPlaces(category) {
    let filtered = [];

    // keep only the places in the picked category
    allPlaces.forEach((place) => {
        if (category == 'All' || place['category'] == category) {
            filtered.push(place);
        }
    });

    // highlight the button that was clicked
    const buttons = document.querySelectorAll('.filterButton');

    for (let i = 0; i < buttons.length; i++) {
        if (buttons[i].textContent.trim() == category) {
            buttons[i].setAttribute('class', 'filterButton active');
        } else {
            buttons[i].setAttribute('class', 'filterButton');
        }
    }

    addMarkers(filtered);
    displayCards(filtered);
}


// gets all the places from our server
async function loadPlaces() {
    try {
        const places = await fetch('/places')
            .then((result) => result.json());

        console.log(places);

        // the server sends back a message instead of a list if something broke
        if (places['message']) {
            document.getElementById('mapMessage').textContent =
                'Could not load the places. Check the server terminal for the error.';
            return;
        }

        allPlaces = places;

        addMarkers(allPlaces);
        displayCards(allPlaces);

        // resizes the map and zooms so every pin fits
        myMap.invalidateSize();
        myMap.fitBounds(L.featureGroup(markers).getBounds(), { padding: [30, 30] });

        document.getElementById('mapMessage').textContent =
            'Hover over a pin to see its name, click it for more info.';

    } catch (error) {
        console.log(error);
        document.getElementById('mapMessage').textContent =
            'Could not load the places.';
    }
}


function loadUpSite() {
    createMap();
    loadPlaces();
    loadWeather();
}

window.onload = loadUpSite;
