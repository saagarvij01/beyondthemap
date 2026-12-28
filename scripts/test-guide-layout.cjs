// Exercise guide rendering and filters without a browser or network.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const data = vm.createContext({window: {}});
for (const file of ["place-images.js", "photo-credits.js", "places.js"]) {
    vm.runInContext(read(file), data, {filename: file});
}

class Element {
    constructor(tag) {
        this.tag = tag;
        this.children = [];
        this.listeners = {};
        this.value = "";
    }
    append(...nodes) { this.children.push(...nodes); }
    setAttribute(name, value) { this[name] = value; }
    replaceChildren(...nodes) {
        this.children = nodes;
        if (this.tag === "select") this.value = nodes[0]?.value || "";
    }
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
    change(value) {
        this.value = value;
        for (const fn of this.listeners.change || []) fn();
    }
}
class Option extends Element {
    constructor(label, value) { super("option"); this.textContent = label; this.value = value; }
}
function assert(condition, message) {
    if (!condition) throw new Error(message);
}
for (const type of ["eat", "stay"]) {
    const containerId = type === "eat" ? "food-places" : "stay-places";
    const ids = ["guide-borough", "guide-area", "guide-price", "guide-count", "guide-empty", containerId];
    if (type === "eat") ids.push("guide-cuisine", "guide-menu");
    const elements = Object.fromEntries(ids.map(id => [id, new Element(id.startsWith("guide-") ? "select" : "div")]));
    const controls = ids.filter(id => ["guide-area", "guide-price", "guide-cuisine", "guide-menu"].includes(id)).map(id => elements[id]);
    const document = {
        getElementById: id => elements[id] || null,
        createElement: tag => new Element(tag),
        querySelectorAll: () => controls
    };
    const window = {...data.window, loadNYCPlaceImage() {}, BTMSaved: {button: () => new Element("button")}};
    const ctx = vm.createContext({window, document, Option});
    vm.runInContext(read("guide.js"), ctx, {filename: "guide.js"});
    assert(elements["guide-borough"].listeners.change.length === 1, type + " registered duplicate handlers");
    assert(elements[containerId].children.length > 0, type + " has no results");
    elements["guide-borough"].change("Queens");
    assert(elements[containerId].children.length > 0, type + " lost Queens results");
    if (type === "stay") {
        assert(elements[containerId].children.length === 1 &&
            elements[containerId].children[0].children[0].textContent === "Queens", "Hotel borough grouping failed");
    } else {
        elements["guide-cuisine"].change("Chinese");
        assert(elements[containerId].children.length > 0, "Cuisine filter lost Queens results");
    }
    elements["guide-area"].change("No such neighborhood");
    assert(elements["guide-empty"].hidden === false, type + " empty state failed");
}
console.log("Guide rendering, borough filters and empty states passed.");
