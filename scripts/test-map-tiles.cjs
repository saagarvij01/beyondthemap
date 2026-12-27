// Exercise tile lifecycle without a browser or network requests.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const code = fs.readFileSync(path.join(__dirname, "../map-tiles.js"), "utf8");

function setup(deferred) {
    const events = new Map(), layers = [], removed = [];
    const navigator = {onLine:true};
    const container = {
        getAttribute:() => "0", setAttribute:() => {}, removeAttribute:() => {},
        classList:{add:() => {}, remove:() => {}}, append:() => {}, querySelector:() => null
    };
    let observer, unload, timer;
    const window = {
        addEventListener:(name, fn) => events.set(name, fn),
        removeEventListener:(name, fn) => { if (events.get(name) === fn) events.delete(name); }
    };
    class Observer {
        constructor(fn) { this.fn = fn; observer = this; }
        observe() {}
        disconnect() { this.disconnected = true; }
    }
    if (deferred) window.IntersectionObserver = Observer;
    const L = {tileLayer:() => {
        const layer = {on:() => {}, addTo:() => {}, redraw:() => { throw Error("Unexpected tile redraw"); }};
        layers.push(layer);
        return layer;
    }};
    const map = {getContainer:() => container, removeLayer:layer => removed.push(layer),
        once:(_, fn) => { unload = fn; }};
    vm.runInNewContext(code, {window, navigator, L, IntersectionObserver:Observer,
        document:{createElement:() => ({setAttribute:() => {}})},
        setTimeout:fn => { timer = fn; return 1; }, clearTimeout:() => {}});
    window.attachNYCMapTiles(map);
    return {events, layers, removed, navigator, get observer() { return observer; },
        unload:() => unload(), timeout:() => timer?.()};
}
const immediate = setup(false);
assert.equal(immediate.layers.length, 1);
immediate.events.get("online")();
assert.equal(immediate.layers.length, 1);
immediate.navigator.onLine = false;
immediate.events.get("offline")();
assert.equal(immediate.removed.length, 1);
immediate.navigator.onLine = true;
immediate.events.get("online")();
assert.equal(immediate.layers.length, 2);
immediate.unload();
assert.equal(immediate.events.size, 0);
const deferred = setup(true);
assert.equal(deferred.layers.length, 0);
deferred.observer.fn([{isIntersecting:true}]);
assert.equal(deferred.layers.length, 1);
assert.equal(deferred.observer.disconnected, true);
deferred.unload();
console.log("Map tile lifecycle checks passed.");
