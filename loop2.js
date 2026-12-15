(function () {
    'use strict';
    if (window.repeat_one_plugin) return;
    window.repeat_one_plugin = true;

    var KEY = 'repeat_one';
    var lastToggle = 0;
    var state = false;

    try {
        var saved = Lampa.Storage.get(KEY, 'false');
        state = (saved === true || saved === 'true');
    } catch (e) {}

    function applyLoop() {
        var v = document.querySelector('video');
        if (v) v.loop = state;
    }

    function paint(btn) { btn.css('opacity', state ? '1' : '0.4'); }

    function addButton() {
        var panel = $('.player-panel');
        if (!panel.length || panel.find('.repeat-one-btn').length) return;

        var anchor = panel.find('.player-panel__next').first();
        if (!anchor.length) anchor = panel.find('.player-panel__playpause').first();
        if (!anchor.length) return;

        var btn = $('<div class="repeat-one-btn button selector">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">' +
            '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>' +
            '<text x="12" y="15" font-size="7" text-anchor="middle" fill="currentColor">1</text></svg></div>');
        paint(btn);

        btn.on('hover:enter click', function () {
            var now = Date.now();
            if (now - lastToggle < 400) return;
            lastToggle = now;
            state = !state;
            try { Lampa.Storage.set(KEY, state ? 'true' : 'false'); } catch (e) {}
            paint(btn);
            applyLoop();
        });

        anchor.after(btn);
    }

    function tick() {
        applyLoop();
        if ($('.player-panel').length) addButton();
    }

    function start() { setInterval(tick, 1000); }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
