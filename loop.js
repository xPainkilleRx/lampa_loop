(function () {
    'use strict';
    if (window.repeat_one_plugin) return;
    window.repeat_one_plugin = true;

    function note(t) { try { Lampa.Noty.show(t, 6000); } catch (e) {} }

    // сработает, даже если start() не дойдёт до выполнения
    setTimeout(function () { note('repeat: файл выполнен'); }, 4000);

    var last = null, ended = false;

    function on() {
        try { return Lampa.Storage.field('repeat_one') === true; } catch (e) { return false; }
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
                param: { name: 'repeat_one', type: 'trigger', default: false },
                field: { name: 'Повтор видео', description: 'Запускать текущее видео заново по окончании' }
            });
        } catch (e) { note('repeat: настройка не добавилась'); }

        try {
            var orig = Lampa.Player.play;
            Lampa.Player.play = function (data) {
                last = data;
                ended = false;
                return orig.apply(this, arguments);
            };
        } catch (e) { note('repeat: Player.play не обернулся'); }

        try {
            Lampa.Timeline.listener.follow('update', function (e) {
                var r = e && e.data && e.data.road;
                if (r && r.percent >= 98) ended = true;
            });
        } catch (e) { note('repeat: Timeline не подключился'); }

        try {
            Lampa.Player.listener.follow('destroy', function () {
                if (on() && ended && last) {
                    ended = false;
                    setTimeout(function () { Lampa.Player.play(last); }, 600);
                }
            });
        } catch (e) { note('repeat: Player.listener не подключился'); }

        note('repeat: загружен');
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
