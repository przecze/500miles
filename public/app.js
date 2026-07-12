function calculatePoint(latitude, longitude, distance) {
  var earthRadiusKm = 6371.01; // Radius of the Earth in kilometers
  var distanceKm = distance / 1000; // Convert distance to kilometers

  // Convert lat and lon to radians
  var lat1 = latitude * Math.PI / 180;
  var lon1 = longitude * Math.PI / 180;

  // Calculate new position
  var lat2 = lat1;
  var lon2 = lon1 + distanceKm / (earthRadiusKm * Math.cos(lat1)); // Account for the earth's curvature

  // Convert back to degrees
  lat2 = lat2 * 180 / Math.PI;
  lon2 = lon2 * 180 / Math.PI;

  return [lat2, lon2];
}

function createMap(data) {
  console.log(data);
  var map = L.map('mapid').setView([data.latitude, data.longitude], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  var circle1 = L.circle([data.latitude, data.longitude], {
    color: 'red',
    fillColor: '#f03',
    fillOpacity: 0, // No fill
    radius: 500 * 1609.34 // Convert miles to meters
  }).addTo(map);
  var circle2 = L.circle([data.latitude, data.longitude], {
    color: 'red',
    fillColor: '#f03',
    fillOpacity: 0, // No fill
    radius: 1000 * 1609.34 // Convert miles to meters
  }).addTo(map);

  var lineEndPoint = calculatePoint(data.latitude, data.longitude, 1000 * 1609.34);
  var line = L.polyline([[data.latitude, data.longitude], lineEndPoint], { color: 'red' }).addTo(map);
  var label500 = L.marker(calculatePoint(data.latitude, data.longitude, 80 * 1609.34), {
    icon: L.divIcon({
      className: 'label', // Assign the CSS class
      html: '500 miles'
    })
  }).addTo(map);

  var label1000 = L.marker(calculatePoint(data.latitude, data.longitude, 580 * 1609.34), {
    icon: L.divIcon({
      className: 'label', // Assign the CSS class
      html: '500 more'
    })
  }).addTo(map);
}

fetch('about.md')
  .then(response => response.text())
  .then(text => {
      // Convert the Markdown to HTML
      var html = marked.parse(text, { mangle: false, headerIds: false });

      // Insert the HTML into the modal
      document.querySelector('.modal-body').innerHTML = html;
  });

const city = decodeURIComponent(window.location.pathname.substring(1).toLowerCase()).replace(/-/g, ' ');
if (city) {
  fetch('/cities.json')
    .then(response => response.json())
    .then(cities => {
      if (city in cities) {
        // Use city coordinates as the center of the map
        const cityCoordinates = cities[city];
        createMap({latitude: cityCoordinates[1], longitude: cityCoordinates[0]});
      } else {
        fetchIP();
      }
    });
} else {
  fetchIP();
}

function fetchIP() {
  fetch('https://ipapi.co/json/')
    .then(response => response.json())
    .then(data => {createMap(data); });
}

function createCityTiles() {
  fetch('/cities.txt')
    .then(response => response.text())
    .then(text => {
      let cities = text.split('\n');
      // Randomly select four cities
      let selectedCities = [];
      for (let i = 0; i < 4; i++) {
        let index = Math.floor(Math.random() * cities.length);
        selectedCities.push(cities[index]);
        cities.splice(index, 1);  // Remove the selected city to avoid duplicates
      }
      // Create HTML elements for the selected cities
      let cityTilesHtml = selectedCities.map(city => `
        <a href="/${city}" class="btn btn-primary city-btn">${city}</a>
      `).join('');
      cityTilesHtml = 'Try other locations!<br>' + cityTilesHtml;
      // Add the city tiles to the page
      document.getElementById('city_tiles').innerHTML = cityTilesHtml;
    });
}
createCityTiles();
