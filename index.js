const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// set up the supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// kyoto coordinates for the weather
const kyotoLat = 35.0116;
const kyotoLng = 135.7681;

app.get('/', (req, res) => {
    res.sendFile('public/index.html', { root: __dirname });
});


// gets every place from the database for the map and cards
app.get('/places', async (req, res) => {
    console.log('Attempting to get all places');

    const { data, error } = await supabase
        .from('places')
        .select()
        .order('id');

    if (error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        res.json({
            message: 'An error occurred when attempting to get the places',
        });
    } else {
        res.json(data);
    }
});


// gets all the reviews for one place, newest first
// the place id comes in the query string, like /reviews?placeId=4
app.get('/reviews', async (req, res) => {
    const placeId = req.query.placeId;
    console.log(`Attempting to get reviews for place ${placeId}`);

    const { data, error } = await supabase
        .from('reviews')
        .select()
        .eq('place_id', placeId)
        .order('created_at', { ascending: false });

    if (error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        res.json({
            message: 'An error occurred when attempting to get the reviews',
        });
    } else {
        res.json(data);
    }
});


// saves a new review to the database
app.post('/review', async (req, res) => {
    console.log('Attempting to add review');
    console.log(`Request: ${JSON.stringify(req.body)}`);

    const placeId = Number(req.body.placeId);
    const stars = Number(req.body.stars);
    const priceRange = req.body.priceRange;
    const comment = req.body.comment;

    // check the review before saving it
    if (stars < 1 || stars > 5) {
        res.statusCode = 400;
        res.json({ message: 'Please pick a rating from 1 to 5 stars' });
        return;
    }

    if (priceRange != 'Free' && priceRange != '¥' && priceRange != '¥¥' && priceRange != '¥¥¥') {
        res.statusCode = 400;
        res.json({ message: 'Please pick a price range' });
        return;
    }

    if (!comment || comment.trim().length == 0 || comment.length > 500) {
        res.statusCode = 400;
        res.json({ message: 'Comments need to be between 1 and 500 characters' });
        return;
    }

    const { data, error } = await supabase
        .from('reviews')
        .insert([
            {
                place_id: placeId,
                stars: stars,
                price_range: priceRange,
                comment: comment.trim(),
            },
        ])
        .select();

    if (error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        res.json({
            message: 'An error occurred when attempting to save your review',
        });
    } else {
        console.log(`Saved Data: ${JSON.stringify(data)}`);
        res.json(data);
    }
});


// gets the current kyoto weather from open-meteo
app.get('/weather', async (req, res) => {
    console.log('Attempting to get the weather');

    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + kyotoLat
        + '&longitude=' + kyotoLng
        + '&current=temperature_2m,relative_humidity_2m,weather_code'
        + '&daily=temperature_2m_max,temperature_2m_min'
        + '&forecast_days=1&timezone=Asia%2FTokyo';

    try {
        const weatherData = await fetch(url).then((result) => result.json());

        res.json({
            temperature: weatherData['current']['temperature_2m'],
            humidity: weatherData['current']['relative_humidity_2m'],
            weatherCode: weatherData['current']['weather_code'],
            high: weatherData['daily']['temperature_2m_max'][0],
            low: weatherData['daily']['temperature_2m_min'][0],
        });

    } catch (error) {
        console.log(error);
        res.statusCode = 500;
        res.json({ message: 'Could not get the weather' });
    }
});


app.listen(port, () => {
    console.log(`App is available on port: ${port}`);
});
