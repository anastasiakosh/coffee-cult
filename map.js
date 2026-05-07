
function initMap() {
    const loc = { lat: 55.6761, lng: 12.5683 };
    const map = new google.maps.Map(document.getElementById('map'), {
        center: loc, zoom: 12, disableDefaultUI: true,
        styles: [{ "elementType": "geometry", "stylers": [{ "color": "#070303" }] },
                 { "elementType": "labels.text.fill", "stylers": [{ "color": "#A20021" }] },
                 { "featureType": "water", "stylers": [{ "color": "#000000" }] }]
    });
    const service = new google.maps.places.PlacesService(map);
    service.textSearch({ location: loc, radius: '5000', query: 'specialty coffee' }, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            results.forEach(place => {
                new google.maps.Marker({
                    map: map, position: place.geometry.location,
                    icon: { path: google.maps.SymbolPath.CIRCLE, scale: 6, fillColor: "#A20021", fillOpacity: 1, strokeWeight: 0 }
                });
            });
        }
    });
}
