const featuredIds = [
    "times-square", "central-park", "brooklyn-bridge", "metropolitan-museum",
    "flushing-meadows", "new-york-botanical-garden", "historic-richmond-town",
    "brooklyn-museum", "high-line", "bronx-zoo", "queens-night-market",
    "staten-island-ferry"
];
const featureNotes = {
    "times-square": ["The theater lights are an unmistakable first-night scene; the side streets feel different from the plaza.", "bryant-park", "Bryant Park"],
    "central-park": ["The park gives you a slower counterpoint to Midtown; choose one section instead of trying to see it all.", "metropolitan-museum", "The Met"],
    "brooklyn-bridge": ["The bridge is best used as a crossing into a neighborhood, not a stop-and-return photo spot.", "dumbo-waterfront", "DUMBO waterfront", "brooklyn"],
    "metropolitan-museum": ["A single gallery or collection can anchor an entire museum visit.", "central-park", "Central Park"],
    "flushing-meadows": ["World’s Fair landmarks make this park an easy starting point for a Queens afternoon.", "queens-museum", "Queens Museum", "queens"],
    "new-york-botanical-garden": ["A garden visit pairs naturally with a food stop in nearby Belmont.", "arthur-avenue-market", "Arthur Avenue market", "bronx"],
    "historic-richmond-town": ["Preserved buildings turn Staten Island’s borough history into a place you can walk through.", "staten-island-ferry", "Staten Island Ferry"],
    "brooklyn-museum": ["The museum works well with a second stop around Prospect Park.", "prospect-park", "Prospect Park"],
    "high-line": ["The elevated path connects several west-side stops without needing a strict itinerary.", "little-island", "Little Island"],
    "bronx-zoo": ["Set aside substantial time for the grounds instead of treating it as a quick detour.", "new-york-botanical-garden", "New York Botanical Garden"],
    "queens-night-market": ["A seasonal market makes the borough’s food choices the main event; check its schedule first.", "flushing-meadows", "Flushing Meadows Corona Park"],
    "staten-island-ferry": ["The free crossing can become the start of a real island outing.", "snug-harbor", "Snug Harbor", "staten-island"]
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
    reason.textContent=`Why it’s featured: ${note[0]}`;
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
