const featuredIds = [
    "times-square", "central-park", "brooklyn-bridge", "metropolitan-museum",
    "flushing-meadows", "new-york-botanical-garden", "historic-richmond-town",
    "brooklyn-museum", "high-line", "bronx-zoo", "queens-night-market",
    "staten-island-ferry"
];
const featuredPlaces = featuredIds.map(id => window.NYC_PLACES.find(place => place.id === id)).filter(Boolean);
const featureGrid = document.getElementById("features-grid");
const featureBorough = document.getElementById("features-borough");
const featureKind = document.getElementById("features-kind");
const featureKindNames = {sights:"Landmark", parks:"Park or garden", museums:"Museum or culture", food:"Food or market"};
function createFeatureCard(place) {
    const card = document.createElement("article");
    card.className = "city-feature-card";
    const image = document.createElement("img");
    image.className = "city-feature-image";
    image.alt = place.name;
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    window.loadNYCPlaceImage(image, place);
    const areaView = document.createElement("span");
    areaView.className = "area-view-label";
    areaView.textContent = window.NYC_PHOTO_LABEL(place);
    areaView.hidden = !window.NYC_VERIFIED_PLACE_IMAGES?.[place.id]?.representative;
    const label = document.createElement("span");
    label.className = "section-label";
    label.textContent = `${featureKindNames[place.category] || "City favorite"} / ${place.borough}`;
    const title = document.createElement("h2");
    title.textContent = place.name;
    const location = document.createElement("p");
    location.className = "city-feature-location";
    location.textContent = place.neighborhood;
    const description = document.createElement("p");
    description.textContent = place.description;
    const actions = document.createElement("div");
    actions.className = "city-feature-actions";
    const map = document.createElement("a");
    map.className = "learn-more";
    map.href = `map.html?place=${encodeURIComponent(place.id)}`;
    map.textContent = "Find it on the map →";
    const details = document.createElement("a");
    details.className = "learn-more";
    details.href = place.website;
    details.textContent = "Official details ↗";
    const credit = document.createElement("a");
    credit.className = "learn-more";
    credit.href = `sources.html#${encodeURIComponent(place.id)}`;
    credit.textContent = window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source";
    actions.append(map, details, credit);
    card.append(image, areaView, label, title, location, description, actions);
    return card;
}
function renderFeatures() {
    const visible = featuredPlaces.filter(place =>
        (!featureBorough.value || place.borough === featureBorough.value) &&
        (!featureKind.value || place.category === featureKind.value));
    featureGrid.replaceChildren(...visible.map(createFeatureCard));
    document.getElementById("features-count").textContent = `Showing ${visible.length} featured places`;
    document.getElementById("features-empty").hidden = visible.length > 0;
}
featureBorough.addEventListener("change", renderFeatures);
featureKind.addEventListener("change", renderFeatures);
renderFeatures();
