// Every photo on the site, by the slot it fills. Slots come in day/night
// pairs: the day photo shows in the light theme, the night photo in the
// dark theme. To change a photo, replace the file in src/assets/photos/ and
// update its entry (same id) in src/content/photos.yml so the credits stay
// correct.

import heroDay from '../assets/photos/hero-day.jpg';
import heroNight from '../assets/photos/hero-night.jpg';
import venueDay from '../assets/photos/venue-day.jpg';
import venueNight from '../assets/photos/venue-night.jpg';
import aboutDay from '../assets/photos/about-day.jpg';
import aboutNight from '../assets/photos/about-night.jpg';
import featureDay from '../assets/photos/feature-day.jpg';
import featureNight from '../assets/photos/feature-night.jpg';
import landmark from '../assets/photos/landmark.jpg';
import social from '../assets/photos/social.jpg';

export const photos = {
	heroDay,
	heroNight,
	venueDay,
	venueNight,
	aboutDay,
	aboutNight,
	featureDay,
	featureNight,
	landmark,
	social,
};

export type PhotoId = keyof typeof photos;
