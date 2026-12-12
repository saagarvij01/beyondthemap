const destinations = [
            {
                name: "Statue of Liberty",
                borough: "New York Harbor",
                category: ["landmarks", "history"],
                description: "Take the ferry to Liberty Island for a close look at the statue and harbor. Reserve ferry tickets through the official operator.",
                image: "images/statue-of-liberty.jpg",
                website: "https://www.nps.gov/stli/"
            },
            {
                name: "Central Park",
                borough: "Manhattan",
                category: ["parks", "landmarks"],
                description: "Trade traffic for paths, lawns and ponds. The park is big enough to make one small area your whole afternoon.",
                image: "images/central-park.jpg",
                photoCredit: "Christian David",
                photoLicense: "CC BY-SA 4.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:Bow_Bridge_with_the_Central_Park_South_skyline,_Central_Park,_Manhattan,_New_York.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
                website: "https://www.centralparknyc.org/"
            },
            {
                name: "Brooklyn Bridge",
                borough: "Brooklyn / Manhattan",
                category: ["landmarks", "history"],
                description: "Walk the pedestrian path between Manhattan and Brooklyn. Early morning gives you room to pause for the harbor view.",
                image: "",
                website: "https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml"
            },
            {
                name: "Times Square",
                borough: "Manhattan",
                category: ["landmarks", "culture"],
                description: "See the lights and theater marquees, then explore the side streets of the Theater District on foot.",
                image: "images/times-square.jpg",
                photoCredit: "Jakub Hałun",
                photoLicense: "CC BY 4.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:Times_Square,_New_York_City,_20231006_1916_2338.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by/4.0/",
                website: "https://www.timessquarenyc.org/"
            },
            {
                name: "Empire State Building",
                borough: "Manhattan",
                category: ["landmarks", "history"],
                description: "Look up at the Art Deco tower from the street, or book an observation deck visit for a view over Manhattan.",
                image: "",
                website: "https://www.esbnyc.com/"
            },
            {
                name: "The Metropolitan Museum of Art",
                borough: "Manhattan",
                category: ["culture", "history"],
                description: "Pick one gallery or collection area instead of trying to see everything. The Met rewards a slower visit.",
                image: "",
                website: "https://www.metmuseum.org/"
            },
            {
                name: "Ellis Island",
                borough: "New York Harbor",
                category: ["history", "culture"],
                description: "Ride the ferry to the former immigration station and explore the stories inside the museum.",
                image: "https://commons.wikimedia.org/wiki/Special:FilePath/Main%20building%2C%20Ellis%20Island%20NY.jpg?width=800",
                photoCredit: "David Brossard",
                photoLicense: "CC BY-SA 2.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:Main%20building%2C%20Ellis%20Island%20NY.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
                website: "https://www.nps.gov/elis/"
            },
            {
                name: "Flushing Meadows Corona Park",
                borough: "Queens",
                category: ["parks", "history"],
                description: "Stand beneath the Unisphere, then wander the paths built around the former World’s Fair grounds.",
                image: "https://commons.wikimedia.org/wiki/Special:FilePath/Flushing%20Meadows%20Corona%20Park%20Unisphere.jpg?width=800",
                photoCredit: "Kidfly182",
                photoLicense: "CC BY-SA 4.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:Flushing%20Meadows%20Corona%20Park%20Unisphere.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
                website: "https://www.nycgovparks.org/parks/flushing-meadows-corona-park"
            },
            {
                name: "New York Botanical Garden",
                borough: "The Bronx",
                category: ["parks", "culture"],
                description: "Spend time among gardens, conservatory displays and forest trails in the Bronx. Check the day's ticket options.",
                image: "https://commons.wikimedia.org/wiki/Special:FilePath/NYBG%20Conservatory%20NY1.jpg?width=800",
                photoCredit: "Acroterion",
                photoLicense: "CC BY-SA 4.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:NYBG%20Conservatory%20NY1.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
                website: "https://www.nybg.org/"
            },
            {
                name: "Historic Richmond Town",
                borough: "Staten Island",
                category: ["history", "culture"],
                description: "Step into Staten Island’s preserved village to explore buildings and everyday life from different eras.",
                image: "https://commons.wikimedia.org/wiki/Special:FilePath/RIchmondTownSI.jpg?width=800",
                photoCredit: "GK tramrunner229",
                photoLicense: "CC BY-SA 3.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:RIchmondTownSI.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
                website: "https://www.historicrichmondtown.org/"
            },
            {
                name: "Brooklyn Museum",
                borough: "Brooklyn",
                category: ["culture"],
                description: "Find art from across time and cultures at the museum near Prospect Park. Choose a gallery that catches your eye.",
                image: "https://commons.wikimedia.org/wiki/Special:FilePath/Brooklyn%20Museum%20-%20Entrance%20(52302265063).jpg?width=800",
                photoCredit: "Ajay Suresh",
                photoLicense: "CC BY 2.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:Brooklyn%20Museum%20-%20Entrance%20(52302265063).jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by/2.0/",
                website: "https://www.brooklynmuseum.org/"
            },
            {
                name: "The High Line",
                borough: "Manhattan",
                category: ["parks", "culture"],
                description: "Follow a former rail line above Manhattan’s west side, with plantings, art and views between buildings.",
                image: "https://commons.wikimedia.org/wiki/Special:FilePath/High%20Line%20park.jpg?width=800",
                photoCredit: "ElChicoBlanco",
                photoLicense: "CC BY-SA 3.0",
                photoSource: "https://commons.wikimedia.org/wiki/File:High%20Line%20park.jpg",
                photoLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
                website: "https://www.thehighline.org/"
            }
        ];

        const grid = document.getElementById("destinations");
        const search = document.getElementById("search");
        const filters = document.querySelectorAll(".filter");

        let selectedCategory = "all";

        function getPlaceImage(image) {
            return typeof image === "string" && (image.startsWith("http") || image.startsWith("images/"))
                ? image
                : "";
        }

        function renderDestinations() {
            const query = search.value.toLowerCase().trim();

            const filtered = destinations.filter(place => {
                const matchesCategory =
                    selectedCategory === "all" ||
                    place.category.includes(selectedCategory);

                const searchableText = (
                    place.name + " " +
                    place.borough + " " +
                    place.description + " " +
                    place.category.join(" ")
                ).toLowerCase();

                return matchesCategory &&
                       searchableText.includes(query);
            });

            grid.innerHTML = filtered.map(place => `
                <article class="destination-card">

                    ${place.image ? `
                        <div class="image-wrapper">
                            <img
                                src="${getPlaceImage(place.image)}"
                                alt="${place.name}"
                                loading="lazy"
                                width="800"
                                height="600">
                        </div>
                    ` : ""}

                    ${place.photoCredit ? `<p class="photo-credit">Photo: <a href="${place.photoSource}">${place.photoCredit}</a> · <a href="${place.photoLicenseUrl}">${place.photoLicense}</a> (cropped)</p>` : ""}
                    <div class="card-content">
                        <span class="card-location">
                            ${place.borough}
                        </span>

                        <h3>${place.name}</h3>

                        <p>${place.description}</p>

                        <a class="learn-more"
                           href="${place.website}"
                           aria-label="Visitor information for ${place.name}">
                            Visitor information &rarr;
                        </a>
                    </div>
                </article>
            `).join("");

            document.getElementById("result-count").textContent =
                `Showing ${filtered.length} of ${destinations.length} destinations`;

            document.getElementById("no-results").hidden =
                filtered.length !== 0;
        }

        if (grid && search) {
            filters.forEach(button => {
                button.addEventListener("click", () => {
                    filters.forEach(filter => {
                        filter.classList.remove("active");
                        filter.setAttribute("aria-pressed", "false");
                    });

                    button.classList.add("active");
                    button.setAttribute("aria-pressed", "true");

                    selectedCategory = button.dataset.filter;

                    renderDestinations();
                });
            });

            search.addEventListener("input", renderDestinations);

            renderDestinations();
        }


// The shortlist recommendations use the curated places shown in the directory.
const visitNotes = {
  "Statue of Liberty": {cost:"ticket", time:"long", interests:["history","views"], tip:"Allow extra time for the ferry and security."},
  "Central Park": {cost:"free", time:"short", interests:["outdoors","views"], tip:"Start with one corner of the park; you can always keep walking."},
  "Brooklyn Bridge": {cost:"free", time:"short", interests:["outdoors","history","views"], tip:"Use the pedestrian path and bring water for the walk."},
  "Times Square": {cost:"free", time:"short", interests:["art","views"], tip:"The public square is free; shows and attractions cost extra."},
  "Empire State Building": {cost:"ticket", time:"short", interests:["history","views"], tip:"The observation deck requires a ticket; street views are free."},
  "The Metropolitan Museum of Art": {cost:"ticket", time:"long", interests:["art","history"], tip:"Check admission details and pick a few galleries in advance."},
  "Ellis Island": {cost:"ticket", time:"long", interests:["history","views"], tip:"The museum is reached by a paid ferry; plan for the round trip."},
  "Flushing Meadows Corona Park": {cost:"free", time:"short", interests:["outdoors","history","views"], tip:"The Unisphere and park paths are an easy free starting point."},
  "New York Botanical Garden": {cost:"ticket", time:"long", interests:["outdoors","art"], tip:"Check current admission and seasonal displays before leaving."},
  "Historic Richmond Town": {cost:"ticket", time:"long", interests:["history","art"], tip:"Check the schedule; tours and programs vary by date."},
  "Brooklyn Museum": {cost:"ticket", time:"long", interests:["art","history"], tip:"Check current admission and exhibitions before your visit."},
  "The High Line": {cost:"free", time:"short", interests:["outdoors","art","views"], tip:"Enter at a nearby access point and walk only as far as you like."}
};

const interestForm = document.getElementById("interest-form");
if (interestForm) {
const resultsPanel = document.getElementById("finder-results");
document.getElementById("surprise-me").addEventListener("click", () => {
  const interests = [...interestForm.querySelectorAll('input[name="interest"]')];
  interests.forEach(input => { input.checked = false; });
  interests[Math.floor(Math.random() * interests.length)].checked = true;
  interestForm.requestSubmit();
});

interestForm.addEventListener("submit", event => {
  event.preventDefault();
  const choices = [...interestForm.querySelectorAll('input[name="interest"]:checked')].map(input => input.value);
  const budget = interestForm.elements.budget.value;
  const time = interestForm.elements.time.value;
  const candidates = destinations
    .filter(place => budget !== "free" || visitNotes[place.name].cost === "free")
    .map(place => {
      const note = visitNotes[place.name];
      const matched = note.interests.filter(interest => choices.includes(interest));
      const score = matched.length * 4 + (note.time === time ? 2 : 0) + (choices.length === 0 && note.cost === "free" ? 1 : 0);
      return {place, note, matched, score};
    })
    .sort((a,b) => b.score - a.score || a.place.name.localeCompare(b.place.name));
  const selected = [];
  for (const item of candidates) {
    if (selected.length === 3) break;
    if (selected.some(entry => entry.place.borough === item.place.borough) && candidates.some(other => !selected.includes(other) && !selected.some(entry => entry.place.borough === other.place.borough))) continue;
    selected.push(item);
  }
  const labels = {outdoors:"outdoor time", art:"art and culture", history:"history", views:"a good view"};
  document.getElementById("finder-summary").textContent = choices.length ?
    'You picked ' + choices.map(choice => labels[choice]).join(', ') + '. Here are a few places that suit that kind of afternoon.' :
    'No interests picked, so we found a few easy places to start.';
  const list = document.getElementById("recommendations");
  list.replaceChildren();
  selected.forEach(({place,note,matched}, index) => {
    const article = document.createElement("article");
    const imageUrl = getPlaceImage(place.image);
    if (imageUrl) {
      const image = document.createElement("img");
      image.className = "recommendation-image";
      image.src = imageUrl;
      image.alt = place.name;
      image.loading = "lazy";
      article.append(image);
    }
    const number = document.createElement("span"); number.className="recommendation-number"; number.textContent=String(index+1).padStart(2,"0");
    const heading = document.createElement("h4"); heading.textContent=place.name;
    const location = document.createElement("p"); location.className="recommendation-location"; location.textContent=place.borough + ' · ' + (note.cost === "free" ? "Free to explore" : "Ticket or paid ferry");
    const reason = document.createElement("p"); reason.textContent=(matched.length ? 'Fits your interest in ' + matched.map(match => labels[match]).join(' and ') + '. ' : '') + note.tip;
    const link = document.createElement("a"); link.className="learn-more"; link.href=place.website; link.target="_blank"; link.rel="noopener noreferrer"; link.textContent="Check official visitor details →";
    const mapLink = document.createElement("a"); mapLink.className="learn-more recommendation-map-link"; mapLink.href="map.html?place=" + encodeURIComponent(place.name); mapLink.textContent="Find it on the map →";
    article.append(number,heading,location,reason,link,mapLink); list.append(article);
  });
  resultsPanel.hidden=false;
  resultsPanel.focus();
  resultsPanel.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start'});
});
document.getElementById("start-over").addEventListener("click", () => {
  resultsPanel.hidden=true;
  interestForm.querySelector('input[name="interest"]').focus();
  interestForm.scrollIntoView({block:"center"});
});
}
