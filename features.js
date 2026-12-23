const featuredIds = [
    "times-square", "central-park", "brooklyn-bridge", "metropolitan-museum",
    "flushing-meadows", "new-york-botanical-garden", "historic-richmond-town",
    "brooklyn-museum", "high-line", "bronx-zoo", "queens-night-market",
    "staten-island-ferry"
];
const featureNotes = {
    "times-square": ["For a quieter stop after the Broadway marquees, consider nearby Bryant Park.", "bryant-park", "Bryant Park"],
    "central-park": ["If a museum is part of your day, compare the Met’s location on the park’s east side.", "metropolitan-museum", "The Met"],
    "brooklyn-bridge": ["Our Brooklyn outing crosses toward DUMBO. Check the start and return notes before setting off.", "dumbo-waterfront", "DUMBO waterfront", "brooklyn"],
    "metropolitan-museum": ["Choose a gallery to focus on; Central Park is an outdoor option next door.", "central-park", "Central Park"],
    "flushing-meadows": ["The Queens Museum adds the city’s Panorama to a visit to the World’s Fair grounds.", "queens-museum", "Queens Museum", "queens"],
    "new-york-botanical-garden": ["The Bronx outing includes time for the garden and the walk to Arthur Avenue in Belmont.", "arthur-avenue-market", "Arthur Avenue market", "bronx"],
    "historic-richmond-town": ["Richmond Town and the ferry terminal are separate visits; check travel time before combining them.", "staten-island-ferry", "Staten Island Ferry"],
    "brooklyn-museum": ["For an outdoor stop after the galleries, consider neighboring Prospect Park.", "prospect-park", "Prospect Park"],
    "high-line": ["Little Island is another waterfront stop to consider after a section of the High Line.", "little-island", "Little Island"],
    "bronx-zoo": ["The Botanical Garden is a separate visit. Allow time for the zoo grounds before adding it.", "new-york-botanical-garden", "New York Botanical Garden"],
    "queens-night-market": ["Confirm dates with the organizer before planning around the market; the park is a separate option.", "flushing-meadows", "Flushing Meadows Corona Park"],
    "staten-island-ferry": ["The Harbor to gardens outing continues from St. George by bus to Snug Harbor.", "snug-harbor", "Snug Harbor", "staten-island"]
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
    pair.textContent=`Map ${note[2]} →`;
    const actions = document.createElement("div");
    actions.className = "city-feature-actions";
    const map = document.createElement("a");
    map.className = "learn-more";
    map.href = `map.html?place=${encodeURIComponent(place.id)}`;
    map.textContent = "Find it on the map →";
    const details = document.createElement("a");
    details.className = "learn-more";
    details.href = place.website;
    details.textContent = `${place.name} details ↗`;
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
