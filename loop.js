
(function () {
    'use strict';

    if (window.video_repeat_test_loaded) return;
    window.video_repeat_test_loaded = true;

    function init() {
        try {
            Lampa.SettingsApi.addComponent({
                component: 'video_repeat_test',
                name: 'ПОВТОР ВИДЕО — ТЕСТ',
                icon: ''
            });

            Lampa.SettingsApi.addParam({
                component: 'video_repeat_test',
                param: {
                    name: 'video_repeat_test_enabled',
                    type: 'trigger',
                    default: false
                },
                field: {
                    name: 'Тестовый переключатель',
                    description: 'Проверка регистрации настроек'
                }
            });

            console.log('VIDEO REPEAT TEST: OK');
        }
        catch (e) {
            console.error('VIDEO REPEAT TEST ERROR:', e);
        }
    }

    if (window.appready) init();
    else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') init();
    });
})();
