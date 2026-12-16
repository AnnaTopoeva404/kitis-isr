/* ========== Ключи localStorage ========== */
var USERS_KEY = 'kitis-de:users';
var SESSION_KEY = 'kitis-de:session';
var BOOKINGS_KEY = 'kitis-de:bookings';

/* ========== Низкоуровневые помощники ========== */
function readJSON(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ========== Пользователи ========== */
function getUsers() {
  return readJSON(USERS_KEY, []);
}

function saveUsers(list) {
  writeJSON(USERS_KEY, list);
}

function findUserByEmail(email) {
  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === String(email).toLowerCase()) {
      return users[i];
    }
  }
  return null;
}

function findUserById(id) {
  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === id) return users[i];
  }
  return null;
}

/* ========== Заявки ========== */
function getBookings() {
  return readJSON(BOOKINGS_KEY, []);
}

function saveBookings(list) {
  writeJSON(BOOKINGS_KEY, list);
}