const shoppingCards = [...document.querySelectorAll(".shopping-place")];
const shoppingPlaceById = new Map(window.NYC_PLACES.map(place => [place.id, place]));
const corridorGuides = {
    "soho-broadway": "Start on Broadway near Prince Street. Browse the Broadway storefronts, then turn toward the smaller shops on Spring Street.",
    "williamsburg-bedford": "Start at Bedford Avenue and North 7th Street. Browse the storefronts along Bedford, then compare the side streets near North 6th Street.",
    "shop-orchard-street": "Start on Orchard Street at Delancey Street. Browse independent shops north toward Rivington Street and stop by the Tenement Museum nearby.",
    "shop-fifth-avenue-park-slope": "Start at Fifth Avenue and Union Street. Browse the avenue’s independent shops, then continue toward the bookstores and cafes near 7th Street.",
    "shop-74th-street-jackson-heights": "Start at 74th Street and Roosevelt Avenue. Browse specialty groceries and clothing stores on the way toward 37th Avenue.",
    "shop-austin-street": "Start at Austin Street and 71st Avenue. Browse the shops near the Forest Hills station, then continue toward Ascan Avenue."
};
for (const card of shoppingCards) {
    const place = shoppingPlaceById.get(card.dataset.placeId);
    if (!place) continue;
    card.append(window.BTMSaved.button(place));
    const visitNote = corridorGuides[place.id] || place.schedule || (place.address ? `Start at ${place.address}.` : "");
    if (visitNote && !card.querySelector(".shopping-visit-note")) {
        const practical = document.createElement("p");
        practical.className = "shopping-visit-note";
        practical.textContent = visitNote;
        card.querySelector("h2")?.after(practical);
    }
    const hasVisitorLink = [...card.querySelectorAll("a")].some(link =>
        new URL(link.href, location.href).origin !== location.origin);
    if (place.website && !place.website.includes("openstreetmap.org/search") && !hasVisitorLink) {
        const official = document.createElement("a");
        official.className = "learn-more";
        official.href = place.website;
        official.textContent = "Visitor information →";
        card.append(official);
    }
    const image = document.createElement("img");
    image.className = "shopping-image";
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    window.loadNYCPlaceImage(image, place, "(max-width: 700px) 28vw, 14vw");
    const photo = document.createElement("div");
    photo.className = "shopping-photo";
    photo.append(image);
    const imageInfo = window.NYC_VERIFIED_PLACE_IMAGES[place.id];
    if (imageInfo?.representative) {
        const context = document.createElement("span");
        context.className = "image-context";
        context.textContent = window.NYC_PHOTO_LABEL(place);
        photo.append(context);
    }
    const credit = window.NYC_PHOTO_CREDITS?.[place.id];
    const byline = document.createElement("p");
    byline.className = "place-photo-byline";
    byline.textContent = window.NYC_HAS_DOCUMENTED_PHOTO(place) ? `Photo: ${credit.credit} · ${credit.license}` : "Original site illustration";
    if (window.NYC_HAS_DOCUMENTED_PHOTO(place)) {
        const source = document.createElement("a");
        source.href = `sources.html#${encodeURIComponent(place.id)}`;
        source.textContent = "Credit details";
        byline.append(" · ", source);
    }
    card.append(byline);
    const copy = document.createElement("div");
    copy.className = "shopping-copy";
    copy.append(...card.childNodes);
    card.replaceChildren(photo, copy);
}

const shoppingBorough = document.getElementById("shopping-borough");
const shoppingArea = document.getElementById("shopping-area");
const shoppingStyle = document.getElementById("shopping-style");
function updateShoppingAreas() {
    const current = shoppingArea.value;
    const areas = [...new Set(shoppingCards.filter(c => !shoppingBorough.value || c.dataset.borough === shoppingBorough.value).map(c => c.dataset.area))].sort();
    shoppingArea.replaceChildren(new Option("Every area", ""), ...areas.map(a => new Option(a, a)));
    shoppingArea.value = areas.includes(current) ? current : "";
}
const shoppingMore = document.getElementById("shopping-more");
let showAllShopping = false;
function filterShopping() {
    const filtering = !!(shoppingBorough.value || shoppingArea.value || shoppingStyle.value);
    const matches = shoppingCards.filter(card => (!shoppingBorough.value || card.dataset.borough === shoppingBorough.value) &&
        (!shoppingArea.value || card.dataset.area === shoppingArea.value) &&
        (!shoppingStyle.value || card.dataset.style === shoppingStyle.value));
    const visible = new Set(filtering || showAllShopping ? matches : matches.slice(0, 8));
    shoppingCards.forEach(card => { card.hidden = !visible.has(card); });
    const count = visible.size;
    document.getElementById("shopping-count").textContent = `Showing ${count} of ${matches.length} shopping areas`;
    shoppingMore.hidden = filtering || matches.length <= 8;
    shoppingMore.textContent = showAllShopping ? "Show fewer areas" : `Show all ${shoppingCards.length} shopping areas`;
    document.getElementById("shopping-empty").hidden = count > 0;
}
shoppingBorough.addEventListener("change", () => {updateShoppingAreas(); filterShopping();});
shoppingArea.addEventListener("change", filterShopping);
shoppingStyle.addEventListener("change", filterShopping);
shoppingMore.addEventListener("click", () => { showAllShopping = !showAllShopping; filterShopping(); });
updateShoppingAreas(); filterShopping();
