/* ========== Регулярки (из шага 6) ========== */
var fio_Re = /^[А-ЯЁ][а-яё]+(?:\s[А-ЯЁ][а-яё]+){1,2}$/;
var email_Re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var password_Re = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

/* ========== Текущий пользователь ========== */
function currentUser() {
  var raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    var session = JSON.parse(raw);
    if (!session || !session.email) return null;
    return findUserByEmail(session.email);
  } catch (e) {
    return null;
  }
}

/* ========== Регистрация ==========
 * Возвращает {ok: true, user} или {ok: false, errors: {field: msg}}
 * Ошибки по полям — чтобы форма могла показать их рядом с input.
 */
function register(data) {
  var errors = {};

  var fio = (data.fio || '').trim();
  var email = (data.email || '').trim();
  var password = data.password || '';
  var password2 = data.password2 || '';

  if (!fio_Re.test(fio)) {
    errors.fio = 'ФИО должно быть 2–3 слова, кириллица, с заглавной буквы';
  }
  if (!email_Re.test(email)) {
    errors.email = 'Введите корректный e-mail';
  } else if (findUserByEmail(email)) {
    errors.email = 'Этот e-mail уже занят';
  }
  if (!password_Re.test(password)) {
    errors.password = 'Пароль: не менее 8 символов, буквы и цифры';
  }
  if (password !== password2) {
    errors.password2 = 'Пароли не совпадают';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors: errors };
  }

  var user = {
    id: 'u_' + Date.now(),
    fio: fio,
    email: email,
    password: password,
    role: 'student', // по умолчанию; админа назначаем вручную через консоль
  };

  var users = getUsers();
  users.push(user);
  saveUsers(users);
  return { ok: true, user: user };
}

/* ========== Вход ========== */
function login(email, password) {
  var user = findUserByEmail(email);
  if (!user || user.password !== password) {
    return { ok: false, error: 'Неверный e-mail или пароль' };
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email }));
  return { ok: true, user: user };
}

/* ========== Выход ========== */
function logout() {
  localStorage.removeItem(SESSION_KEY);
}