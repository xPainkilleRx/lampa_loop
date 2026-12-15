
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

    function applyRepeat() {
        if (activeVideo) {
            activeVideo.loop = isEnabled();
        }
    }

    function init() {
        // Раздел настроек
        Lampa.SettingsApi.addComponent({
            component: PLUGIN_ID,
            name: 'Повтор видео',
            icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 7h11V4l4 4-4 4V9H7a3 3 0 0 0-3 3v1H2v-1a5 5 0 0 1 5-5zm10 10H6v3l-4-4 4-4v3h11a3 3 0 0 0 3-3v-1h2v1a5 5 0 0 1-5 5z"/></svg>'
        });

        // Переключатель
        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: SETTING_KEY,
                type: 'trigger',
                default: false
            },
            field: {
                name: 'Повторять активное видео',
                description: 'Автоматически начинать воспроизведение заново после окончания.'
            },
            onChange: function () {
                applyRepeat();
            }
        });

        // Запуск плеера
        Lampa.Player.listener.follow('start', function () {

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
