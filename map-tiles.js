// Map tiles are live. Keep stop lists usable when the tile server is unavailable.
window.attachNYCMapTiles = function (map) {
    const container = map.getContainer();
    const originalTabIndex = container.getAttribute("tabindex");
    const notice = document.createElement("div");
    notice.className = "map-tile-notice";
    notice.setAttribute("role", "status");
    notice.textContent = "Live map background unavailable. Use the place or stop list for locations; check directions when connected.";
    notice.hidden = true;
    container.append(notice);
    let tiles = null;
    let timeout;
    let nearViewport = !("IntersectionObserver" in window);
    let observer = null;

    function unavailable() {
        notice.hidden = false;
        container.classList.add("map-tiles-unavailable");
        container.tabIndex = -1;
    }
    function available() {
        if (!navigator.onLine) return;
        clearTimeout(timeout);
        notice.hidden = true;
        container.classList.remove("map-tiles-unavailable");
        if (originalTabIndex === null) container.removeAttribute("tabindex");
        else container.setAttribute("tabindex", originalTabIndex);
    }
    function start() {
        if (!navigator.onLine) { unavailable(); return; }
        if (!nearViewport) return;
        // Repeated start events should not refetch tiles already on the map.
        if (tiles) return;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            if (!container.querySelector(".leaflet-tile-loaded")) unavailable();
        }, 8000);
        // OSMF specifies the single HTTPS host; it also permits HTTP/2 multiplexing.
        tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        });
        tiles.on("tileload", available);
        tiles.on("load", () => {
            if (!container.querySelector(".leaflet-tile-loaded")) unavailable();
        });
        tiles.addTo(map);
    }
    function stop() {
        clearTimeout(timeout);
        if (tiles) { map.removeLayer(tiles); tiles = null; }
        unavailable();
    }
    window.addEventListener("online", start);
    window.addEventListener("offline", stop);
    map.once("unload", () => {
        clearTimeout(timeout);
        observer?.disconnect();
        window.removeEventListener("online", start);
        window.removeEventListener("offline", stop);
    });
    if (!nearViewport) {
        observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            nearViewport = true;
            observer.disconnect();
            start();
        }, {rootMargin: "200px"});
        observer.observe(container);
    }
    start();
};
