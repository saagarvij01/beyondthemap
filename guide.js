if (!Array.isArray(window.NYC_PLACES)) {
    throw new Error("NYC place data did not load. Check that places.js is available before guide.js.");
}

function renderGuidePlaces(type, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const guidePlaces = window.NYC_PLACES.filter(place => place.type === type);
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
        const websiteLabel = place.status === "closed" ? "Venue history" : "Official details";
        website.setAttribute("aria-label", `${websiteLabel} for ${place.name}`);
        website.textContent = websiteLabel + " →";

        const mapLink = document.createElement("a");
        mapLink.className = "place-map-link";
        mapLink.href = `map.html?place=${encodeURIComponent(place.id)}`;
        mapLink.textContent = "Map →";

        const credit = document.createElement("a");
        credit.className = "place-map-link";
        credit.href = `sources.html#${encodeURIComponent(place.id)}`;
        credit.textContent = "Photo credit";
        credit.setAttribute("aria-label", `Photo credit for ${place.name}`);
        actions.append(website, mapLink, credit);
        card.append(image, location, heading, description, actions);
        return card;
    }));
}

renderGuidePlaces("eat", "food-places");
renderGuidePlaces("stay", "stay-places");
