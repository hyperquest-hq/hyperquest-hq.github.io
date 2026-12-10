/* hyperquest – outlines for the chamfered hyperedge boxes (.hbox)
   Draws each box border as an SVG polygon in exact pixels, so the stroke
   has the same width on straight and diagonal edges. Colours come from the
   CSS variables --bx-f (fill) and --bx-s (stroke) of each box. */
(function () {
    var NS = 'http://www.w3.org/2000/svg';
    var STROKE = 1.5;
    var TAN30 = Math.tan(Math.PI / 6);   // corners follow the 30° hexagon edge, as in the app

    // vertical size of the corner cut grows slightly with the box height (≈10px small, ≈21px large)
    function cutY(h) { return Math.min(22, 5 + 0.08 * h); }

    function draw(box) {
        var svg = box.querySelector(':scope > svg.hbox-frame');
        var w = box.offsetWidth, h = box.offsetHeight;
        if (!w || !h) return;
        var o = STROKE / 2;
        var cy = Math.min(cutY(h), h / 2 - o), cx = Math.min(cy / TAN30, w / 4);
        var pts = [
            [cx, o], [w - cx, o], [w - o, cy], [w - o, h - cy],
            [w - cx, h - o], [cx, h - o], [o, h - cy], [o, cy]
        ].map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.firstChild.setAttribute('points', pts);
    }

    function init() {
        var boxes = document.querySelectorAll('.hbox');
        if (!boxes.length) return;
        var ro = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
            entries.forEach(function (e) { draw(e.target); });
        }) : null;
        boxes.forEach(function (box) {
            var svg = document.createElementNS(NS, 'svg');
            svg.setAttribute('class', 'hbox-frame');
            svg.setAttribute('aria-hidden', 'true');
            var poly = document.createElementNS(NS, 'polygon');
            poly.setAttribute('stroke-width', STROKE);
            poly.setAttribute('stroke-linejoin', 'round');
            svg.appendChild(poly);
            box.insertBefore(svg, box.firstChild);
            box.classList.add('has-frame');
            draw(box);
            if (ro) ro.observe(box);
        });
        if (!ro) window.addEventListener('resize', function () { boxes.forEach(draw); });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
