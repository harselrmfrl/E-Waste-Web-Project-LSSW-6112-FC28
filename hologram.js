/* ===== hologram.js: particle shapes that spin and change ===== */
(function () {
    var wrap = document.querySelector(".hero .wrap");
    if (!wrap) return;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W = 290, H = 320, COUNT = 2600;

    /* Each shape is drawn flat, then turned into 3D dots */
    var SHAPES = [
        { name: "Plastic bottle", bin: "Recyclable", draw: function (c) {
            c.fillRect(84, 20, 32, 20);
            c.beginPath();
            c.moveTo(86, 44); c.lineTo(114, 44); c.lineTo(145, 90);
            c.lineTo(145, 205); c.lineTo(55, 205); c.lineTo(55, 90);
            c.fill();
        } },
        { name: "Battery", bin: "E-waste", draw: function (c) {
            c.fillRect(82, 25, 36, 18);
            c.fillRect(58, 46, 84, 160);
        } },
        { name: "Apple core", bin: "Organic", draw: function (c) {
            c.fillRect(96, 22, 8, 36);
            c.beginPath(); c.ellipse(100, 70, 58, 28, 0, 0, 7); c.fill();
            c.fillRect(82, 75, 36, 85);
            c.beginPath(); c.ellipse(100, 175, 52, 30, 0, 0, 7); c.fill();
        } },
        { name: "Light bulb", bin: "E-waste", draw: function (c) {
            c.beginPath(); c.arc(100, 90, 65, 0, 7); c.fill();
            c.fillRect(73, 140, 54, 60);
        } }
    ];

    /* Read the drawing row by row and give each row round depth */
    function makeDots(shape) {
        var off = document.createElement("canvas");
        off.width = off.height = 220;
        var c = off.getContext("2d");
        shape.draw(c);
        var data = c.getImageData(0, 0, 220, 220).data, pixels = [];
        for (var y = 0; y < 220; y++) {
            var half = 0, row = [];
            for (var x = 0; x < 220; x++) {
                if (data[(y * 220 + x) * 4 + 3] > 128) {
                    row.push(x - 100);
                    half = Math.max(half, Math.abs(x - 100));
                }
            }
            row.forEach(function (px) { pixels.push([px, y - 115, half]); });
        }
        var dots = [];
        for (var i = 0; i < COUNT; i++) {
            var p = pixels[Math.floor(Math.random() * pixels.length)];
            var depth = Math.sqrt(Math.max(0, p[2] * p[2] - p[0] * p[0]));
            dots.push({ x: p[0], y: p[1], z: (Math.random() < 0.5 ? -1 : 1) * depth });
        }
        return dots;
    }
    var targets = SHAPES.map(makeDots);

    var box = document.createElement("div");
    box.className = "holo";
    box.innerHTML = '<canvas aria-hidden="true"></canvas><span></span>' +
        '<nav aria-label="Hologram shapes"><button type="button" data-go="-1" aria-label="Previous">‹</button>' +
        SHAPES.map(function (s, i) { return '<button type="button" class="dot" data-n="' + i + '" aria-label="' + s.name + '"></button>'; }).join("") +
        '<button type="button" data-go="1" aria-label="Next">›</button></nav>';
    wrap.appendChild(box);
    var canvas = box.querySelector("canvas"), label = box.querySelector("span");
    var ctx = canvas.getContext("2d");
    canvas.width = W * 2;
    canvas.height = H * 2;
    ctx.scale(2, 2);

    var now = 0, flash = 0, angle = 0, timer;
    var dots = targets[0].map(function (d) { return { x: d.x, y: d.y, z: d.z }; });

    function show(n) {
        now = n % SHAPES.length;
        var s = SHAPES[now];
        box.querySelectorAll(".dot").forEach(function (d, i) { d.setAttribute("aria-pressed", i === now); });
        label.innerHTML = s.name + "<small>Goes in: " + s.bin + ". Drag to spin.</small>";
    }
    function next(n) {
        show(typeof n === "number" ? n : now + 1);
        if (still) { dots = targets[now]; render(); return; }
        flash = 1; // scatter the dots, then let them regroup
        dots.forEach(function (d) {
            d.x += (Math.random() - 0.5) * 90;
            d.y += (Math.random() - 0.5) * 90;
            d.z += (Math.random() - 0.5) * 90;
        });
        clearInterval(timer);
        timer = setInterval(next, 4500);
    }

    function ring(y, rx) {
        ctx.save();
        ctx.shadowColor = "#d5f55c";
        ctx.shadowBlur = 24;
        ctx.strokeStyle = "#fbffe8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(W / 2, y, rx, rx / 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function render() {
        ctx.clearRect(0, 0, W, H);
        var beam = ctx.createLinearGradient(50, 0, W - 50, 0);
        beam.addColorStop(0, "rgba(255,255,255,0)");
        beam.addColorStop(0.5, "rgba(210,240,255,.14)");
        beam.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = beam;
        ctx.fillRect(50, 14, W - 100, H - 45);
        ring(14, 60);
        ring(H - 32, 105);

        ctx.strokeStyle = "rgba(160,220,255,.16)";
        ctx.lineWidth = 1;
        for (var g = -6; g <= 6; g++) {
            ctx.beginPath();
            ctx.moveTo(W / 2 + g * 12, H - 75);
            ctx.lineTo(W / 2 + g * 48, H);
            ctx.stroke();
        }
        var scan = (Date.now() / 12) % (H - 70) + 20; // moving scan line
        ctx.globalCompositeOperation = "lighter";      // overlapping dots glow

        var cos = Math.cos(angle), sin = Math.sin(angle);
                dots.forEach(function (d, i) {
            var t = targets[now][i];
            d.x += (t.x - d.x) * 0.06;
            d.y += (t.y - d.y) * 0.06;
            d.z += (t.z - d.z) * 0.06;
            var x = d.x * cos - d.z * sin;
            var z = d.x * sin + d.z * cos;
            ctx.globalAlpha = Math.max(0.2, Math.min(1, 0.6 + z / 130));
            var sy = H / 2 - 5 + d.y;
            ctx.fillStyle = flash > 0.2 || Math.abs(sy - scan) < 7 ? "#d5f55c" : "#8fd3ee";
            ctx.fillRect(W / 2 + x, sy, 1.6, 1.6);
        });
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
    }

    function loop() {
        requestAnimationFrame(loop);
        if (!canvas.clientWidth) return; // hidden on other pages
        if (dragX === null) angle += 0.012;
        flash *= 0.96;
        render();
    }

    var dragX = null;
    canvas.addEventListener("pointerdown", function (e) { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", function (e) {
        if (dragX === null) return;
        angle += (e.clientX - dragX) * 0.02;
        dragX = e.clientX;
        if (still) render();
    });
    canvas.addEventListener("pointerup", function () { dragX = null; });
    canvas.addEventListener("pointercancel", function () { dragX = null; });
    box.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        next(b.dataset.n ? +b.dataset.n : (now + +b.dataset.go + SHAPES.length) % SHAPES.length);
    });
    show(0);
    if (still) render();
    else {
        timer = setInterval(next, 4500);
        loop();
    }
})();