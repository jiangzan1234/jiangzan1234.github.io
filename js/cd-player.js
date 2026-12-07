(function () {
    'use strict';

    var API = 'https://api.injahow.cn/meting/';

    var TRACKS = [
        {
            title: '烟花易冷', quote: '听完像走过一条很长的旧巷子。', id: '3416387147',
            cover: 'https://p1.music.126.net/RbyuIfq6L9vx3YBYOw2dsA==/109951173694036154.jpg?param=300y300'
        },
        {
            title: '天外来物', quote: '突然出现的，不一定都会留下。', id: '1463165983', preview: true,
            cover: 'https://p1.music.126.net/MgH6SepYHboKPr6FR8yg-w==/109951167040040692.jpg?param=300y300'
        },
        {
            title: '呓语', quote: '夜里说的话，白天不太敢承认。', id: '3348608401',
            cover: 'https://p2.music.126.net/fSXKUX0xWObnqud0-Zybyg==/109951172724048474.jpg?param=300y300'
        },
        {
            title: '戒烟', quote: '戒不掉的，从来不是烟。', id: '518686034', preview: true,
            cover: 'https://p1.music.126.net/yoxDYFnoCq_gFmsdwyYkiQ==/109951168205342389.jpg?param=300y300'
        },
        {
            title: '幻听', quote: '有些声音只有自己听得到。', id: '167655', preview: true,
            cover: 'https://p1.music.126.net/7X3irAHmXIkyZKu1OzDZdQ==/109951172321460834.jpg?param=300y300'
        },
        {
            title: '黑色柳丁', quote: '愤怒也可以很好听。', id: '150406',
            cover: 'https://p2.music.126.net/K05FL1BmwrJXeoxctQILjA==/109951171530792491.jpg?param=300y300'
        },
        {
            title: '人间共鸣', quote: '有人在唱你的心事，就有了共鸣。', id: '3357057740',
            cover: 'https://p1.music.126.net/lYmVI87TTQQJA34rLwicgA==/109951172857899646.jpg?param=300y300'
        },
        {
            title: '勋章', quote: '伤口结痂以后，就是勋章。', id: '3369752178',
            cover: 'https://p1.music.126.net/0hQlkjv_89hFQcCAAG_aGQ==/109951173043842027.jpg?param=300y300'
        }
    ];

    var grid = document.getElementById('cd-grid');
    var audio = document.getElementById('cd-audio');
    var current = -1;

    function songUrl(id) {
        return API + '?server=netease&type=url&id=' + id;
    }

    function coverUrl(id) {
        return API + '?server=netease&type=pic&id=' + id;
    }

    function buildCard(track, index) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'cd';
        card.setAttribute('aria-label', '播放 ' + track.title);

        var disc = document.createElement('span');
        disc.className = 'disc';

        var cover = document.createElement('span');
        cover.className = 'disc-cover';

        var img = document.createElement('img');
        img.alt = track.title + ' 封面';
        img.loading = 'lazy';
        img.src = track.cover || coverUrl(track.id);
        img.addEventListener('error', function () {
            cover.classList.add('empty');
            img.remove();
        });
        cover.appendChild(img);

        disc.appendChild(cover);

        var title = document.createElement('span');
        title.className = 'cd-title';
        title.textContent = '《' + track.title + '》';
        if (track.preview) {
            var tag = document.createElement('span');
            tag.className = 'cd-tag';
            tag.textContent = '试听';
            title.appendChild(tag);
        }

        var quote = document.createElement('span');
        quote.className = 'cd-quote';
        quote.textContent = track.quote;

        card.appendChild(disc);
        card.appendChild(title);
        card.appendChild(quote);
        card.addEventListener('click', function () {
            play(index);
        });
        return card;
    }

    function markPlaying(index) {
        Array.prototype.forEach.call(grid.children, function (card, i) {
            card.classList.toggle('playing', i === index);
        });
    }

    function play(index) {
        var track = TRACKS[index];
        if (index === current && !audio.paused) {
            audio.pause();
            markPlaying(-1);
            return;
        }
        if (index !== current) {
            audio.src = songUrl(track.id);
            current = index;
        }
        markPlaying(index);
        var attempt = audio.play();
        if (attempt && attempt.catch) {
            attempt.catch(function () {
                markPlaying(-1);
            });
        }
    }

    TRACKS.forEach(function (track, index) {
        grid.appendChild(buildCard(track, index));
    });

    audio.addEventListener('ended', function () {
        markPlaying(-1);
    });

    audio.addEventListener('error', function () {
        markPlaying(-1);
    });
})();
