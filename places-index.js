if (!Array.isArray(window.NYC_PLACES)) {
    throw new Error("NYC place data did not load. Check that places.js is available before places-index.js.");
}

const placeIndex = document.getElementById("places-index");
const placeSearch = document.getElementById("place-search");
const placeCount = document.getElementById("place-count");
const placesEmpty = document.getElementById("places-empty");
const placeFilters = document.querySelectorAll("[data-place-filter]");
const placeTypeLabels = {visit:"Visit", eat:"Eat & drink", stay:"Stay", shop:"Shop"};
const placeCategoryLabels = {
    sights:"Sight",
    parks:"Park",
    museums:"Museum",
    shopping:"Shopping",
    markets:"Market",
    food:"Food",
    stay:"Stay"
};
let selectedPlaceType = "all";
const placeBorough = document.getElementById("place-borough");
const placeArea = document.getElementById("place-area");
function updatePlaceAreas() {
    const current = placeArea.value;
    const areas = [...new Set(window.NYC_PLACES.filter(p => !placeBorough.value || p.borough === placeBorough.value).map(p => p.neighborhood))].sort();
    placeArea.replaceChildren(new Option("Every area", ""), ...areas.map(a => new Option(a, a)));
    placeArea.value = areas.includes(current) ? current : "";
}

document.getElementById("places-total").textContent = String(window.NYC_PLACES.length);

function createPlaceCard(place) {
    const card = document.createElement("article");
    card.className = `place-index-card place-index-card--${place.type}`;

    const image = document.createElement("img");
    image.className = "place-index-image";
    image.alt = place.name;
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    window.loadNYCPlaceImage(image, place);
    const areaView = document.createElement("span");
    areaView.className = "area-view-label";
    areaView.textContent = window.NYC_PHOTO_LABEL(place);
    areaView.hidden = !window.NYC_VERIFIED_PLACE_IMAGES?.[place.id]?.representative;

    const type = document.createElement("span");
    type.className = "place-index-type";
    type.textContent = ["shopping", "markets"].includes(place.category) ? "Shop" : placeTypeLabels[place.type];

    const location = document.createElement("p");
    location.className = "place-index-location";
    location.textContent = `${place.neighborhood} · ${place.borough}`;

    const heading = document.createElement("h2");
    heading.textContent = place.name;

    const description = document.createElement("p");
    description.className = "place-index-description";
    description.textContent = place.description;

    const category = document.createElement("span");
    category.className = "place-index-category";
    category.textContent = placeCategoryLabels[place.category] || place.category;

    const actions = document.createElement("div");
    actions.className = "place-index-actions";

    const website = document.createElement("a");
    website.className = "learn-more";
    website.href = place.website;
    const websiteLabel = place.status === "closed" ? "Venue history" : place.status === "shopping-area" ? "Area reference" : place.type === "stay" ? "Hotel details" : "Official details";
    website.setAttribute("aria-label", `${websiteLabel} for ${place.name}`);
    website.textContent = websiteLabel + " →";

    const mapLink = document.createElement("a");
    mapLink.className = "place-map-link";
    mapLink.href = `map.html?place=${encodeURIComponent(place.id)}`;
    mapLink.setAttribute("aria-label", `Show ${place.name} on the map`);
    mapLink.textContent = "Map →";

    const credit = document.createElement("a");
    credit.className = "place-map-link";
    credit.href = `sources.html#${encodeURIComponent(place.id)}`;
    credit.textContent = window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source";
    credit.setAttribute("aria-label", `${window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source"} for ${place.name}`);
    actions.append(website, mapLink, credit);
    card.append(image, areaView, type, location, heading, description, category, actions);
    return card;
}

function renderPlaceIndex() {
    const query = placeSearch.value.trim().toLowerCase();
    const filteredPlaces = window.NYC_PLACES.filter(place => {
        const typeMatches = selectedPlaceType === "all" || (selectedPlaceType === "shop" ? ["shopping", "markets"].includes(place.category) : place.type === selectedPlaceType && !["shopping", "markets"].includes(place.category));
        const searchText = [
            place.name,
            place.borough,
            place.neighborhood,
            place.type,
            place.category,
            place.description,
            ...place.interests
        ].join(" ").toLowerCase();
        return typeMatches && (!placeBorough.value || place.borough === placeBorough.value) && (!placeArea.value || place.neighborhood === placeArea.value) && searchText.includes(query);
    });

    placeIndex.replaceChildren(...filteredPlaces.map(createPlaceCard));
    placeCount.textContent = `Showing ${filteredPlaces.length} of ${window.NYC_PLACES.length} places`;
    placesEmpty.hidden = filteredPlaces.length > 0;
}

placeFilters.forEach(button => {
    const type = button.dataset.placeFilter;
    const count = type === "all"
        ? window.NYC_PLACES.length
        : window.NYC_PLACES.filter(place => type === "shop" ? ["shopping", "markets"].includes(place.category) : place.type === type && !["shopping", "markets"].includes(place.category)).length;
    button.textContent = `${placeTypeLabels[type] || "All"} (${count})`;

    button.addEventListener("click", () => {
        selectedPlaceType = type;
        placeFilters.forEach(filter => {
            const isSelected = filter === button;
            filter.classList.toggle("active", isSelected);
            filter.setAttribute("aria-pressed", String(isSelected));
        });
        renderPlaceIndex();
    });
});

placeSearch.addEventListener("input", renderPlaceIndex);
placeBorough.addEventListener("change", () => {updatePlaceAreas(); renderPlaceIndex();});
placeArea.addEventListener("change", renderPlaceIndex);
updatePlaceAreas();
renderPlaceIndex();
