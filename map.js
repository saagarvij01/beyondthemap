const mapPlaces = window.NYC_PLACES;
document.getElementById("map-total").textContent = String(mapPlaces.length);
const mapList = document.getElementById("map-places");
const mapSearch = document.getElementById("map-search");
const mapCount = document.getElementById("map-count");
const emptyMessage = document.getElementById("map-empty");
const filterButtons = document.querySelectorAll(".map-filter");
const mapBorough = document.getElementById("map-borough");
const mapArea = document.getElementById("map-area");
function updateMapAreas() {
    const current = mapArea.value;
    const areas = [...new Set(mapPlaces.filter(p => !mapBorough.value || p.borough === mapBorough.value).map(p => p.neighborhood))].sort();
    mapArea.replaceChildren(new Option("Every area", ""), ...areas.map(a => new Option(a, a)));
    mapArea.value = areas.includes(current) ? current : "";
}
const mapElement = document.getElementById("city-map");
const query = new URLSearchParams(window.location.search);
const typeLabels = {visit:"Visit", eat:"Eat", stay:"Stay"};
const categoryLabels = {
    sights:"Sight",
    parks:"Park",
    museums:"Museum",
    shopping:"Shopping",
    markets:"Market",
    food:"Food",
    stay:"Stay"
};
let activeMapFilter = query.get("category") || "all";
let cityMap = null;
let markerLayer = null;
const markerById = new Map();

document.getElementById("year").textContent = new Date().getFullYear();

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function markerClass(place) {
    if (place.category === "shopping" || place.category === "markets") return "shopping";
    return place.type;
}

function mapTypeLabel(place) {
    if (place.category === "shopping" || place.category === "markets") {
        return "Shopping";
    }
    return typeLabels[place.type];
}

function createMapEntry(place) {
    const entry = makeElement("article", "map-place");
    const button = makeElement("button", "map-place-button");
    button.type = "button";
    button.setAttribute("aria-label", "Show " + place.name + " on the map");

    const image = makeElement("img", "map-place-image");
    image.alt = place.name;
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    window.loadNYCPlaceImage(image, place);
    const areaView = makeElement("span", "area-view-label", window.NYC_PHOTO_LABEL(place));
    areaView.hidden = !window.NYC_VERIFIED_PLACE_IMAGES?.[place.id]?.representative;

    const topline = makeElement("span", "map-place-topline");
    topline.append(
        makeElement("span", "map-place-category", mapTypeLabel(place) + " / " + categoryLabels[place.category]),
        makeElement("span", "map-place-borough", place.borough)
    );
    button.append(
        image,
        areaView,
        topline,
        makeElement("span", "map-place-name", place.name),
        makeElement("span", "map-place-description", place.neighborhood + " · " + place.description)
    );
    button.addEventListener("click", () => {
        const marker = markerById.get(place.id);
        if (!cityMap || !marker) return;

        if (markerLayer.zoomToShowLayer) {
            markerLayer.zoomToShowLayer(marker, () => {
                cityMap.setView(marker.getLatLng(), 16);
                marker.openPopup();
            });
        } else {
            cityMap.setView(marker.getLatLng(), 16);
            marker.openPopup();
        }
    });

    const outbound = makeElement("a", "map-outbound", "Official details / check availability ↗");
    outbound.href = place.website;
    outbound.target = "_blank";
    outbound.rel = "noopener noreferrer";
    entry.append(button, outbound);
    return entry;
}

function matchesFilter(place, searchText) {
    const matchesCategory = activeMapFilter === "all" ||
        (activeMapFilter === "shopping"
            ? place.category === "shopping" || place.category === "markets"
            : place.type === activeMapFilter && !["shopping", "markets"].includes(place.category));
    const haystack = [
        place.name,
        place.borough,
        place.neighborhood,
        place.category,
        place.type,
        place.description
    ].join(" ").toLowerCase();
    return matchesCategory && (!mapBorough.value || place.borough === mapBorough.value) && (!mapArea.value || place.neighborhood === mapArea.value) && haystack.includes(searchText);
}

function renderMapPlaces() {
    const searchText = mapSearch.value.trim().toLowerCase();
    const visiblePlaces = mapPlaces.filter(place => matchesFilter(place, searchText));
    mapList.replaceChildren(...visiblePlaces.map(createMapEntry));
    mapCount.textContent = visiblePlaces.length + (visiblePlaces.length === 1 ? " place" : " places");
    emptyMessage.hidden = visiblePlaces.length !== 0;

    filterButtons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.mapFilter === activeMapFilter));
    });

    if (markerLayer) {
        markerLayer.clearLayers();
        visiblePlaces.forEach(place => markerById.get(place.id).addTo(markerLayer));
        if (visiblePlaces.length > 0) {
            const bounds = L.latLngBounds(visiblePlaces.map(place => [place.lat, place.lng]));
            cityMap.fitBounds(bounds, {padding: [28, 28], maxZoom: 11});
        }
    }
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeMapFilter = button.dataset.mapFilter;
        renderMapPlaces();
    });
});

mapSearch.addEventListener("input", renderMapPlaces);
mapBorough.addEventListener("change", () => {updateMapAreas(); renderMapPlaces();});
mapArea.addEventListener("change", renderMapPlaces);
updateMapAreas();
if (["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"].includes(query.get("borough"))) { mapBorough.value = query.get("borough"); updateMapAreas(); }

if (typeof L === "undefined") {
    mapElement.replaceChildren(makeElement("p", "map-fallback", "The interactive map needs an internet connection to load. Use the place list and official links on this page in the meantime."));
} else {
    const fallback = mapElement.querySelector(".map-fallback");
    if (fallback) fallback.remove();

    cityMap = L.map(mapElement, {scrollWheelZoom: false}).setView([40.7128, -73.95], 10);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap contributors</a>"
    }).addTo(cityMap);

    if (typeof L.markerClusterGroup === "function") {
        markerLayer = L.markerClusterGroup({
            maxClusterRadius: zoom => zoom < 12 ? 78 : zoom < 15 ? 54 : 34,
            disableClusteringAtZoom: 16,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            zoomToBoundsOnClick: true,
            iconCreateFunction: cluster => {
                const count = cluster.getChildCount();
                const size = count < 10 ? "small" : count < 30 ? "medium" : "large";
                return L.divIcon({
                    className: "map-cluster-shell",
                    html: '<span class="map-cluster map-cluster--' + size + '">' + count + "</span>",
                    iconSize: [42, 42],
                    iconAnchor: [21, 21]
                });
            }
        });
    } else {
        markerLayer = L.featureGroup();
        mapElement.classList.add("map-clustering-unavailable");
    }
    cityMap.addLayer(markerLayer);

    mapPlaces.forEach((place, index) => {
        const icon = L.divIcon({
            className: "",
            html: '<span class="map-marker map-marker--' + markerClass(place) + '">' + String(index + 1).padStart(2, "0") + "</span>",
            iconSize: [28, 28],
            iconAnchor: [14, 14]
        });
        const marker = L.marker([place.lat, place.lng], {
            icon,
            title: place.name,
            alt: place.name
        });
        const popup = document.createElement("div");
        popup.className = "map-popup";
        const popupImage = makeElement("img", "map-popup-image");
        window.loadNYCPlaceImage(popupImage, place);
        popupImage.loading = "lazy";
        popupImage.width = 800;
        popupImage.height = 450;
        popup.append(
            popupImage,
            ...(window.NYC_VERIFIED_PLACE_IMAGES?.[place.id]?.representative
                ? [makeElement("small", "area-view-label", window.NYC_PHOTO_LABEL(place))]
                : []),
            makeElement("strong", "", place.name),
            makeElement("span", "", place.neighborhood + " · " + place.borough)
        );
        const popupLink = makeElement("a", "", "Details ↗");
        popupLink.href = place.website;
        popupLink.target = "_blank";
        popupLink.rel = "noopener noreferrer";
        popup.append(popupLink);
        marker.bindPopup(popup);
        markerById.set(place.id, marker);
    });
}

if (!["all", "visit", "eat", "stay", "shopping"].includes(activeMapFilter)) {
    activeMapFilter = "all";
}

renderMapPlaces();

const targetPlace = query.get("place");
if (targetPlace && cityMap) {
    const place = mapPlaces.find(item => item.name === targetPlace || item.id === targetPlace);
    if (place) {
        activeMapFilter = "all";
        mapBorough.value = ""; updateMapAreas();
        mapSearch.value = "";
        renderMapPlaces();
        const marker = markerById.get(place.id);
        if (markerLayer.zoomToShowLayer) {
            markerLayer.zoomToShowLayer(marker, () => {
                cityMap.setView(marker.getLatLng(), 16);
                marker.openPopup();
            });
        } else {
            cityMap.setView(marker.getLatLng(), 16);
            marker.openPopup();
        }
    }
}

if (cityMap) {
    window.setTimeout(() => cityMap.invalidateSize(), 0);
}
