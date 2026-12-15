(function () {
    'use strict';
    if (window.repeat_one_plugin) return;
    window.repeat_one_plugin = true;

    var KEY = 'repeat_one';
    var watch = 0, lastToggle = 0;

    function note(t) { try { Lampa.Noty.show(t, 6000); } catch (e) {} }
    function on() { try { return Lampa.Storage.field(KEY) === true; } catch (e) { return false; } }

    function applyLoop() {
        var v = document.querySelector('video');
        if (v) v.loop = on();
    }

    function paint(btn) { btn.css('opacity', on() ? '1' : '0.4'); }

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
            if (now - lastToggle < 400) return; // защита от двойного срабатывания
            lastToggle = now;
            Lampa.Storage.set(KEY, on() ? 'false' : 'true');
            paint(btn);
            applyLoop();
            note(on() ? 'Повтор видео: вкл' : 'Повтор видео: выкл');
        });

        anchor.after(btn);
    }

    function tick() {
        applyLoop();
        var hasPanel = $('.player-panel').length > 0;
        if (hasPanel) addButton();

        if (watch > 0) {
            if (hasPanel || document.querySelector('video')) watch = 0;
            else if (--watch === 0) note('repeat: после запуска нет ни панели, ни video: похоже, плеер внешний');
        }
    }

    function start() {
        try {
            Lampa.SettingsApi.addComponent({
                component: 'repeat_one_cmp',
                name: 'Повтор видео',
                icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>'
            });
            Lampa.SettingsApi.addParam({
                component: 'repeat_one_cmp',
                param: { name: KEY, type: 'trigger', default: false },
                field: { name: 'Повтор видео', description: 'Зацикливать текущее видео' }
            });
        } catch (e) {}

        try {
            var orig = Lampa.Player.play;
            Lampa.Player.play = function () { watch = 10; return orig.apply(this, arguments); };
        } catch (e) {}

        setInterval(tick, 1000);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
