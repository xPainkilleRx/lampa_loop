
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
    component: 'video_repeat',
    name: 'Повтор видео',
    icon: '',
    after: 'player'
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
