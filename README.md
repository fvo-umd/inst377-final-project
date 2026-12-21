# Kyoto Travel Guide

## Description

Kyoto Travel Guide is a personal guide to 31 places in Kyoto, Japan, from my year studying abroad at Kyoto University. It has a map of every place, the current weather, a page for each place with photos, directions, and Street View, and visitor reviews.

## Target Browsers

- Desktop: the latest versions of Chrome, Firefox, Edge, and Safari.
- Mobile: Safari on iOS and Chrome on Android, though the layout is designed for desktop.

See the [Developer Manual](#developer-manual) below.

# Developer Manual

The pages in the public folder call the Express server in index.js, which reads and writes the Supabase database and gets the weather from Open-Meteo.

## Installing

1. Install Node.js 22 or newer.
2. Clone the repository and run npm install. This installs express, body-parser, @supabase/supabase-js, dotenv, and nodemon. Leaflet and Swiper load from a CDN and need no install.
3. Create a Supabase project and run supabase-setup.sql in its SQL Editor. This creates the places and reviews tables and adds all 31 places.
4. Create a .env file with SUPABASE_URL and SUPABASE_KEY, using the URL and secret key from the Supabase project's API settings.

## Running the App

- Locally: run npm start and open http://localhost:3000.
- On Vercel: import the repository, add SUPABASE_URL and SUPABASE_KEY as environment variables, and deploy.

## Testing

There are no automated tests. To test the API, run the server and send the requests below from Insomnia.

## API Endpoints

- GET /: sends the home page.
- GET /places: returns every place with its name, category, description, address, coordinates, and photo paths.
- GET /reviews?placeId=4: returns the reviews for one place, newest first.
- POST /review: saves a review. The body needs placeId, stars from 1 to 5, priceRange as Free, ¥, ¥¥, or ¥¥¥, and a comment of up to 500 characters. It returns a 400 error if any of these are invalid.
- GET /weather: returns the current Kyoto temperature, humidity, weather code, and the day's high and low from Open-Meteo, in Celsius.

## Known Bugs

- Clicking Submit twice quickly saves the same review twice.
- A place link with extra text after the id, like place.html?id=4&fbclid=..., shows "Could not find this place."
- GET /reviews returns a 500 error instead of a 400 when placeId is missing.
- POST /review doesn't check that the place exists, and a rating like 3.5 returns a 500 error instead of a 400.

## Roadmap

- A layout built for phones
- A way to report or remove reviews
- Sorting places by rating
- Automated tests
