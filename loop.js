
(function () {
    'use strict';

    var PLUGIN_ID = 'video_repeat';
    var SETTING_KEY = 'video_repeat_enabled';

    if (window.video_repeat_plugin) return;
    window.video_repeat_plugin = true;

    var activeVideo = null;

    function isEnabled() {
        return !!Lampa.Storage.field(SETTING_KEY);
    }

    function isMovieOrSeries(data) {
        var movie = data && data.movie;

        if (!movie) return false;

        var type = String(movie.type || movie.media_type || '').toLowerCase();

        return type === 'movie' ||
               type === 'tv' ||
               type === 'series';
    }

    function applyRepeat() {
        if (activeVideo) {
            activeVideo.loop = isEnabled();
        }
    }

    function init() {
        Lampa.SettingsApi.addComponent({
            component: PLUGIN_ID,
            name: 'Повтор видео',
            icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 7h11V4l4 4-4 4V9H7a3 3 0 0 0-3 3v1H2v-1a5 5 0 0 1 5-5zm10 10H6v3l-4-4 4-4v3h11a5 5 0 0 0 5-5v-1h-2v1a3 3 0 0 1-3 3z"/></svg>'
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: SETTING_KEY,
                type: 'trigger',
                default: false
            },
            field: {
                name: 'Повторять активное видео',
                description: 'Повторять фильмы и серии после завершения.'
            },
            onChange: applyRepeat
        });

        Lampa.Player.listener.follow('start', function (data) {
            if (!isMovieOrSeries(data)) return;

            function onReady() {
                activeVideo = Lampa.PlayerVideo.video;
                applyRepeat();
            }

            function onDestroy() {
                if (activeVideo) {
                    activeVideo.loop = false;
                    activeVideo = null;
                }

                Lampa.Player.listener.remove('ready', onReady);
                Lampa.Player.listener.remove('destroy', onDestroy);
            }

            Lampa.Player.listener.follow('ready', onReady);
            Lampa.Player.listener.follow('destroy', onDestroy);
        });
    }

    if (window.appready) {
        init();
    } else {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }

})();
