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
    const cards = guidePlaces.map(place => {
        const card = document.createElement("article");
        card.className = "place-guide-card";

        const image = document.createElement("img");
        image.className = "place-guide-image";
        image.alt = place.name;
        image.loading = "lazy";
        image.width = 800;
        image.height = 450;
        window.loadNYCPlaceImage(image, place, type === "stay"
            ? "(max-width: 999px) 24vw, 16vw" : "(max-width: 999px) 24vw, 12vw");
        const areaView = document.createElement("span");
        areaView.className = "area-view-label";
        areaView.textContent = window.NYC_PHOTO_LABEL(place);
        areaView.hidden = !areaView.textContent;

        const location = document.createElement("p");
        location.className = "place-guide-location";
        location.textContent = `${place.neighborhood} · ${place.borough}`;

        const heading = document.createElement(type === "stay" ? "h3" : "h2");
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
        if (place.visitorGuidance) {
            const guidance = document.createElement("p");
            guidance.textContent = place.visitorGuidance.note;
            practical.append(guidance);
        }

        const actions = document.createElement("div");
        actions.className = "place-guide-actions";

        const website = document.createElement("a");
        website.className = "learn-more";
        website.href = place.website;
        const websiteLabel = place.visitorGuidance?.url === place.website ? place.visitorGuidance.label :
            place.website.includes("openstreetmap.org/search") ? "Find this area" : type === "stay" ? "Hotel website" : "Venue details";
        website.setAttribute("aria-label", `${websiteLabel} for ${place.name}`);
        website.textContent = websiteLabel + " →";

        const mapLink = document.createElement("a");
        mapLink.className = "place-map-link";
        mapLink.href = `map.html?place=${encodeURIComponent(place.id)}`;
        mapLink.textContent = "Map →";

        const visitorSources = [];
        for (const [url, label] of window.NYC_VISITOR_LINKS(place)) {
            const link = document.createElement("a");
            link.className = "place-map-link";
            link.href = url;
            link.textContent = label + " ↗";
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
        actions.append(window.BTMSaved.button(place), website, mapLink);
        actions.append(...visitorSources);
        actions.append(credit);
        const copy = document.createElement("div");
        copy.className = "place-guide-copy";
        const photo = document.createElement("div");
        photo.className = "place-guide-photo";
        photo.append(image, areaView);
        copy.append(location, heading, details, description, practical, actions, photoByline);
        card.append(photo, copy);
        return card;
    });
    if (type !== "stay") {
        container.replaceChildren(...cards);
        return;
    }
    // Borough headings keep the hotel list useful when filters span the city.
    const groups = [];
    for (const name of ["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"]) {
        const entries = cards.filter((card, index) => guidePlaces[index].borough === name);
        if (!entries.length) continue;
        const section = document.createElement("section");
        section.className = "stay-borough-group";
        const heading = document.createElement("h2");
        heading.textContent = name;
        const list = document.createElement("div");
        list.className = "stay-borough-entries";
        list.append(...entries);
        section.append(heading, list);
        groups.push(section);
    }
    container.replaceChildren(...groups);
}

function foodCuisine(place) {
    return place.cuisine || "Not specified";
}
function foodMenu(place) {
    return place.menuStyle || "Not specified";
}
function setupGuide(type, id) {
    const borough = document.getElementById("guide-borough");
    if (!borough || !document.getElementById(id)) return;
    const area = document.getElementById("guide-area");
    const cuisine = document.getElementById("guide-cuisine");
    if (cuisine) {
        const cuisines = [...new Set(window.NYC_PLACES.filter(p => p.type === "eat" && p.status !== "closed").map(foodCuisine))].sort();
        cuisine.replaceChildren(new Option("All cuisines", ""), ...cuisines.map(value => new Option(value, value)));
    }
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
