const era = document.getElementById("history-era");
if (era) era.addEventListener("change", () => document.querySelectorAll(".timeline article").forEach(card => card.hidden = !!era.value && card.dataset.era !== era.value));
const borough = document.getElementById("borough-filter");
if (borough) borough.addEventListener("change", () => document.querySelectorAll(".borough-list .borough").forEach(card => card.hidden = !!borough.value && card.querySelector("h2").textContent !== borough.value));
