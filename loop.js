
(function () {
    'use strict';

    var PLUGIN = 'video_repeat';
    var KEY = 'video_repeat_enabled';

    if (window.plugin_video_repeat_ready) return;
    window.plugin_video_repeat_ready = true;

    var currentVideo = null;
    var originalLoop = false;
    var isTarget = false;

    function enabled() {
        return Lampa.Storage.field(KEY) === true;
    }

    // Определяем фильмы и сериалы
    function isMovie(data) {
        if (!data || !data.movie) return false;

        var movie = data.movie;
        var type = String(movie.type || movie.media_type || '').toLowerCase();

        if (!type) return true;

        return ['movie', 'tv', 'series'].indexOf(type) !== -1;
    }

    // Применяем настройку
    function apply() {
        if (currentVideo) {
            currentVideo.loop = enabled() ? true : originalLoop;
        }
    }

    // Регистрация настроек
    function initSettings() {
        Lampa.SettingsApi.addComponent({
            component: PLUGIN,
            name: 'Повтор видео',
            icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 7h11V4l4 4-4 4V9H7a3 3 0 0 0-3 3v1H2v-1a5 5 0 0 1 5-5zm10 10H6v3l-4-4 4-4v3h11a5 5 0 0 0 5-5v-1h2v1a5 5 0 0 1-5 5z"/></svg>',
            after: 'player'
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN,
            param: {
                name: KEY,
                type: 'trigger',
                default: false
            },
            field: {
                name: 'Повторять активное видео',
                description: 'Повторять фильм или серию после завершения.'
            },
            onChange: function () {
                apply();
            }
        });
    }

    // Событие запуска плеера
    function onStart(data) {
        if (!isMovie(data)) {
            isTarget = false;
            return;
        }

        isTarget = true;
    }

    // Видео готово
    function onReady() {
        if (!isTarget) return;

        var video = Lampa.PlayerVideo.video;

        if (!video) return;

        currentVideo = video;
        originalLoop = video.loop;

        apply();
    }

    // Закрытие плеера
    function onDestroy() {
        if (currentVideo) {
            currentVideo.loop = originalLoop;
        }

        currentVideo = null;
        originalLoop = false;
        isTarget = false;
    }

    function init() {
        if (!Lampa.SettingsApi ||
            !Lampa.Player ||
            !Lampa.PlayerVideo) return;

        initSettings();

        Lampa.Player.listener.follow('start', onStart);
        Lampa.Player.listener.follow('ready', onReady);
        Lampa.Player.listener.follow('destroy', onDestroy);
    }

    if (window.appready) {
        init();
    } else {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }

})();
