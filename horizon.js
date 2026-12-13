/* ===== horizon.js: moving effects. Load AFTER app.js ===== */
(function () {
    // Skip all motion if the user asked their device to reduce it
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* 1. Spotlight and tilt, following the mouse */
    document.addEventListener("pointermove", function (e) {
        var el = e.target.closest(".hero, .bin, .res .card");
        if (!el) return;
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--mx", x + "px");
        el.style.setProperty("--my", y + "px");
        if (el.classList.contains("bin")) {
            el.style.setProperty("--rx", (0.5 - y / r.height) * 12 + "deg");
            el.style.setProperty("--ry", (x / r.width - 0.5) * 12 + "deg");
        }
    });

    // Put a bin flat again when the mouse leaves it
    document.addEventListener("pointerout", function (e) {
        var b = e.target.closest(".bin");
        if (b && !b.contains(e.relatedTarget)) {
            b.style.removeProperty("--rx");
            b.style.removeProperty("--ry");
        }
    });

    /* 2. Floating, connected dots in the hero */
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var canvas = document.createElement("canvas");
    canvas.id = "sky";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);
    var ctx = canvas.getContext("2d");

    var dots = [];
    for (var i = 0; i < 45; i++) {
        dots.push({
            x: Math.random(), y: Math.random(),          // position, 0 to 1
            vx: (Math.random() - 0.5) * 0.0008,          // speed
            vy: (Math.random() - 0.5) * 0.0008
        });
    }

    function draw() {
        requestAnimationFrame(draw);
        var w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w) return; // hero is hidden on other pages
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(213,245,92,.7)";

        dots.forEach(function (d, i) {
            d.x = (d.x + d.vx + 1) % 1;
            d.y = (d.y + d.vy + 1) % 1;
            ctx.beginPath();
            ctx.arc(d.x * w, d.y * h, 2, 0, Math.PI * 2);
            ctx.fill();

            // line to any dot that is close
            for (var j = i + 1; j < dots.length; j++) {
                var o = dots[j];
                var dist = Math.hypot((d.x - o.x) * w, (d.y - o.y) * h);
                if (dist < 110) {
                    ctx.strokeStyle = "rgba(213,245,92," + (1 - dist / 110) * 0.3 + ")";
                    ctx.beginPath();
                    ctx.moveTo(d.x * w, d.y * h);
                    ctx.lineTo(o.x * w, o.y * h);
                    ctx.stroke();
                }
            }
        });
    }
    draw();
})();