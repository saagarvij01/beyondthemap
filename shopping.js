const shoppingCards = [...document.querySelectorAll(".shopping-place")];
const shoppingPlaceById = new Map(window.NYC_PLACES.map(place => [place.id, place]));
for (const card of shoppingCards) {
    const place = shoppingPlaceById.get(card.dataset.placeId);
    if (!place) continue;
    const image = document.createElement("img");
    image.className = "shopping-image";
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    window.loadNYCPlaceImage(image, place);
    card.prepend(image);
    const imageInfo = window.NYC_VERIFIED_PLACE_IMAGES[place.id];
    if (imageInfo?.representative) {
        const context = document.createElement("span");
        context.className = "image-context";
        context.textContent = window.NYC_PHOTO_LABEL(place);
        image.after(context);
    }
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
    let count = 0;
    const filtering = !!(shoppingBorough.value || shoppingArea.value || shoppingStyle.value);
    const matches = shoppingCards.filter(card => (!shoppingBorough.value || card.dataset.borough === shoppingBorough.value) &&
        (!shoppingArea.value || card.dataset.area === shoppingArea.value) &&
        (!shoppingStyle.value || card.dataset.style === shoppingStyle.value));
    shoppingCards.forEach(card => {
        const index = matches.indexOf(card);
        const show = index >= 0 && (filtering || showAllShopping || index < 8);
        card.hidden = !show;
        if (show) count++;
    });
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
