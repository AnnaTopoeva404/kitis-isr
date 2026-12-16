/* ========== Утилиты ========== */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function (c) {
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}

function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('ru-RU');
}

function statusBadge(status) {
  var map = {
    'new':      { text: 'Новая',        cls: 'badge-new' },
    'approved': { text: 'Подтверждена', cls: 'badge-approved' },
    'rejected': { text: 'Отклонена',    cls: 'badge-rejected' },
  };
  var s = map[status] || { text: status, cls: '' };
  return '<span class="badge ' + s.cls + '">' + s.text + '</span>';
}

/* ========== Главный рендер ========== */
function render() {
  var root = document.getElementById('root');
  var user = currentUser();
  if (!user) return renderAuth(root);
  if (user.role === 'admin') return renderAdmin(root, user);
  return renderStudent(root, user);
}

/* ========== Экран входа/регистрации ========== */
function renderAuth(root) {
  root.innerHTML = `
    <div class="auth-wrap">
      <section class="card">
        <h2>Регистрация</h2>
        <form id="reg-form">
          <input name="fio" placeholder="ФИО" />
          <p class="error" data-error-for="fio"></p>
          <input name="email" placeholder="E-mail" />
          <p class="error" data-error-for="email"></p>
          <input name="password" type="password" placeholder="Пароль" />
          <p class="error" data-error-for="password"></p>
          <input name="password2" type="password" placeholder="Повтор пароля" />
          <p class="error" data-error-for="password2"></p>
          <button type="submit">Зарегистрироваться</button>
          <p class="success" id="reg-success"></p>
        </form>
      </section>

      <section class="card">
        <h2>Вход</h2>
        <form id="login-form">
          <input name="email" placeholder="E-mail" />
          <input name="password" type="password" placeholder="Пароль" />
          <button type="submit">Войти</button>
          <p class="error" id="login-error"></p>
        </form>
      </section>
    </div>
  `;

  // Регистрация
  document.getElementById('reg-form').onsubmit = function (e) {
    e.preventDefault();
    var fd = new FormData(e.target);
    var res = register({
      fio: fd.get('fio'),
      email: fd.get('email'),
      password: fd.get('password'),
      password2: fd.get('password2'),
    });
    // очистим ошибки
    e.target.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
    if (!res.ok) {
      Object.keys(res.errors).forEach(function (field) {
        var el = e.target.querySelector('[data-error-for="' + field + '"]');
        if (el) el.textContent = res.errors[field];
      });
      return;
    }
    document.getElementById('reg-success').textContent = 'Готово! Теперь войди';
    e.target.reset();
  };

  // Вход
  document.getElementById('login-form').onsubmit = function (e) {
    e.preventDefault();
    var fd = new FormData(e.target);
    var res = login(fd.get('email'), fd.get('password'));
    if (!res.ok) {
      document.getElementById('login-error').textContent = res.error;
      return;
    }
    render();
  };
}

/* Заглушки для экранов — появятся на этапах 6 и 7 */

function renderStudent(root, user) {
  var mine = myBookings().sort(function (a, b) { return b.createdAt - a.createdAt; });

  root.innerHTML = `
    <header>
      <span>${escapeHtml(user.fio)} — студент</span>
      <button id="logout">Выйти</button>
    </header>

    <section class="card">
      <h2>Новая заявка</h2>
      <form id="booking-form">
        <select name="room">
          ${ROOMS.map(function (r) { return '<option value="' + r + '">' + r + '</option>'; }).join('')}
        </select>
        <input type="date" name="date" />
        <select name="pair">
          ${PAIRS.map(function (p) { return '<option value="' + p + '">' + p + '</option>'; }).join('')}
        </select>
        <input type="text" name="purpose" placeholder="Цель" />
        <button type="submit">Отправить</button>
        <p class="error" id="booking-error"></p>
      </form>
    </section>

    <section class="card">
      <h2>Мои заявки</h2>
      <table class="bookings-table">
        <thead>
          <tr><th>Аудитория</th><th>Дата</th><th>Пара</th><th>Цель</th><th>Статус</th><th>Причина отказа</th></tr>
        </thead>
        <tbody>
          ${mine.length === 0
            ? '<tr><td colspan="6">Заявок пока нет</td></tr>'
            : mine.map(function (b) {
                return '<tr>'
                  + '<td data-label="Аудитория">' + b.room + '</td>'
                  + '<td data-label="Дата">' + formatDate(b.date) + '</td>'
                  + '<td data-label="Пара">' + b.pair + '</td>'
                  + '<td data-label="Цель">' + escapeHtml(b.purpose) + '</td>'
                  + '<td data-label="Статус">' + statusBadge(b.status) + '</td>'
                  + '<td data-label="Причина">' + (escapeHtml(b.rejectReason) || '—') + '</td>'
                  + '</tr>';
              }).join('')}
        </tbody>
      </table>
    </section>
  `;

  document.getElementById('logout').onclick = function () { logout(); render(); };

  document.getElementById('booking-form').onsubmit = function (e) {
    e.preventDefault();
    var fd = new FormData(e.target);
    var res = createBooking({
      room: fd.get('room'),
      date: fd.get('date'),
      pair: fd.get('pair'),
      purpose: fd.get('purpose'),
    });
    if (!res.ok) {
      document.getElementById('booking-error').textContent = res.error;
      return;
    }
    render();
  };
}

function renderAdmin(root, user) {
  var all = getBookings().sort(function (a, b) { return b.createdAt - a.createdAt; });

  root.innerHTML = `
    <header>
      <span>${escapeHtml(user.fio)} — админ</span>
      <button id="logout">Выйти</button>
    </header>

    <section class="card">
      <h2>Все заявки</h2>
      <p class="error" id="admin-error"></p>
      <table class="bookings-table">
        <thead>
          <tr><th>Автор</th><th>Аудитория</th><th>Дата</th><th>Пара</th><th>Цель</th><th>Статус</th><th>Действия</th></tr>
        </thead>
        <tbody>
          ${all.length === 0
            ? '<tr><td colspan="7">Заявок пока нет</td></tr>'
            : all.map(function (b) {
                var author = findUserById(b.userId);
                var authorText = author
                  ? escapeHtml(author.fio) + '<br><small>' + escapeHtml(author.email) + '</small>'
                  : '—';
                var actions = b.status === 'new'
                  ? '<button data-approve="' + b.id + '">Подтвердить</button> '
                    + '<button data-reject="' + b.id + '">Отклонить</button>'
                  : '—';
                return '<tr>'
                  + '<td data-label="Автор">' + authorText + '</td>'
                  + '<td data-label="Аудитория">' + b.room + '</td>'
                  + '<td data-label="Дата">' + formatDate(b.date) + '</td>'
                  + '<td data-label="Пара">' + b.pair + '</td>'
                  + '<td data-label="Цель">' + escapeHtml(b.purpose) + '</td>'
                  + '<td data-label="Статус">' + statusBadge(b.status)
                    + (b.rejectReason ? '<br><small>' + escapeHtml(b.rejectReason) + '</small>' : '')
                    + '</td>'
                  + '<td data-label="Действия">' + actions + '</td>'
                  + '</tr>';
              }).join('')}
        </tbody>
      </table>
    </section>
  `;

  document.getElementById('logout').onclick = function () { logout(); render(); };

  root.querySelectorAll('[data-approve]').forEach(function (btn) {
    btn.onclick = function () {
      var res = approveBooking(btn.getAttribute('data-approve'));
      if (!res.ok) {
        document.getElementById('admin-error').textContent = res.error;
        return;
      }
      render();
    };
  });

  root.querySelectorAll('[data-reject]').forEach(function (btn) {
    btn.onclick = function () {
      var reason = prompt('Причина отказа:');
      if (reason === null) return;
      var res = rejectBooking(btn.getAttribute('data-reject'), reason);
      if (!res.ok) {
        document.getElementById('admin-error').textContent = res.error;
        return;
      }
      render();
    };
  });
}

/* ========== Старт ========== */
render();