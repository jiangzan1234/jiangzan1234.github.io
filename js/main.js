(function () {
    'use strict';

    function $(id) {
        return document.getElementById(id);
    }

    var body = document.body;
    var container = $('container');
    var row = $('row');
    var box = $('box');
    var social = $('social');
    var linkText = $('link-text');
    var changeTitle = $('change');
    var changeSub = $('change1');
    var cursor = $('g-pointer-2');
    var menuBtn = $('menu');

    var DEFAULT_TIP = '通过这里联系我';

    if (window.iziToast) {
        iziToast.settings({
            timeout: 2500,
            progressBar: false,
            close: false,
            closeOnEscape: true,
            position: 'topCenter',
            transitionIn: 'bounceInDown',
            transitionOut: 'fadeOutUp',
            displayMode: 'replace',
            backgroundColor: 'rgb(0 0 0 / 55%)',
            titleColor: '#efefef',
            messageColor: '#efefef',
            iconColor: '#efefef'
        });
    }

    function toast(message, icon) {
        if (!window.iziToast) {
            return;
        }
        iziToast.show({
            icon: icon || 'fa-solid fa-circle-info',
            message: message
        });
    }

    function greeting() {
        var hour = new Date().getHours();
        if (hour < 6) {
            return '凌晨好';
        }
        if (hour < 9) {
            return '早上好';
        }
        if (hour < 12) {
            return '上午好';
        }
        if (hour < 14) {
            return '中午好';
        }
        if (hour < 17) {
            return '下午好';
        }
        if (hour < 19) {
            return '傍晚好';
        }
        if (hour < 22) {
            return '晚上好';
        }
        return '夜深了';
    }

    function isDesktop() {
        return window.innerWidth >= 990;
    }

    // 加载动画（至少展示 0.6 秒，避免一闪而过）
    var bootAt = performance.now();

    function enterSite() {
        body.classList.add('loaded');
        if (window.iziToast) {
            setTimeout(function () {
                iziToast.show({
                    icon: false,
                    timeout: 2500,
                    title: greeting(),
                    message: '欢迎来到我的主页'
                });
            }, 900);
        }
    }

    window.addEventListener('load', function () {
        var remain = Math.max(0, 600 - (performance.now() - bootAt));
        setTimeout(enterSite, remain);
    });

    setTimeout(function () {
        var text = $('loading-text');
        if (text && !body.classList.contains('loaded')) {
            text.textContent = '图片较多，再等我一下';
        }
    }, 3000);

    // 鼠标跟随光圈
    if (cursor) {
        if (window.matchMedia('(hover: none)').matches) {
            cursor.style.display = 'none';
        } else {
            var pointerX = 0;
            var pointerY = 0;
            var moving = false;
            window.addEventListener('mousemove', function (event) {
                pointerX = event.clientX;
                pointerY = event.clientY;
                if (moving) {
                    return;
                }
                moving = true;
                requestAnimationFrame(function () {
                    cursor.style.opacity = '1';
                    cursor.style.transform = 'translate(' + (pointerX - 9) + 'px,' + (pointerY - 9) + 'px)';
                    moving = false;
                });
            });
        }
    }

    // 更多内容浮层
    function toggleMore() {
        if (!isDesktop()) {
            return;
        }
        var opened = container.classList.toggle('mores');
        changeTitle.textContent = opened ? 'Oops !' : 'Hello World !';
        changeSub.textContent = opened ? '再点一下就能收起来' : '嘿嘿，欢迎你来参观';
    }

    $('switchmore').addEventListener('click', toggleMore);
    $('switchmore').addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleMore();
        }
    });
    $('close').addEventListener('click', toggleMore);

    // 移动端菜单
    $('switchmenu').addEventListener('click', function () {
        var opened = row.classList.toggle('menus');
        menuBtn.innerHTML = '<i class="fa-solid ' + (opened ? 'fa-xmark' : 'fa-bars') + '"></i>';
    });

    // 弹窗
    function openBox() {
        box.hidden = false;
        body.classList.add('box-open');
    }

    function closeBox() {
        box.hidden = true;
        body.classList.remove('box-open');
    }

    $('openmore').addEventListener('click', openBox);
    $('closemore').addEventListener('click', closeBox);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !box.hidden) {
            closeBox();
        }
    });

    // 社交图标提示
    social.addEventListener('mouseover', function (event) {
        var link = event.target.closest('.link');
        if (link && link.dataset.tip) {
            linkText.textContent = link.dataset.tip;
        }
    });
    social.addEventListener('mouseleave', function () {
        linkText.textContent = DEFAULT_TIP;
    });

    // 页脚年份
    $('power-year').textContent = new Date().getFullYear();

    // 一言
    function loadHitokoto(manual) {
        fetch('https://v1.hitokoto.cn?max_length=24', { signal: AbortSignal.timeout(6000) })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('bad response');
                }
                return response.json();
            })
            .then(function (data) {
                $('hitokoto_text').textContent = data.hitokoto || '今天也要开开心心';
                $('from_text').textContent = data.from || '辞烬';
            })
            .catch(function () {
                if (manual) {
                    toast('一言加载失败，请稍后再试', 'fa-solid fa-circle-exclamation');
                }
            });
    }

    var hitokotoLocked = false;
    $('hitokoto').addEventListener('click', function (event) {
        if (event.target.closest('#open-music')) {
            return;
        }
        if (hitokotoLocked) {
            toast('点太快了哦', 'fa-solid fa-circle-exclamation');
            return;
        }
        hitokotoLocked = true;
        setTimeout(function () {
            hitokotoLocked = false;
        }, 1000);
        loadHitokoto(true);
    });

    loadHitokoto();

    // 天气
    var WEATHER_CITY = {
        name: '武汉',
        latitude: 30.5928,
        longitude: 114.3055
    };

    var WEATHER_TEXT = {
        0: '晴', 1: '少云', 2: '多云', 3: '阴', 45: '雾', 48: '雾凇',
        51: '毛毛雨', 53: '毛毛雨', 55: '毛毛雨', 56: '冻雨', 57: '冻雨',
        61: '小雨', 63: '中雨', 65: '大雨', 66: '冻雨', 67: '冻雨',
        71: '小雪', 73: '中雪', 75: '大雪', 77: '米雪',
        80: '阵雨', 81: '阵雨', 82: '强阵雨', 85: '阵雪', 86: '阵雪',
        95: '雷阵雨', 96: '雷阵雨', 99: '雷阵雨'
    };

    var WIND_DIR = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
    var WEATHER_CACHE = 'home-weather';
    var WEATHER_TTL = 30 * 60 * 1000;

    function beaufort(kmh) {
        var speed = kmh / 3.6;
        var limits = [0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
        var level = 0;
        while (level < limits.length && speed >= limits[level]) {
            level += 1;
        }
        return level;
    }

    function readWeatherCache() {
        try {
            var raw = localStorage.getItem(WEATHER_CACHE);
            if (!raw) {
                return null;
            }
            var saved = JSON.parse(raw);
            if (!saved || Date.now() - saved.time > WEATHER_TTL) {
                return null;
            }
            return saved.value;
        } catch (e) {
            return null;
        }
    }

    function writeWeatherCache(value) {
        try {
            localStorage.setItem(WEATHER_CACHE, JSON.stringify({ time: Date.now(), value: value }));
        } catch (e) {
            return;
        }
    }

    function renderWeather(data) {
        $('city_text').textContent = data.city;
        $('wea_text').textContent = data.wea;
        $('tem_text').textContent = data.tem;
        $('win_text').textContent = data.wind;
        $('win_speed').textContent = data.speed;
    }

    function renderWeatherError() {
        $('city_text').textContent = '天气暂不可用';
        $('wea_text').textContent = '';
        $('tem_text').textContent = '';
        $('win_text').textContent = '';
        $('win_speed').textContent = '';
    }

    async function fetchWeather() {
        var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + WEATHER_CITY.latitude +
            '&longitude=' + WEATHER_CITY.longitude + '&current_weather=true&timezone=auto';
        var response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        var data = await response.json();
        var current = data.current_weather;
        if (!current) {
            throw new Error('weather failed');
        }
        return {
            city: WEATHER_CITY.name,
            wea: WEATHER_TEXT[current.weathercode] || '未知',
            tem: Math.round(current.temperature) + '°C',
            wind: WIND_DIR[Math.round(current.winddirection / 45) % 8] + '风',
            speed: beaufort(current.windspeed) + '级'
        };
    }

    async function loadWeather(force) {
        var cached = force ? null : readWeatherCache();
        if (cached) {
            renderWeather(cached);
            return;
        }
        try {
            var data = await fetchWeather();
            writeWeatherCache(data);
            renderWeather(data);
            if (force) {
                toast('天气已更新', 'fa-solid fa-cloud-sun');
            }
        } catch (e) {
            renderWeatherError();
            if (force) {
                toast('天气获取失败，请稍后再试', 'fa-solid fa-cloud-sun');
            }
        }
    }

    var weatherLocked = false;
    $('upWeather').addEventListener('click', function () {
        if (weatherLocked) {
            toast('一分钟后再刷新哦', 'fa-solid fa-circle-exclamation');
            return;
        }
        weatherLocked = true;
        setTimeout(function () {
            weatherLocked = false;
        }, 60000);
        loadWeather(true);
    });

    loadWeather(false);

    // 窗口尺寸变化时复位界面状态
    window.addEventListener('resize', function () {
        if (window.innerWidth < 990) {
            container.classList.remove('mores');
            changeTitle.textContent = 'Hello World !';
            changeSub.textContent = '嘿嘿，欢迎你来参观';
            closeBox();
        }
        if (window.innerWidth > 720) {
            row.classList.remove('menus');
            menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        }
    });
})();
