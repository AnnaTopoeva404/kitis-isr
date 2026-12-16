var ROOMS = ['104', '105', '201', '403', '109м'];
var PAIRS = [1, 2, 3, 4, 5, 6];


function createBooking(data) {
  var user = currentUser();
  if (!user) return { ok: false, error: 'Не авторизован' };

  var room = data.room;
  var date = data.date;
  var pair = Number(data.pair);
  var purpose = (data.purpose || '').trim();

  if (ROOMS.indexOf(room) === -1) return { ok: false, error: 'Некорректная аудитория' };
  if (!date) return { ok: false, error: 'Укажите дату' };
  if (PAIRS.indexOf(pair) === -1) return { ok: false, error: 'Некорректная пара' };
  if (!purpose) return { ok: false, error: 'Укажите цель' };

  // Дата не в прошлом
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var chosen = new Date(date + 'T00:00:00');
  if (isNaN(chosen.getTime())) return { ok: false, error: 'Некорректная дата' };
  if (chosen < today) return { ok: false, error: 'Дата не может быть в прошлом' };

  var booking = {
    id: 'b_' + Date.now(),
    userId: user.id,
    room: room,
    date: date,
    pair: pair,
    purpose: purpose,
    status: 'new',
    rejectReason: '',
    createdAt: Date.now(),
  };

  var list = getBookings();
  list.push(booking);
  saveBookings(list);
  return { ok: true, booking: booking };
}


function myBookings() {
  var user = currentUser();
  if (!user) return [];
  return getBookings().filter(function (b) { return b.userId === user.id; });
}


function findConflict(room, date, pair, excludeId) {
  var list = getBookings();
  for (var i = 0; i < list.length; i++) {
    var b = list[i];
    if (b.id === excludeId) continue;
    if (b.status !== 'approved') continue;
    if (b.room === room && b.date === date && b.pair === Number(pair)) {
      return b;
    }
  }
  return null;
}


function approveBooking(id) {
  var list = getBookings();
  var booking = null;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) { booking = list[i]; break; }
  }
  if (!booking) return { ok: false, error: 'Заявка не найдена' };
  if (booking.status !== 'new') return { ok: false, error: 'Статус уже конечный' };

  var conflict = findConflict(booking.room, booking.date, booking.pair, id);
  if (conflict) {
    var d = new Date(booking.date + 'T00:00:00').toLocaleDateString('ru-RU');
    return {
      ok: false,
      error: booking.room + ' уже занята на ' + d + ', ' + booking.pair + ' пара',
    };
  }

  booking.status = 'approved';
  saveBookings(list);
  return { ok: true };
}


function rejectBooking(id, reason) {
  var list = getBookings();
  var booking = null;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) { booking = list[i]; break; }
  }
  if (!booking) return { ok: false, error: 'Заявка не найдена' };
  if (booking.status !== 'new') return { ok: false, error: 'Статус уже конечный' };
  if (!reason || !reason.trim()) return { ok: false, error: 'Укажите причину отказа' };

  booking.status = 'rejected';
  booking.rejectReason = reason.trim();
  saveBookings(list);
  return { ok: true };
}