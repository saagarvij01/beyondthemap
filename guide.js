if (!Array.isArray(window.NYC_PLACES)) {
    throw new Error("NYC place data did not load. Check that places.js is available before guide.js.");
}

function renderGuidePlaces(type, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const borough = document.getElementById("guide-borough");
    const area = document.getElementById("guide-area");
    const cuisine = document.getElementById("guide-cuisine");
    const menu = document.getElementById("guide-menu");
    const guidePlaces = window.NYC_PLACES.filter(place => place.type === type && place.status !== "closed" &&
        (!borough.value || place.borough === borough.value) &&
        (!area.value || place.neighborhood === area.value) &&
        (!cuisine || !cuisine.value || foodCuisine(place) === cuisine.value) &&
        (!menu || !menu.value || foodMenu(place) === menu.value));
    document.getElementById("guide-count").textContent = `Showing ${guidePlaces.length} ${type === "eat" ? "food stops" : "places to stay"}`;
    document.getElementById("guide-empty").hidden = guidePlaces.length > 0;
    container.replaceChildren(...guidePlaces.map(place => {
        const card = document.createElement("article");
        card.className = "place-guide-card";

        const image = document.createElement("img");
        image.className = "place-guide-image";
        image.alt = place.name;
        image.loading = "lazy";
        image.width = 800;
        image.height = 450;
        window.loadNYCPlaceImage(image, place);
        const areaView = document.createElement("span");
        areaView.className = "area-view-label";
        areaView.textContent = window.NYC_PHOTO_LABEL(place);
        areaView.hidden = !window.NYC_VERIFIED_PLACE_IMAGES?.[place.id]?.representative;

        const location = document.createElement("p");
        location.className = "place-guide-location";
        location.textContent = `${place.neighborhood} · ${place.borough}`;

        const heading = document.createElement("h2");
        heading.textContent = place.name;

        const description = document.createElement("p");
        description.className = "place-guide-description";
        description.textContent = place.description;

        const actions = document.createElement("div");
        actions.className = "place-guide-actions";

        const website = document.createElement("a");
        website.className = "learn-more";
        website.href = place.website;
        const websiteLabel = place.website.includes("openstreetmap.org/search") ? "Find this area" : "Venue details";
        website.setAttribute("aria-label", `${websiteLabel} for ${place.name}`);
        website.textContent = websiteLabel + " →";

        const mapLink = document.createElement("a");
        mapLink.className = "place-map-link";
        mapLink.href = `map.html?place=${encodeURIComponent(place.id)}`;
        mapLink.textContent = "Map →";

        const credit = document.createElement("a");
        credit.className = "place-map-link";
        credit.href = `sources.html#${encodeURIComponent(place.id)}`;
        credit.textContent = window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source";
        credit.setAttribute("aria-label", `${window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source"} for ${place.name}`);
        actions.append(website, mapLink, credit);
        card.append(image, areaView, location, heading, description, actions);
        return card;
    }));
}

function foodCuisine(place) {
    const value = (place.name + " " + place.description).toLowerCase();
    if (/pizza|pizzeria/.test(value)) return "Pizza";
    if (/bakery|baker|pastr|bread|bagel/.test(value)) return "Bakery";
    if (/deli|sandwich/.test(value)) return "Deli";
    if (/chinese|korean|japanese|dim sum|ramen|noodle|asian/.test(value)) return "Asian";
    return "Other";
}
function foodMenu(place) {
    const value = (place.name + " " + place.description).toLowerCase();
    if (/bakery|baker|coffee|dessert|pastr|cafe/.test(value)) return "Sweets & coffee";
    if (/pizza|slice|bagel|deli|sandwich|quick/.test(value)) return "Quick bite";
    return "Sit-down meal";
}
function setupGuide(type, id) {
    const borough = document.getElementById("guide-borough");
    if (!borough) return;
    const area = document.getElementById("guide-area");
    function updateAreas() {
        const current = area.value;
        const areas = [...new Set(window.NYC_PLACES.filter(p => p.type === type && p.status !== "closed" && (!borough.value || p.borough === borough.value)).map(p => p.neighborhood))].sort();
        area.replaceChildren(new Option("Every area", ""), ...areas.map(a => new Option(a, a)));
        area.value = areas.includes(current) ? current : "";
    }
    borough.addEventListener("change", () => { updateAreas(); renderGuidePlaces(type, id); });
    for (const control of document.querySelectorAll(".guide-filter-row select:not(#guide-borough)")) control.addEventListener("change", () => renderGuidePlaces(type, id));
    updateAreas();
    renderGuidePlaces(type, id);
}
setupGuide("eat", "food-places");
setupGuide("stay", "stay-places");
const guideTotal = document.getElementById("guide-total");
if (guideTotal) guideTotal.textContent = window.NYC_PLACES.filter(place => place.status !== "closed" && place.type === (document.getElementById("food-places") ? "eat" : "stay")).length;
