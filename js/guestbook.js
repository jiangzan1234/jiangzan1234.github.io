(function () {
    'use strict';

    var ACCESS_KEY = '';
    var MAIL_TO = '3132925766@qq.com';
    var ENDPOINT = 'https://api.web3forms.com/submit';

    var KEY = 'home-guestbook';
    var nameEl = document.getElementById('guest-name');
    var emailEl = document.getElementById('guest-email');
    var textEl = document.getElementById('guest-message');
    var listEl = document.getElementById('guest-list');
    var tipEl = document.getElementById('form-tip');
    var countEl = document.getElementById('guest-count');
    var submitBtn = document.getElementById('guest-submit');
    var clearBtn = document.getElementById('guest-clear');

    var DEFAULT_TIP = '留言会留在本机，并同步到我的邮箱';

    function read() {
        try {
            var raw = localStorage.getItem(KEY);
            if (raw) {
                var data = JSON.parse(raw);
                if (Array.isArray(data)) {
                    return data;
                }
            }
        } catch (e) {
            return [];
        }
        return [];
    }

    function write(list) {
        try {
            localStorage.setItem(KEY, JSON.stringify(list.slice(0, 60)));
        } catch (e) {
            return;
        }
    }

    function stamp(time) {
        var d = new Date(time);
        var pad = function (n) {
            return n < 10 ? '0' + n : '' + n;
        };
        return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) +
            ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }

    function buildItem(item) {
        var li = document.createElement('li');
        li.className = 'msg';

        var head = document.createElement('div');
        head.className = 'msg-head';

        var avatar = document.createElement('img');
        avatar.className = 'msg-avatar';
        avatar.src = './img/avatar.jpg';
        avatar.alt = '';
        avatar.width = 34;
        avatar.height = 34;

        var name = document.createElement('span');
        name.className = 'msg-name';
        name.textContent = item.name;

        var time = document.createElement('span');
        time.className = 'msg-time';
        time.textContent = stamp(item.time);

        var text = document.createElement('p');
        text.className = 'msg-text';
        text.textContent = item.text;

        head.appendChild(avatar);
        head.appendChild(name);
        head.appendChild(time);
        li.appendChild(head);
        li.appendChild(text);
        return li;
    }

    function render(list) {
        listEl.innerHTML = '';
        if (!list.length) {
            var empty = document.createElement('li');
            empty.className = 'board-empty';
            empty.textContent = '还没有留言，来做第一个吧';
            listEl.appendChild(empty);
        } else {
            list.forEach(function (item) {
                listEl.appendChild(buildItem(item));
            });
        }
        countEl.textContent = list.length;
    }

    var messages = read();
    if (!messages.length) {
        messages = [{
            name: '辞烬',
            text: '树屋刚搭好，随便写点什么吧。',
            time: Date.now()
        }];
        write(messages);
    }
    render(messages);

    function showTip(text, keep) {
        tipEl.textContent = text;
        window.clearTimeout(showTip.timer);
        if (!keep) {
            showTip.timer = window.setTimeout(function () {
                tipEl.textContent = DEFAULT_TIP;
            }, 4000);
        }
    }

    function openMail(name, text, email) {
        var subject = encodeURIComponent('树屋留言 · ' + name + ' · ' + stamp(Date.now()));
        var lines = name + ' 说：\n\n' + text;
        if (email) {
            lines += '\n\n联系邮箱：' + email;
        }
        lines += '\n\n—— 来自主页的留言树屋';
        var url = 'mailto:' + MAIL_TO + '?subject=' + subject + '&body=' + encodeURIComponent(lines);
        if (email) {
            url += '&cc=' + encodeURIComponent(email);
        }
        window.location.href = url;
    }

    function postMail(name, text, email) {
        return fetch(ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({
                access_key: ACCESS_KEY,
                subject: '树屋留言 · ' + name,
                from_name: '留言树屋',
                name: name,
                email: email || '',
                message: text
            })
        }).then(function (response) {
            return response.json();
        }).then(function (data) {
            if (!data.success) {
                throw new Error(data.message || 'send failed');
            }
            return true;
        });
    }

    function postByForm(name, text, email) {
        var frameName = 'mail-sink';
        if (!document.getElementById(frameName)) {
            var frame = document.createElement('iframe');
            frame.id = frameName;
            frame.name = frameName;
            frame.style.display = 'none';
            document.body.appendChild(frame);
        }
        var form = document.createElement('form');
        form.action = ENDPOINT;
        form.method = 'POST';
        form.target = frameName;
        form.style.display = 'none';
        [
            ['access_key', ACCESS_KEY],
            ['subject', '树屋留言 · ' + name],
            ['from_name', '留言树屋'],
            ['name', name],
            ['email', email || ''],
            ['message', text]
        ].forEach(function (pair) {
            var input = document.createElement('input');
            input.type = 'hidden';
            input.name = pair[0];
            input.value = pair[1];
            form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        window.setTimeout(function () {
            form.remove();
        }, 4000);
    }

    function send(name, text, email) {
        if (!ACCESS_KEY) {
            openMail(name, text, email);
            showTip('已打好草稿，点发送我就能收到；没反应就直接发到 ' + MAIL_TO);
            return;
        }
        showTip('正在发送…', true);
        postMail(name, text, email).then(function () {
            showTip('留言已收下，也发到了我的邮箱');
        }).catch(function () {
            postByForm(name, text, email);
            showTip('留言已提交，我会在邮箱里看到');
        });
    }

    submitBtn.addEventListener('click', function () {
        var name = nameEl.value.trim() || '路过的人';
        var email = emailEl.value.trim();
        var text = textEl.value.trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showTip('邮箱格式好像不太对');
            emailEl.focus();
            return;
        }
        if (!text) {
            showTip('还没写内容呢');
            textEl.focus();
            return;
        }
        messages.unshift({ name: name, text: text, time: Date.now() });
        write(messages);
        render(messages);
        nameEl.value = '';
        emailEl.value = '';
        textEl.value = '';
        listEl.scrollTop = 0;
        send(name, text, email);
    });

    clearBtn.addEventListener('click', function () {
        nameEl.value = '';
        emailEl.value = '';
        textEl.value = '';
        nameEl.focus();
        showTip('已清空输入框');
    });
})();
