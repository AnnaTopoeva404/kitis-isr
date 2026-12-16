/* Шаг 06 · регистрация и вход. Контракт и правила — в README.md.
 * Помощники готовы, обработчики подключены — твоя работа: маска, валидация, хранилище. */

var USERS_KEY = 'kitis-de:users';
var SESSION_KEY = 'kitis-de:session';

/* --- готовые помощники --- */
function showError(name, msg) {
  var el = document.querySelector('[data-error-for="' + name + '"]');
  if (el) el.textContent = msg;
}
function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
}
function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; }
}
function saveUsers(list) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

var fio_Re = /^[А-ЯЁ][а-яё]+(?:\s[А-ЯЁ][а-яё]+){1,2}$/;
var phone_Re = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;
var email_Re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var password_Re = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

/* TODO 1 · маска телефона (input):
 * оставь только цифры (value.replace(/\D/g, '')), ведущие 7/8 отбрось,
 * собери '+7(' + первые3 + ')-' + следующие3 + '-' + следующие2 + '-' + последние2
 * по мере ввода (недостающие куски просто не добавляй). */


document.getElementById('phone').addEventListener('input', function () {
  var digits = this.value.replace(/\D/g, '');
  if (digits.length > 0 && (digits[0] === '7' || digits[0] === '8')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10); 
  var result = '+7(';
  if (digits.length > 0) {
    result += digits.slice(0, 3);
  }
  if (digits.length >= 4) {
    result += ')-' + digits.slice(3, 6);
  }
  if (digits.length >= 7) {
    result += '-' + digits.slice(6, 8);
  }
  if (digits.length >= 9) {
    result += '-' + digits.slice(8, 10);
  }
  this.value = result;
});






/* TODO 2 · регистрация:
 * - проверь ФИО (кириллица, 2–3 слова), телефон (полная маска), email, пароль (≥8, буквы+цифры),
 *   совпадение паролей; каждую ошибку — showError('имяполя', 'понятный текст');
 * - проверь, что email не занят (getUsers);
 * - если ошибок нет: добавь {fio, phone, email, password} в getUsers → saveUsers,
 *   покажи #reg-success («Готово! Теперь войди»), очисти форму.
 * Учебный прототип: пароль открыто. На шаге 9 узнаем, почему на сервере так нельзя. */
document.getElementById('reg-form').addEventListener('submit', function (e) {
  e.preventDefault();
  clearErrors(this);
  document.getElementById('reg-success').textContent = '';
 var fio = document.getElementById('fio').value.trim();
  var phone = document.getElementById('phone').value.trim();
  var email = document.getElementById('email').value.trim();
  var password = document.getElementById('password').value;
  var password2 = document.getElementById('password2').value;
  var hasError = false;

  var fio_Re = /^[А-ЯЁ][а-яё]+(?:\s[А-ЯЁ][а-яё]+){1,2}$/;
  if (!fio_Re.test(fio)) {
    showError('fio', 'ФИО должно быть 2–3 слова, кириллица, с заглавной буквы');
    hasError = true;
  }

  var phone_Re = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;  
  if (!phone_Re.test(phone)) {
    showError('phone', 'Телефон должен быть в формате +7(XXX)-XXX-XX-XX');
    hasError = true;
  } 
  var email_Re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email_Re.test(email)) {
    showError('email', 'Введите корректный e-mail');
    hasError = true;
  }
  if (email && getUsers().some(function (user) { return user.email === email; })) {
    showError('email', 'Этот e-mail уже занят');
    hasError = true;
  }
  var password_Re = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
  if (!password_Re.test(password)) {
    showError('password', 'Пароль должен быть не менее 8 символов, содержать буквы и цифры');
    hasError = true;
  }
  if (password !== password2) {
    showError('password2', 'Пароли не совпадают');
    hasError = true;
  } 

  var users = getUsers();
  if (!hasError) {
    users.push({ fio: fio, phone: phone, email: email, password: password });
    saveUsers(users);
    document.getElementById('reg-success').textContent = 'Готово! Теперь войди';
    this.reset();
  }
  

  // …
});

/* TODO 3 · вход:

 * - очисти #login-error;
 * - найди пользователя по email (getUsers), сверь пароль;
 * - неудача (нет email ИЛИ не тот пароль) → #login-error = 'Неверный e-mail или пароль' (одинаковая!);
 * - успех → localStorage[SESSION_KEY] = JSON.stringify({email: …}), сообщение об успехе. */
document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  document.getElementById('login-error').textContent = '';
  var email = document.getElementById('login-email').value.trim();
  var password = document.getElementById('login-password').value;
  var users = getUsers();
  var user = users.find(function (u) { return u.email === email; });
  if (!user || user.password !== password) {
    document.getElementById('login-error').textContent = 'Неверный e-mail или пароль';
  } else {
    localStorage[SESSION_KEY] = JSON.stringify({ email: email });
    document.getElementById('login-error').textContent = 'Вход выполнен успешно';
  }
  if (!user || user.password !== password) {
    document.getElementById('login-error').textContent = 'Неверный e-mail или пароль';
    return;
  }

localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email }));
document.getElementById('login-error').textContent = 'Вход выполнен успешно';

});
