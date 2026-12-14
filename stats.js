/* ===== stats.js: counts up once when the cards come into view ===== */
(function () {
    var box = document.querySelector(".stats");
    if (!box || !window.IntersectionObserver) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var watcher = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        watcher.disconnect();
        box.querySelectorAll("[data-count]").forEach(function (el) {
            var end = +el.dataset.count, dp = +el.dataset.dp, start = null;
            function step(time) {
                if (start === null) start = time;
                var t = Math.min((time - start) / 1200, 1);
                el.textContent = (end * (1 - Math.pow(1 - t, 3))).toFixed(dp);
                if (t < 1) requestAnimationFrame(step); // the last frame is the exact figure
            }
            requestAnimationFrame(step);
        });
    }, { threshold: 0.3 });
    watcher.observe(box);
})();
