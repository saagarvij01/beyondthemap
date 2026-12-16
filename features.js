const featuredIds = [
    "times-square", "central-park", "brooklyn-bridge", "metropolitan-museum",
    "flushing-meadows", "new-york-botanical-garden", "historic-richmond-town",
    "brooklyn-museum", "high-line", "bronx-zoo", "queens-night-market",
    "staten-island-ferry"
];
const featureNotes = {
    "times-square": ["See the Broadway marquees, then head toward Bryant Park for a quieter stop.", "bryant-park", "Bryant Park"],
    "central-park": ["Choose one section of the park to walk, then visit the Met on the east side.", "metropolitan-museum", "The Met"],
    "brooklyn-bridge": ["Cross toward Brooklyn to reach the DUMBO waterfront.", "dumbo-waterfront", "DUMBO waterfront", "brooklyn"],
    "metropolitan-museum": ["Pick a gallery or collection to focus on. Central Park is right next door.", "central-park", "Central Park"],
    "flushing-meadows": ["See the Unisphere and other World’s Fair landmarks, then visit the Queens Museum.", "queens-museum", "Queens Museum", "queens"],
    "new-york-botanical-garden": ["After the garden, walk to the Arthur Avenue market and food shops in Belmont.", "arthur-avenue-market", "Arthur Avenue market", "bronx"],
    "historic-richmond-town": ["Walk through the preserved buildings to see Staten Island’s history. The ferry is a separate harbor outing.", "staten-island-ferry", "Staten Island Ferry"],
    "brooklyn-museum": ["Prospect Park is next to the museum if you’d like a walk afterward.", "prospect-park", "Prospect Park"],
    "high-line": ["Walk a section of the High Line, then head toward Little Island.", "little-island", "Little Island"],
    "bronx-zoo": ["Allow time for the zoo grounds. The New York Botanical Garden is another Bronx stop to consider.", "new-york-botanical-garden", "New York Botanical Garden"],
    "queens-night-market": ["Check the market’s dates before pairing it with a walk through Flushing Meadows.", "flushing-meadows", "Flushing Meadows Corona Park"],
    "staten-island-ferry": ["After the crossing, take the S40 from St. George to Snug Harbor.", "snug-harbor", "Snug Harbor", "staten-island"]
};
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
    const note=featureNotes[place.id];
    const reason=document.createElement("p");
    reason.className="city-feature-reason";
    reason.textContent=note[0];
    const pair=document.createElement("a");
    pair.className="city-feature-pair";
    pair.href=`map.html?place=${encodeURIComponent(note[1])}`;
    pair.textContent=`Pair it with ${note[2]} →`;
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
    if (note[3]) {const walk=document.createElement("a");walk.className="learn-more";walk.href=`walk-${note[3]}.html`;walk.textContent="Follow the walk →";actions.append(walk);}
    card.append(image, areaView, label, title, location, description, reason, pair, actions);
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
