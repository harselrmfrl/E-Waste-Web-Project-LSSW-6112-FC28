/* ===== menu.js: highlights the section on screen. Load after app.js ===== */
(function () {
    var nav = document.querySelector("header nav");
    var links = nav.querySelectorAll("a");
    var pill = document.createElement("span");
    pill.className = "pill";
    pill.setAttribute("aria-hidden", "true");
    nav.appendChild(pill);

    function update() {
        var current = links[0];
        links.forEach(function (a) {
            var top = document.getElementById(a.dataset.v).getBoundingClientRect().top;
            if (top < window.innerHeight * 0.4) current = a;
        });
        // at the very bottom, pick the last section even if it is short
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = links[links.length - 1];

        links.forEach(function (a) {
            if (a === current) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
        });
        pill.style.width = current.offsetWidth + "px";
        pill.style.height = current.offsetHeight + "px";
        pill.style.transform = "translate(" + current.offsetLeft + "px," + current.offsetTop + "px)";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    if (document.fonts) document.fonts.ready.then(update);
    update();
})();
