(function () {
    'use strict';

    var API = 'https://api.injahow.cn/meting/';
    var SOURCE = {
        server: 'netease',
        type: 'playlist',
        id: '18679370699'
    };

    var playerBox = document.getElementById('aplayer');
    var hitokoto = document.getElementById('hitokoto');
    var musicCard = document.getElementById('music');
    var box = document.getElementById('box');
    var nameEl = document.getElementById('music-name');
    var playIcon = document.querySelector('#play i');
    var volume = document.getElementById('volume');
    var lrcEl = document.getElementById('lrc');
    var openMusic = document.getElementById('open-music');

    var player = null;
    var lrcTimer = null;
    var clipNoticed = false;
    var announceClip = false;

    function markClip(announce) {
        var audio = player.audio;
        if (!audio || !isFinite(audio.duration) || audio.duration <= 0) {
            return;
        }
        var isClip = audio.duration < 120;
        musicCard.classList.toggle('is-clip', isClip);
        if (isClip && announce && !clipNoticed) {
            clipNoticed = true;
            if (window.iziToast) {
                iziToast.show({
                    timeout: 4000,
                    icon: 'fa-solid fa-circle-info',
                    message: '这首只有试听片段，播完会自动切下一首'
                });
            }
        }
    }

    function songName() {
        var title = document.querySelector('.aplayer-title');
        var author = document.querySelector('.aplayer-author');
        var text = ((title ? title.textContent : '') + ' ' + (author ? author.textContent : '')).trim();
        return text || '未播放音乐';
    }

    function stopLrc() {
        if (lrcTimer) {
            clearInterval(lrcTimer);
            lrcTimer = null;
        }
    }

    function startLrc() {
        stopLrc();
        lrcTimer = setInterval(function () {
            var current = document.querySelector('.aplayer-lrc-current');
            lrcEl.textContent = current ? '♪ ' + current.textContent.trim() : '';
        }, 500);
    }

    function setVolumeIcon(value) {
        var icon = document.querySelector('#volume-ico i');
        if (!icon) {
            return;
        }
        var name = 'fa-volume-high';
        if (value === 0) {
            name = 'fa-volume-xmark';
        } else if (value <= 0.3) {
            name = 'fa-volume-off';
        } else if (value <= 0.6) {
            name = 'fa-volume-low';
        }
        icon.className = 'fa-solid ' + name;
    }

    function bindControls() {
        document.getElementById('play').addEventListener('click', function () {
            player.toggle();
            nameEl.textContent = songName();
        });

        document.getElementById('last').addEventListener('click', function () {
            player.skipBack();
            player.play();
        });

        document.getElementById('next').addEventListener('click', function () {
            player.skipForward();
            player.play();
        });

        openMusic.addEventListener('click', function () {
            hitokoto.hidden = true;
            musicCard.hidden = false;
        });

        document.getElementById('music-close').addEventListener('click', function () {
            musicCard.hidden = true;
            hitokoto.hidden = false;
        });

        document.getElementById('music-open').addEventListener('click', function () {
            box.hidden = false;
            document.body.classList.add('box-open');
        });

        volume.addEventListener('input', function () {
            var value = Number(volume.value);
            player.volume(value, true);
            setVolumeIcon(value);
        });

        player.on('play', function () {
            playIcon.className = 'fa-solid fa-pause';
            document.body.classList.add('playing');
            nameEl.textContent = songName();
            startLrc();
            announceClip = true;
            markClip(true);
        });

        player.audio.addEventListener('loadedmetadata', function () {
            markClip(announceClip);
            announceClip = false;
        });

        player.on('pause', function () {
            playIcon.className = 'fa-solid fa-play';
            document.body.classList.remove('playing');
            stopLrc();
        });

        player.on('listswitch', function () {
            nameEl.textContent = songName();
        });
    }

    function fail() {
        openMusic.hidden = true;
        playerBox.innerHTML = '<p class="aplayer-error">音乐暂时加载不出来</p>';
        if (window.iziToast) {
            iziToast.info({
                timeout: 4000,
                icon: 'fa-solid fa-circle-exclamation',
                message: '音乐加载失败，请检查网络'
            });
        }
    }

    async function init() {
        var url = API + '?server=' + SOURCE.server + '&type=' + SOURCE.type + '&id=' + SOURCE.id;
        var response = await fetch(url, { signal: AbortSignal.timeout(10000) });
        if (!response.ok) {
            throw new Error('bad response');
        }
        var audio = await response.json();
        if (!Array.isArray(audio) || audio.length === 0) {
            throw new Error('empty playlist');
        }
        player = new APlayer({
            container: playerBox,
            audio: audio,
            order: 'random',
            preload: 'auto',
            listMaxHeight: '336px',
            volume: 0.5,
            lrcType: 3,
            mutex: true
        });
        bindControls();
        nameEl.textContent = songName();
    }

    init().catch(fail);
})();
