/* Шаг 07 · fetch + состояния. Контракт — в README.md (там же каркас loadSchedule).
 * Рендер карточек перенеси из шага 4/5. */

var DATA_URL = '../../data/schedule.json';
var lastUrl = DATA_URL;
var statusEl = document.getElementById('status');
var retryEl = document.getElementById('retry');
var appEl = document.getElementById('app');

async function loadSchedule(url) {
  lastUrl = url;
  console.log('loadSchedule', url);
  retryEl.hidden = true;
  statusEl.textContent = 'Загрузка…';
  appEl.innerHTML = '';
  fetch(url)
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(async  function (data) {
      if (!data.days || data.days.every(function (day) { return !day.lessons || day.lessons.length === 0; })) {
        statusEl.textContent = 'Пар нет';
        return;
      }
      
      data.days[0].lessons.forEach(function (lesson, index) {
        var card = document.createElement('div');
        card.className = 'lesson-card';
        card.innerHTML = '<div class="lesson-num">' + (lesson.pair + 1) + '</div>' +
                         '<div class="lesson-name">' + lesson.subject + '</div>' +
                         '<div class="lesson-teacher">' + lesson.teacher + '</div>' +
                         '<div class="lesson-time">' + lesson.room + '</div>';
        appEl.appendChild(card);
      });
      statusEl.textContent = 'Готово';
    })
    .catch(function (error) 
    {
      console.error(error); 
      statusEl.textContent = 'Не удалось загрузить расписание';
      retryEl.hidden = false;

    }); 
  // TODO 1: статус «Загрузка…», скрыть retry, очистить #app
  // TODO 2: fetch(url); если !response.ok → throw new Error('HTTP ' + response.status)
  // TODO 3: var data = await response.json();
  // TODO 4: пусто (data.days пуст или во всех днях lessons пусты) → статус «Пар нет», выход
  // TODO 5: успех → отрисуй понедельник в #app (.lesson-card, .lesson-num), статус скрыть/«Готово»
  // TODO 6: catch → статус «Не удалось загрузить расписание», retry.hidden = false
}

/* Повтор — последний адрес (готово) */
retryEl.addEventListener('click', function () { loadSchedule(lastUrl); });

/* Автозагрузка при открытии (готово) */
loadSchedule(DATA_URL);
