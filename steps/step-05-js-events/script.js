var FAV_KEY = 'kitis-de:fav';
var GROUP = 'ИСр24-1';

function renderDay(dayIndex) {

currentDay = dayIndex; // сохраняем текущий день для tick()
  var day = SCHEDULE.days[dayIndex];

  if (!day || !day.lessons.length)
    { document.getElementById('app').innerHTML = '<h2>' + day.weekday + '</h2><p>Пар нет</p>';

  return;
}

  var cards = day.lessons.map(function (l) {
  var room = l.room === null ? 'Дистант' : 'ауд. ' + l.room;
  return '<div class="lesson-card">' +
    '<span class="lesson-num">' + l.badge + '</span>' +
    '<div><div class="lesson-subject">' + l.subject + '</div>' +
    '<div class="lesson-meta">' + l.start + '–' + l.end + ' · ' + l.teacher + ' · ' + room + '</div></div>' +
    '</div>';
  }).join('');



  document.getElementById('app').innerHTML = '<h2 class="day-title">' + day.weekday + '</h2>' + cards;

  tick(); // обновляем таймер и .current сразу после рендера дня
}


// TODO 2: selectDay(i): снять .active со всех .day-btn, поставить нужной, вызвать renderDay(i).
function selectDay(i) {
  currentDay = i; // сохраняем текущий день для tick()
  var allBtns = document.querySelectorAll('.day-btn');
  allBtns.forEach(function(btn) {
    btn.classList.remove('active');
  });
  allBtns[i].classList.add('active');
  renderDay(i);
}

// TODO 3: клики по .day-btn: querySelectorAll + forEach + addEventListener('click', …).
//         Номер дня бери из btn.dataset.day (это строка → Number(...)).

var dayBtns = document.querySelectorAll('.day-btn');
dayBtns.forEach(function(btn) {
  btn.addEventListener('click', function() {
    var dayIndex = Number(btn.dataset.day);
    selectDay(dayIndex);
  });
});

// TODO 4: избранное:
var favBtn = document.getElementById('fav-btn');
favBtn.addEventListener('click', function() {
  if (localStorage.getItem(FAV_KEY) === GROUP) {
    localStorage.removeItem(FAV_KEY);
    favBtn.setAttribute('aria-pressed', 'false');
    favBtn.textContent = '☆ В избранное';
  } else {
    localStorage.setItem(FAV_KEY, GROUP);
    favBtn.setAttribute('aria-pressed', 'true');
    favBtn.textContent = '★ В избранном';
  } 
 
});
var favState = localStorage.getItem(FAV_KEY) === GROUP;
  favBtn.setAttribute('aria-pressed', favState ? 'true' : 'false');
  favBtn.textContent = favState ? '★ В избранном' : '☆ В избранное';


//   клик по #fav-btn: если localStorage[FAV_KEY] === GROUP → removeItem, иначе setItem(FAV_KEY, GROUP);
//   обнови aria-pressed и текст кнопки («★ В избранном» / «☆ В избранное»);
//   при загрузке восстанови состояние из localStorage.

// TODO 5: время:
function getNow() {
    // ?now=YYYY-MM-DDTHH:MM из адреса -> new Date(строка)
    var params = new URLSearchParams(window.location.search);
    var nowParam = params.get('now');
    if (nowParam) {
        return new Date(nowParam);
    }
    return new Date();
}

function tick() {
 // Снять .current со всех карточек
    var cards = document.querySelectorAll('.lesson-card');
    cards.forEach(function(card) {
        card.classList.remove('current');
    });

    var now = getNow();
    var currentMins = now.getHours() * 60 + now.getMinutes();

    // Проверяем только тот день, который сейчас открыт (currentDayIndex)
    var currentDayIndex = Array.from(document.querySelectorAll('.day-btn')).findIndex(function(btn) {
        return btn.classList.contains('active');
    });


    var currentDay = SCHEDULE.days[currentDayIndex];


    var activeLesson = null;

    currentDay.lessons.forEach(function(lesson, index) {
        // Переводим "ЧЧ:ММ" в минуты: h*60+m
        var startParts = lesson.start.split(':');
        var endParts = lesson.end.split(':');
        var startMins = Number(startParts[0]) * 60 + Number(startParts[1]);
        var endMins = Number(endParts[0]) * 60 + Number(endParts[1]);
      
        


        // Если сейчас время между началом и концом пары
        if (startMins <= currentMins && currentMins < endMins) {
            activeLesson = lesson;
            // Повесить .current на её карточку
            if (cards[index]) {
                cards[index].classList.add('current');
            }
        }
    });

  
    var timerEl = document.getElementById('timer');
    if (activeLesson) {
        var endParts = activeLesson.end.split(':');
        var endMins = Number(endParts[0]) * 60 + Number(endParts[1]);
        var minsLeft = Math.ceil(endMins - currentMins);
        timerEl.innerHTML = 'До конца пары: ' + minsLeft + ' мин';
    } else {
        timerEl.innerHTML = '';
    }
}


document.addEventListener('DOMContentLoaded', function() {
    // Восстановить избранное


    // ?now -> день из now, иначе selectDay(0)
     var params = new URLSearchParams(window.location.search);
var nowParam = params.get('now');

if (nowParam) {
    // Если параметр есть, берем текущую дату через getNow()
    var now = getNow(); 
    
    // Вычисляем день недели (в JS Воскресенье = 0, Понедельник = 1)
    var jsDay = now.getDay(); 
    
    // Переводим под наш формат (Пн = 0, Вс = 6)
    var ourDayIndex = (jsDay === 0) ? 6 : jsDay - 1; 
    
    // Открываем нужный день
    selectDay(ourDayIndex);
    } else {
        selectDay(0);
    }

    // Запустить tick
    setInterval(tick, 1000);
});



















//   getNow(): ?now=YYYY-MM-DDTHH:MM из адреса → new Date(строка), иначе new Date();
//   при загрузке с ?now: открой день, чья date совпадает с датой now (сравнивай локальные
//   год-месяц-день, не toISOString — часовой пояс сдвинет дату);
//   tick(): сними .current со всех карточек; найди пару, где start <= сейчас < end
//   (переведи «ЧЧ:ММ» в минуты: h*60+m); повесь .current на её карточку;
//   #timer = 'До конца пары: ' + Math.ceil((конец - сейчас) / 60000) + ' мин';
//   setInterval(tick, 1000).
// TODO 6: старт: без ?now — selectDay(0); с ?now — день из now. Восстанови избранное. Запусти tick() каждую секунду.
