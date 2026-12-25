// Keep the homepage and Explore cards in sync with the full outing details.
document.querySelectorAll(".home-walk-card[href^='walk-'], .home-walk-card[data-walk-id]").forEach(card => {
    const id = card.dataset.walkId || card.getAttribute("href").replace(/^walk-/, "").replace(/\.html$/, "");
    const walk = window.NYC_WALKS.find(item => item.id === id);
    if (!walk) return;
    const time = card.querySelector("[data-walk-time]");
    const travel = card.querySelector("[data-walk-travel]");
    if (time) time.textContent = walk.duration[0].toUpperCase() + walk.duration.slice(1);
    if (travel) travel.textContent = walk.timing.cardTravel;
});
