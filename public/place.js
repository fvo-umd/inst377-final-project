// the place id comes from the link, like place.html?id=3
const placeId = window.location.search.replace('?id=', '');

let pickedStars = 0;


// gets all the places from our server and finds the one in the link
async function loadPlace() {
    try {
        const places = await fetch('/places')
            .then((result) => result.json());

        console.log(places);

        if (places['message']) {
            document.getElementById('placeMessage').textContent =
                'Could not load this place.';
            return;
        }

        // find the place that matches the id in the link
        let place;

        for (let i = 0; i < places.length; i++) {
            if (places[i]['id'] == placeId) {
                place = places[i];
            }
        }

        if (!place) {
            document.getElementById('placeMessage').textContent =
                'Could not find this place.';
            return;
        }

        document.title = 'Kyoto Travel Guide: ' + place['name'];

        document.getElementById('placeName').textContent = place['name'];
        document.getElementById('placeCategory').textContent = place['category'];
        document.getElementById('placeDescription').textContent = place['description'];
        document.getElementById('placeAddress').textContent = place['address'];

        // google maps link with directions and reviews
        document.getElementById('mapsLink').href =
            'https://www.google.com/maps/search/?api=1&query='
            + place['latitude'] + ',' + place['longitude']
            + '&query_place_id=' + place['google_place_id'];

        document.getElementById('placeDetails').style.display = 'block';
        document.getElementById('placeMessage').textContent = '';

        loadPhotos(place);
        loadStreetView(place);
        loadReviews();

    } catch (error) {
        console.log(error);
        document.getElementById('placeMessage').textContent =
            'Could not load this place.';
    }
}


// puts the place's photo links into the swiper carousel
function loadPhotos(place) {
    // shows a message when the place has no photos
    if (!place['photos']) {
        document.getElementById('photoMessage').textContent =
            'Photos coming soon!';
        return;
    }

    // photos are saved as one line of text, like "images/a.png,images/b.png"
    const photos = place['photos'].split(',');

    const slides = document.getElementById('placeSlides');

    photos.forEach((photo) => {
        const slide = document.createElement('div');
        const image = document.createElement('img');

        slide.setAttribute('class', 'swiper-slide');

        image.src = photo;
        image.alt = 'Photo of ' + place['name'];

        slide.appendChild(image);
        slides.appendChild(slide);
    });

    document.getElementById('placeCarousel').style.display = 'block';

    // starts the carousel with arrows and clickable dots
    new Swiper('#placeCarousel', {
        slidesPerView: 1,

        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev'
        },

        pagination: {
            el: '.swiper-pagination',
            type: 'bullets',
            clickable: true
        }
    });

    document.getElementById('photoMessage').textContent = '';
}


// shows street view for the place's coordinates
function loadStreetView(place) {
    const frame = document.createElement('iframe');
    frame.src = 'https://maps.google.com/maps?layer=c&cbll='
        + place['latitude'] + ',' + place['longitude']
        + '&cbp=11,0,0,0,0&output=svembed';
    frame.setAttribute('allowfullscreen', '');

    document.getElementById('streetView').appendChild(frame);
}


// turns a number into stars, like 3 -> ★★★☆☆
function makeStars(number) {
    let stars = '';

    for (let i = 1; i <= 5; i++) {
        if (i <= number) {
            stars += '★';
        } else {
            stars += '☆';
        }
    }

    return stars;
}


// gets the reviews for this place
async function loadReviews() {
    const message = document.getElementById('reviewMessage');

    try {
        const reviews = await fetch('/reviews?placeId=' + placeId)
            .then((result) => result.json());

        console.log(reviews);

        const list = document.getElementById('reviewList');
        list.innerHTML = '';

        if (reviews['message']) {
            message.textContent = 'Could not load reviews.';
            return;
        }

        if (reviews.length == 0) {
            message.textContent = 'No reviews yet. Be the first!';
            document.getElementById('placeRating').textContent = '';
            return;
        }

        // average rating shown at the top of the page
        let total = 0;

        reviews.forEach((review) => {
            total += review['stars'];
        });

        const average = total / reviews.length;

        document.getElementById('placeRating').textContent =
            makeStars(Math.round(average)) + ' ' + average.toFixed(1)
            + ' (' + reviews.length + ' reviews)';

        reviews.forEach((review) => {
            const box = document.createElement('div');
            box.setAttribute('class', 'review');

            const top = document.createElement('p');
            top.setAttribute('class', 'reviewTop');

            const stars = document.createElement('span');
            stars.setAttribute('class', 'reviewStars');
            stars.textContent = makeStars(review['stars']);

            const price = document.createElement('span');
            price.setAttribute('class', 'reviewPrice');
            price.textContent = review['price_range'];

            const date = document.createElement('span');
            date.setAttribute('class', 'reviewDate');
            date.textContent = new Date(review['created_at']).toLocaleDateString('en-US');

            top.appendChild(stars);
            top.appendChild(price);
            top.appendChild(date);

            // textContent so people can't put html in their comment
            const comment = document.createElement('p');
            comment.textContent = review['comment'];

            box.appendChild(top);
            box.appendChild(comment);

            list.appendChild(box);
        });

        message.textContent = '';

    } catch (error) {
        console.log(error);
        message.textContent = 'Could not load reviews.';
    }
}


// colors in the stars up to the one that was clicked
function pickStars(number) {
    pickedStars = number;

    const stars = document.querySelectorAll('.star');

    for (let i = 0; i < stars.length; i++) {
        if (i < number) {
            stars[i].setAttribute('class', 'star picked');
        } else {
            stars[i].setAttribute('class', 'star');
        }
    }
}


// sends the new review to our server
async function submitReview() {
    const message = document.getElementById('reviewFormMessage');

    if (pickedStars == 0) {
        message.textContent = 'Please pick a star rating.';
        return;
    }

    message.textContent = 'Saving your review...';

    try {
        const response = await fetch('/review', {
            method: 'POST',
            body: JSON.stringify({
                placeId: placeId,
                stars: pickedStars,
                priceRange: document.getElementById('priceRange').value,
                comment: document.getElementById('comment').value,
            }),
            headers: {
                'content-type': 'application/json',
            },
        });

        const result = await response.json();

        // checks the status code before using the result
        if (response.status != 200) {
            message.textContent = result['message'];
            return;
        }

        // clear the form after it saves
        document.getElementById('priceRange').value = '';
        document.getElementById('comment').value = '';
        pickStars(0);

        message.textContent = 'Thanks for your review!';

        await loadReviews();

    } catch (error) {
        console.log(error);
        message.textContent = 'Could not save your review.';
    }
}


function loadUpSite() {
    if (!placeId) {
        document.getElementById('placeMessage').textContent =
            'No place picked. Go back to the map and click a place.';
        return;
    }

    loadPlace();
}

window.onload = loadUpSite;
