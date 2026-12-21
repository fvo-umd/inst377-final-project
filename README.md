# Kyoto Travel Guide

## Description

Kyoto Travel Guide is a personal guide to Kyoto, Japan, built from my year studying abroad at Kyoto University. It brings the map, weather, recommendations, and visitor reviews for 31 places together on one site.

- Home page: the current Kyoto weather, an interactive map with color-coded pins for six categories, and a card for every place. The category filters update both the map and the cards.
- Place pages: a photo carousel, description, address, Google Maps directions, Street View, and visitor reviews with a star rating, price range, and comment.
- About and Help pages: background on the guide and instructions for using the site.

## Target Browsers

- Desktop: the latest versions of Google Chrome, Mozilla Firefox, Microsoft Edge, and Safari on macOS.
- Mobile: the site opens in Safari on iOS and Chrome on Android, but the layout is not optimized for small screens.

# Developer Manual

This manual is for developers taking over the project. It assumes familiarity with web applications, Node.js, and APIs, but not with how this project is designed.

## Project Structure

- index.js: the Express server. It serves the public folder and contains every API endpoint.
- supabase-setup.sql: creates the places and reviews tables and adds all 31 places.
- vercel.json: the deployment configuration for Vercel.
- public/index.html and public/home.js: the home page with the weather, map, filters, and place cards.
- public/place.html and public/place.js: the place page with the photos, Street View, and reviews.
- public/about.html, public/help.html, and public/style.css: the About and Help pages, and the styles for every page.
- public/images: one PNG photo per place, named after the place, such as kinkakuji.png.

Libraries and services:

- Leaflet 1.9.4 for the map and Swiper 12 for the photo carousel, both loaded from a CDN.
- Supabase for the database.
- Open-Meteo for the weather, which does not need a key.
- Google Maps for the directions link and the Street View iframe, which do not need a key.

Every fetch from the front end goes through the Express server, so the Supabase key never appears in the browser.

## Installing

1. Install Node.js 22 or newer, which @supabase/supabase-js requires.
2. Clone the repository from https://github.com/fvo-umd/inst-377-final-project.
3. Run npm install. This installs express, body-parser, @supabase/supabase-js, dotenv, and nodemon.
4. Set up the database.
   - If you are taking over the existing Supabase project, the tables are already there, so get the project URL and key from the current owner.
   - If you want your own copy, create a project on supabase.com, paste all of supabase-setup.sql into the SQL Editor, and click Run. The script drops both tables first, so do not run it on the live project.
5. Create a .env file in the main folder with SUPABASE_URL set to the project URL and SUPABASE_KEY set to the secret key. The .env file is in .gitignore, so it will not be committed.

## Running the App

- Locally: run npm start, then open http://localhost:3000. nodemon restarts the server whenever a file changes.
- On Vercel: import the GitHub repository as a new project, add SUPABASE_URL and SUPABASE_KEY under Environment Variables, and deploy. Redeploy after changing any environment variable.

## Testing

There are no automated tests, so npm test only prints an error. Testing is done manually.

API tests in Insomnia, with the server running on localhost:3000:

- GET /places returns 31 places.
- GET /weather returns the temperature, humidity, weather code, high, and low.
- GET /reviews?placeId=1 returns the reviews for that place, which is empty at first.
- POST /review with valid data returns the saved review, and setting stars to 6 returns a 400 error.

Website tests in the browser:

- Home page: the weather loads, 31 pins appear, clicking a pin shows a popup with the place's photo and name, and the filters update both the pins and the cards.
- Place page: the photos, description, Google Maps button, and Street View load, and a new review shows up right away with an updated average rating.

## API Endpoints

All endpoints are in index.js. On an error, they return a message with a 400 or 500 status code. There are no PATCH or DELETE endpoints.

- GET /: returns the home page. The other pages are served directly from the public folder.
- GET /places: returns every place, ordered by id, with its id, name, category, description, address, latitude, longitude, google_place_id, and photos.
- GET /reviews?placeId=4: returns all the reviews for one place, newest first.
- POST /review: saves a new review. The body needs placeId, stars from 1 to 5, priceRange as Free, ¥, ¥¥, or ¥¥¥, and a comment from 1 to 500 characters. It returns the saved review, or a 400 error if a check fails.
- GET /weather: returns the current Kyoto temperature, humidity, weather code, and the day's high and low from Open-Meteo, in Celsius.

## Database Tables

- places: id (primary key), name, category, description, address, latitude, longitude, google_place_id, and photos.
  - The category must be Landmarks, Nature, Food, Cafés, Shopping, or Local Favorites, or the pin will have no color and the filters will skip it.
  - The latitude and longitude set both the map pin and the Street View location.
  - The photos column holds image paths like images/kinkakuji.png, separated by commas when there is more than one.
- reviews: id (primary key), created_at (set automatically), place_id, stars, price_range, and comment.

## Known Bugs

- Reviews have no login or spam protection, and they can only be edited or deleted in Supabase.
- A photo path that points to a missing file shows a broken image. Photos also need to stay under 4.5 MB, since Vercel will not send larger files.
- The layout is designed for desktop and does not work as well on phones.
- Street View uses an unofficial Google link that could stop working. It shows the panorama closest to the coordinates, so a view can change if someone uploads a new 360 photo nearby. Some of Google's street imagery is also older than the business, such as at Coffee Base Shimogamo and Coyote Roastery.

## Roadmap

- A layout that works well on phones
- A contact form on the Help page that saves to Supabase
- Loading photos automatically from the Google Places API
- Moving Street View to the official Maps Embed API with a key restricted to the site's domain
- Sorting places by average rating
- A way to report or remove inappropriate reviews
- Automated tests for the API endpoints
