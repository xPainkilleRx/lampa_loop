(function () {
    'use strict';

    if (window.loop_test_loaded) return;
    window.loop_test_loaded = true;

    function init() {
        if (window.loop_test_notified) return;
        window.loop_test_notified = true;

        Lampa.Noty.show('VIDEO REPEAT: SCRIPT LOADED', {
            time: 7000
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
