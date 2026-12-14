/* ===== DATA: replace with the Waste Research & Database Division's records ===== */
var CATS = { Recyclable: { c: "#1e6fe0", t: "#fff", e: "♻️", d: "Clean plastic, paper, metal and glass" }, Organic: { c: "#1f8a43", t: "#fff", e: "🍎", d: "Food scraps and plant waste" }, General: { c: "#4b5568", t: "#fff", e: "🗑️", d: "Cannot be recycled or composted" }, "E-waste": { c: "#ff8a1f", t: "#101b3b", e: "🔋", d: "Batteries, gadgets and bulbs" } };
var ITEMS = [
    { name: "Plastic bottle", kw: ["pet", "water bottle", "drink bottle"], cat: "Recyclable", haz: false, how: "Empty the bottle, rinse it, remove the cap and flatten it before placing it in the recycling bin." },
    { name: "Paper", kw: ["newspaper", "notes", "printing paper", "a4"], cat: "Recyclable", haz: false, how: "Keep it dry and clean. Remove staples and plastic covers. Greasy or wet paper goes in general waste." },
    { name: "Cardboard", kw: ["box", "carton box"], cat: "Recyclable", haz: false, how: "Flatten the box and remove tape and plastic wrapping." },
    { name: "Aluminium can", kw: ["tin", "can", "drink can"], cat: "Recyclable", haz: false, how: "Empty and rinse the can. Crushing it saves space." },
    { name: "Glass bottle", kw: ["jar", "glass"], cat: "Recyclable", haz: false, how: "Empty and rinse it. Do not break it. Wrap broken glass in paper and place it in general waste." },
    { name: "Food packaging", kw: ["wrapper", "snack bag", "plastic bag", "takeaway container", "styrofoam"], cat: "General", haz: false, how: "Soiled or mixed-material packaging cannot be recycled. Tip out leftover food, then place it in general waste." },
    { name: "Food scraps", kw: ["leftover", "fruit peel", "vegetable", "rice", "coffee grounds"], cat: "Organic", haz: false, how: "Place food waste in the organic bin. Remove plastic, cutlery and packaging first." },
    { name: "Tissue", kw: ["napkin", "paper towel", "used tissue"], cat: "General", haz: false, how: "Used tissues cannot be recycled. Place them in general waste." },
    { name: "Battery", kw: ["batteries", "aa", "aaa", "button cell", "power bank"], cat: "E-waste", haz: true, how: "Do not put batteries in any normal bin. Tape the terminals and drop them at an e-waste point." },
    { name: "Mobile phone", kw: ["phone", "smartphone", "tablet"], cat: "E-waste", haz: true, how: "Back up and erase your data, then drop the device at an e-waste point. It contains a battery." },
    { name: "Charger and cables", kw: ["charger", "cable", "earphones", "wire", "usb"], cat: "E-waste", haz: false, how: "Place unwanted chargers and cables in the e-waste bin." },
    { name: "Light bulb", kw: ["lamp", "fluorescent", "tube light", "led"], cat: "E-waste", haz: true, how: "Fluorescent tubes contain mercury. Keep the item whole and take it to an e-waste point." },
    { name: "Ink cartridge", kw: ["toner", "printer cartridge", "ink"], cat: "E-waste", haz: true, how: "Do not throw it away with general waste. Drop it at an e-waste point." },
    { name: "Laptop", kw: ["computer", "keyboard", "mouse", "electronic waste", "e-waste"], cat: "E-waste", haz: true, how: "Erase your data and take the device to an e-waste point. Do not dismantle the battery." }
];
/* Sample locations. x,y place pins on the schematic map. lat,lng are placeholders. */
var LOCS = [
    { id: "lib", name: "Library entrance", note: "Beside the main doors, ground floor.", x: 150, y: 120, lat: 2.9283, lng: 101.6411, types: ["Recyclable", "General"] },
    { id: "caf", name: "Cafeteria", note: "Next to the tray return.", x: 300, y: 250, lat: 2.9272, lng: 101.6420, types: ["Organic", "Recyclable", "General"] },
    { id: "fci", name: "FCI building lobby", note: "Near the lifts. E-waste box on the left.", x: 450, y: 120, lat: 2.9279, lng: 101.6432, types: ["E-waste", "Recyclable", "General"] },
    { id: "adm", name: "Admin office counter", note: "Ask at the counter for the battery box.", x: 485, y: 300, lat: 2.9265, lng: 101.6436, types: ["E-waste", "General"] },
    { id: "hst", name: "Hostel block entrance", note: "By the mailboxes.", x: 105, y: 300, lat: 2.9262, lng: 101.6405, types: ["Recyclable", "Organic", "General"] }
];
var $ = function (i) { return document.getElementById(i); };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function norm(s) { return s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
function cv(k) { return "--c:" + CATS[k].c + ";--t:" + CATS[k].t; }

/* ===== VIEWS ===== */ 
// var VIEWS = ["home", "locator", "quiz", "about"]; -- Bug
// function route() {
//     var h = (location.hash || "#home").slice(1);
//     if (VIEWS.indexOf(h) < 0)
//         h = "home";
//     VIEWS.forEach(function (v) { $(v).classList.toggle("on", v === h); });
//     document.querySelectorAll("nav a").forEach(function (a) { if (a.dataset.v === h)
//         a.setAttribute("aria-current", "page");
//     else
//         a.removeAttribute("aria-current"); });
//     document.title = (h === "home" ? "" : h[0].toUpperCase() + h.slice(1) + " · ") + "MMU Cyberjaya Waste Guide";
//     window.scrollTo(0, 0);
// }
// window.addEventListener("hashchange", route);
/* ===== SEARCH ===== */

function startsWord(text, part) { return (" " + text).indexOf(" " + part) >= 0;}
function hasWord(text, word) { return new RegExp("\\b" + word + "(s|es)?\\b").test(text);}

function score(it, q) {
    var n = norm(it.name);
    if (n === q) return 100;
    var s = startsWord(n, q) || hasWord(q, n) ? 80 : 0;
    it.kw.forEach(function (k) {
        k = norm(k);
        if (k === q) s = Math.max(s, 90);
        else if (startsWord(k, q) || hasWord(q, k)) s = Math.max(s, 60);
    });
    if (!s) {
        q.split(" ").filter(function (x) { return x.length > 2; }).forEach(function (x) {
            x = x.replace(/s$/, ""); // so "bottles" finds "bottle"
            if (startsWord(n, x)) s = Math.max(s, 40);
            it.kw.forEach(function (k) { if (startsWord(norm(k), x)) s = Math.max(s, 30); });
        });
    }
    return s;
}

function runSearch(raw) {
    var q = norm(raw), out = $("results");
    if (!q) {
        out.innerHTML = "";
        return;
    }
    var hits = ITEMS.map(function (it) { return { it: it, s: score(it, q) }; }).filter(function (h) { return h.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 4);
    if (!hits.length) {
        out.innerHTML = '<div class="empty"><h2>No match for “' + esc(raw) + '”</h2><p>Try a simpler word, such as “bottle” or “battery”, or check the spelling. If it is still missing, ask the Waste Research team to add it.</p></div>';
        return;
    }
    out.innerHTML = '<div class="res">' + hits.map(function (h) {
        var i = h.it, c = CATS[i.cat];
        return '<article class="card" style="' + cv(i.cat) + '"><div class="top"><span>' + c.e + '</span>' + i.cat + '</div><div class="body"><h2>' + esc(i.name) + '</h2>' + (i.haz ? '<span class="badge haz">⚠ Hazardous</span>' : '<span class="badge safe">Not hazardous</span>') + '<p>' + esc(i.how) + '</p><button class="btn alt" data-find="' + i.cat + '">Find a ' + i.cat + ' bin</button></div></article>';
    }).join("") + '</div>';
}
$("sform").addEventListener("submit", function (e) { e.preventDefault(); runSearch($("q").value); });
$("results").addEventListener("click", function (e) { var b = e.target.closest("[data-find]"); if (b) {
    setFilter(b.dataset.find);
    location.hash = "locator";
} });
/* ===== LOCATOR ===== */
var filter = "All", sel = null, NS = "http://www.w3.org/2000/svg";
function setFilter(f) { filter = f; renderLoc(); }
function match(l) { return filter === "All" || l.types.indexOf(filter) >= 0; }
function renderLoc() {
    $("filters").innerHTML = ["All"].concat(Object.keys(CATS)).map(function (k) { return '<button class="chip" aria-pressed="' + (k === filter) + '" data-f="' + k + '"' + (CATS[k] ? ' style="' + cv(k) + '"' : '') + '>' + k + '</button>'; }).join("");
    var m = $("map");
    m.innerHTML = '<rect width="600" height="380" fill="var(--land)"/><ellipse cx="300" cy="62" rx="70" ry="26" fill="var(--lake)"/><path d="M0 190H600M300 80V380M150 190V380M450 190V380" stroke="var(--road)" stroke-width="20" fill="none"/>' +
        [[40, 30, 90, 60], [460, 40, 90, 50], [200, 215, 60, 40], [340, 215, 60, 40], [40, 220, 60, 50], [510, 215, 60, 50]].map(function (b) { return '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>'; }).join("") +
        '<text x="12" y="368" font-size="12" fill="var(--ink)" opacity=".7">Schematic only, not to scale</text>';
    LOCS.forEach(function (l, n) {
        var g = document.createElementNS(NS, "g");
        g.setAttribute("class", "pin" + (match(l) ? "" : " dim"));
        g.setAttribute("tabindex", "0");
        g.setAttribute("role", "button");
        g.setAttribute("aria-label", l.name);
        var s = sel === l.id ? 1.3 : 1;
        g.innerHTML = '<g transform="translate(' + l.x + ' ' + l.y + ') scale(' + s + ')"><path d="M0 0C-14-14-20-24-20-32A20 20 0 0 1 20-32C20-24 14-14 0 0Z" fill="#101b3b" stroke="#c6f432" stroke-width="3"/><text y="-27" text-anchor="middle" font-size="16" font-weight="800" fill="#c6f432">' + (n + 1) + '</text></g><text x="' + l.x + '" y="' + (l.y + 18) + '" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)" stroke="var(--land)" stroke-width="4" paint-order="stroke">' + esc(l.name) + '</text>';
        g.addEventListener("click", function () { pick(l.id); });
        g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick(l.id);
        } });
        m.appendChild(g);
    });
    var ls = LOCS.filter(match);
    $("list").innerHTML = ls.length ? ls.map(function (l) { return '<button class="loc" data-id="' + l.id + '" aria-pressed="' + (sel === l.id) + '"><b>' + (LOCS.indexOf(l) + 1) + '. ' + esc(l.name) + '</b><small>' + l.types.join(", ") + '</small></button>'; }).join("") : '<div class="empty">No bins listed for this waste type yet.</div>';
    var L = LOCS.filter(function (l) { return l.id === sel; })[0];
    if (L)
        $("detail").innerHTML = '<div class="top">' + esc(L.name) + '</div><div class="body"><p>' + esc(L.note) + '</p><p><b>Accepts:</b> ' + L.types.join(", ") + '</p></div>';
}
function pick(id) { sel = id; renderLoc(); }
$("filters").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (b)
    setFilter(b.dataset.f); });
$("list").addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (b)
    pick(b.dataset.id); });
function km(a, b, c, d) { var r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r; return 6371 * Math.sqrt(x * x + Math.pow(Math.cos(a * r) * y, 2)); }
$("gps").addEventListener("click", function () {
    var t = $("toast");
    if (!navigator.geolocation) {
        t.textContent = "Location is not available on this device. Use the filters and list instead.";
        return;
    }
    t.textContent = "Finding your location…";
    navigator.geolocation.getCurrentPosition(function (p) {
        var best = null, bd = 1e9;
        LOCS.filter(match).forEach(function (l) { var d = km(p.coords.latitude, p.coords.longitude, l.lat, l.lng); if (d < bd) {
            bd = d;
            best = l;
        } });
        if (best) {
            pick(best.id);
            t.textContent = "Nearest match: " + best.name + " (about " + Math.round(bd * 1000) + " m, using sample coordinates).";
        }
        else
            t.textContent = "No matching bin found.";
    }, function () { t.textContent = "We could not get your location. Use the filters and list to browse instead."; }, { timeout: 8000 });
});
/* Quiz */
var current, right = 0, total = 0, answered = false;

function newQuestion() {
    var next;
    do{
        next = ITEMS[Math.floor(Math.random()* ITEMS.length)];
    } while (next === current); //Different Item twice in a row - Alvin
    current = next
    answered = false
    $("qitem").textContent = current.name;
    $("qmsg").textContent = "";
    $("qopts").innerHTML = Object.keys(CATS).map(function (k){
        return '<button class="chip" type="button" data-a="' + k + '">' + CATS[k].e + '' + k + '</button>';    
    }).join("");
}

$("qopts").addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]");
    if (!b || answered) return; // only one answer per item
    answered = true;
    total++;
    if (b.dataset.a === current.cat) {
        right++;
        $("qmsg").textContent = "Correct!" + current.how;
    } else {
        $("qmsg").textContent = "It goes in" + current.cat + ". " + current.how;
    }
    $("qscore").textContent = "Score:" + right+ "/" + total;
});

// $("qnext").addEventListener("Click", newQuestion); -- Bug
$("qnext").addEventListener("click", newQuestion);
newQuestion();

/* ===== INIT ===== */
$("bins").innerHTML = Object.keys(CATS).map(function (k) { return '<button class="bin" style="' + cv(k) + '" data-bin="' + k + '"><span class="e">' + CATS[k].e + '</span><b>' + k + '</b>' + CATS[k].d + '</button>'; }).join("");
$("bins").addEventListener("click", function (e) { var b = e.target.closest("[data-bin]"); if (b) {
    setFilter(b.dataset.bin);
    location.hash = "locator";
} });
$("sug").innerHTML = ITEMS.map(function (i) { return '<option value="' + esc(i.name) + '">'; }).join("");
$("chips").innerHTML = ["Plastic bottle", "Paper", "Food packaging", "Battery", "Laptop"].map(function (n) { return '<button class="chip" type="button" data-q="' + n + '">' + n + '</button>'; }).join("");
$("chips").addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (b) {
    $("q").value = b.dataset.q;
    runSearch(b.dataset.q);
} });
renderLoc();
// route();
