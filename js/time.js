(function () {
    'use strict';

    var WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

    function pad(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    var timeBox = document.getElementById('time');
    var datePart = document.createElement('span');
    var weekPart = document.createElement('span');
    var clockPart = document.createElement('span');
    weekPart.className = 'weekday';
    clockPart.className = 'time-text';
    timeBox.appendChild(datePart);
    timeBox.appendChild(weekPart);
    timeBox.appendChild(document.createElement('br'));
    timeBox.appendChild(clockPart);

    function tick() {
        var now = new Date();
        datePart.textContent = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日';
        weekPart.textContent = ' ' + WEEK[now.getDay()];
        clockPart.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
    }

    tick();
    setInterval(tick, 1000);

    function setProgress(id, label, ratio) {
        var box = document.getElementById(id);
        if (!box) {
            return;
        }
        var text = box.querySelector('.date-text span');
        var bar = box.querySelector('.progress-bar');
        var percent = Math.min(100, Math.round(ratio * 100));
        text.textContent = label;
        bar.style.width = percent + '%';
        bar.textContent = percent + '%';
        bar.setAttribute('aria-valuenow', percent);
    }

    function capsule() {
        var now = new Date();
        var dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var hours = (now - dayStart) / 36e5;
        setProgress('dayProgress', Math.floor(hours), hours / 24);

        var weekday = now.getDay() === 0 ? 7 : now.getDay();
        setProgress('weekProgress', weekday, weekday / 7);

        var daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        setProgress('monthProgress', now.getDate(), now.getDate() / daysInMonth);

        setProgress('yearProgress', now.getMonth() + 1, (now.getMonth() + 1) / 12);
    }

    capsule();
    setInterval(capsule, 30000);
})();
