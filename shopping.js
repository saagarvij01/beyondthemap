const shoppingCards = [...document.querySelectorAll(".shopping-place")];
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
