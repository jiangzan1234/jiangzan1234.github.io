(function () {
    'use strict';

    var STORAGE_KEY = 'home-wallpaper';
    var RANDOM_API = 'https://www.dmoe.cc/random.php';

    var WALLPAPERS = {
        '1': './img/bg-default.jpg',
        '2': './img/bg-autumn.jpg'
    };

    var radios = Array.prototype.slice.call(document.querySelectorAll('.set-wallpaper'));

    function readSaved() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            return null;
        }
    }

    function save(type) {
        try {
            localStorage.setItem(STORAGE_KEY, type);
        } catch (e) {
            return;
        }
    }

    function markRadio(type) {
        radios.forEach(function (radio) {
            radio.checked = radio.value === type;
        });
    }

    function paint(url) {
        document.body.style.backgroundImage = 'url("' + url + '")';
    }

    function fallback() {
        markRadio('1');
        save('1');
        paint(WALLPAPERS['1']);
        if (window.iziToast) {
            iziToast.show({
                timeout: 3000,
                icon: 'fa-solid fa-triangle-exclamation',
                message: '随机壁纸加载失败，已切回默认壁纸'
            });
        }
    }

    function apply(type) {
        markRadio(type);
        if (type !== '3') {
            paint(WALLPAPERS[type] || WALLPAPERS['1']);
            return;
        }
        var url = RANDOM_API + '?r=' + Date.now();
        var probe = new Image();
        probe.onload = function () {
            paint(url);
        };
        probe.onerror = fallback;
        probe.src = url;
    }

    var saved = readSaved();
    apply(saved === '2' || saved === '3' ? saved : '1');

    radios.forEach(function (radio) {
        radio.addEventListener('change', function () {
            if (!radio.checked) {
                return;
            }
            save(radio.value);
            apply(radio.value);
            if (window.iziToast && radio.value !== '3') {
                iziToast.show({
                    timeout: 2000,
                    icon: 'fa-solid fa-image',
                    message: '壁纸已切换'
                });
            }
        });
    });
})();
