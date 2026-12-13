/* ===== menu.js: slides the pill under the current page. Load after app.js ===== */
(function () {
    var nav = document.querySelector("header nav");
    var pill = document.createElement("span");
    pill.className = "pill";
    pill.setAttribute("aria-hidden", "true");
    nav.appendChild(pill);

    function move() {
        var a = nav.querySelector('a[aria-current="page"]');
        pill.style.width = a ? a.offsetWidth + "px" : "0";
        if (a) {
            pill.style.height = a.offsetHeight + "px";
            pill.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
        }
    }
    window.addEventListener("hashchange", move);
    window.addEventListener("resize", move);
    if (document.fonts) document.fonts.ready.then(move);
    move();
})();