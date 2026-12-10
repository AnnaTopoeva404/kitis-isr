/* Шаг 04 · рендер дня из данных.
 * Данные: window.SCHEDULE (подключён в index.html из ../../data/schedule.js).
 * Контракт: renderDay(dayIndex) — глобальная, рисует в #app. См. README.md.
 * Подсказки с готовыми кусками кода — в README, раздел «Подсказки». */

var FAV_KEY = 'kitis-de:fav';
var GROUP = 'ИСр24-1';

function renderDay(dayIndex) {

   // TODO 1: возьми день из SCHEDULE.days[dayIndex]
  var day = SCHEDULE.days[dayIndex];

    // TODO 2: если дня нет или lessons пуст → «Пар нет» в #app, выход
  if (!day || !day.lessons.length)
    { document.getElementById('app').innerHTML =  day.weekday + '<h2><p>Пар нет</p></h2>';

  return;
}

// TODO 3: собери HTML карточек (.lesson-card, .lesson-num = badge; room null → «Дистант»)
  var cards = day.lessons.map(function (l) {
  var room = l.room === null ? 'Дистант' : 'ауд. ' + l.room;
  return '<div class="lesson-card">' +
    '<span class="lesson-num">' + l.badge + '</span>' +
    '<div><div class="lesson-subject">' + l.subject + '</div>' +
    '<div class="lesson-meta">' + l.start + '–' + l.end + ' · ' + l.teacher + ' · ' + room + '</div></div>' +
    '</div>';
  }).join('');


// TODO 4: вставь заголовок дня (weekday) + карточки в #app через innerHTML.
  document.getElementById('app').innerHTML = '<h2 class="day-title">' + day.weekday + '</h2>' + cards;
}

 renderDay(0);

  
  


// TODO 5: при открытии страницы покажи понедельник
// 
