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
    const price = document.getElementById("guide-price");
    const guidePlaces = window.NYC_PLACES.filter(place => place.type === type && place.status !== "closed" &&
        (!borough.value || place.borough === borough.value) &&
        (!area.value || place.neighborhood === area.value) &&
        (!cuisine || !cuisine.value || foodCuisine(place) === cuisine.value) &&
        (!menu || !menu.value || foodMenu(place) === menu.value) &&
        (!price || !price.value || place.costLevel === Number(price.value)));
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

        const details = document.createElement("p");
        details.className = "place-guide-details";
        details.textContent = type === "eat"
            ? `${foodCuisine(place)} · ${foodMenu(place)} · ${["Free", "Budget", "Moderate", "Higher"][place.costLevel] || "Price varies"} tier`
            : `${["Free", "Budget", "Moderate", "Higher"][place.costLevel] || "Price varies"} tier`;
        const description = document.createElement("p");
        description.className = "place-guide-description";
        description.textContent = place.description;

        const practical = document.createElement("div");
        practical.className = "place-guide-practical";
        if (place.address) {
            const address = document.createElement("p");
            address.textContent = "Where: " + place.address;
            practical.append(address);
        }
        if (type === "eat" && place.dish) {
            const dish = document.createElement("p");
            dish.textContent = "Try: " + place.dish;
            practical.append(dish);
        }
        if (type === "eat" && place.bookingNote) {
            const booking = document.createElement("p");
            booking.textContent = "Before you go: " + place.bookingNote;
            practical.append(booking);
        }
        if (place.status === "seasonal") {
            const seasonal = document.createElement("p");
            seasonal.textContent = "Seasonal listing. Confirm current dates.";
            practical.append(seasonal);
        }
        if (type === "eat") {
            const verified = document.createElement("p");
            verified.className = "place-guide-checked";
            verified.textContent = place.checkedAt
                ? "Visitor details checked " + place.checkedAt + ". Recheck hours, menus, prices, and availability."
                : "Current hours, menus, prices, and availability have not been independently checked.";
            practical.append(verified);
        } else if (place.checkedAt) {
            const checked = document.createElement("p");
            checked.className = "place-guide-checked";
            checked.textContent = "Listing checked " + place.checkedAt + ".";
            practical.append(checked);
        }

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

        const menu = place.menuUrl && type === "eat" ? document.createElement("a") : null;
        if (menu) {
            menu.className = "place-map-link";
            menu.href = place.menuUrl;
            menu.textContent = "Menu ↗";
        }

        const visitorSources = [];
        for (const [url, label] of [
            [place.accessUrl, "Visitor access ↗"],
            [place.ticketsUrl, "Tickets & admission ↗"]
        ]) {
            if (!url || url === place.website) continue;
            const link = document.createElement("a");
            link.className = "place-map-link";
            link.href = url;
            link.textContent = label;
            visitorSources.push(link);
        }

        const credit = document.createElement("a");
        credit.className = "place-map-link";
        credit.href = `sources.html#${encodeURIComponent(place.id)}`;
        credit.textContent = window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source";
        credit.setAttribute("aria-label", `${window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source"} for ${place.name}`);
        const photoByline = document.createElement("p");
        photoByline.className = "place-photo-byline";
        if (window.NYC_HAS_DOCUMENTED_PHOTO(place)) {
            const attribution = window.NYC_PHOTO_CREDITS[place.id];
            photoByline.textContent = `Photo: ${attribution.credit} · ${attribution.license}`;
        } else {
            photoByline.textContent = "Original site illustration";
        }
        actions.append(website, mapLink);
        if (menu) actions.append(menu);
        actions.append(...visitorSources);
        actions.append(credit);
        card.append(image, areaView, location, heading, details, description, practical, actions, photoByline);
        return card;
    }));
}

function foodCuisine(place) {
    const id=place.id;
    if (/pizza|pizzeria|lucali|robertas|deninos/.test(id)) return "Pizza";
    if (/bakery|magnolia|levain|ices/.test(id)) return "Bakery";
    if (/katzs|russ-and-daughters|barney-greengrass/.test(id)) return "Deli";
    if (/xian|nan-xiang/.test(id)) return "Chinese";
    if (/sripraphai/.test(id)) return "Thai";
    if (/jackson-diner/.test(id)) return "Indian";
    if (/mamouns|halal-guys|cafe-mogador/.test(id)) return "Middle Eastern";
    if (/arthur-avenue|enoteca-maria|eataly|lilia/.test(id)) return "Italian";
    if (/tacos|casa-enrique/.test(id)) return "Mexican";
    if (/market-hall|night-market/.test(id)) return "Markets";
    return "American & European";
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
