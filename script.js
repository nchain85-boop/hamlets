// Minutes after midnight, 0 = Sunday. [] = closed.
const WEEK = [510, 990];
const HOURS = { 0: [], 1: [WEEK], 2: [WEEK], 3: [WEEK], 4: [WEEK], 5: [WEEK], 6: [[510, 780]] };
// Dates that differ from the normal week. null = not known, so ask people to ring.
const DATES = {
  '2026-12-22': [[510, 1020]], '2026-12-23': [[420, 1020]], '2026-12-24': [[420, 780]],
  '2026-12-25': null, '2026-12-26': null, '2026-12-28': null, '2027-01-01': null
};
const ZONE = 'Europe/London';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const RING = 'ring to check holiday hours';

function clock(m) {
  const h = Math.floor(m / 60), min = m % 60;
  return (h % 12 || 12) + (min ? '.' + String(min).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm');
}

// Shop-local date, weekday and minutes, whatever the visitor's time zone.
function local(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(date).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, now: +p.hour * 60 + +p.minute };
}

function dayAhead(t, i) {
  const u = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
  const iso = u.toISOString().slice(0, 10), day = u.getUTCDay();
  return { iso, day, hours: iso in DATES ? DATES[iso] : HOURS[day] };
}

function openStatus(date = new Date()) {
  const t = local(date), today = dayAhead(t, 0);
  const current = today.hours && today.hours.find(([a, b]) => t.now >= a && t.now < b);
  if (current) return { open: true, text: 'Open now until ' + clock(current[1]) };
  for (let i = 0; i <= 7; i++) {
    const d = dayAhead(t, i);
    if (d.hours === null) return { open: false, text: i === 0 ? 'Please ' + RING : 'Closed now, ' + RING };
    const next = d.hours.find(([a]) => i > 0 || a > t.now);
    if (next) return { open: false, text: 'Closed now, opens ' + (i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[d.day]) + ' at ' + clock(next[0]) };
  }
  return { open: false, text: 'Closed' };
}

function paint() {
  const s = openStatus(), today = dayAhead(local(new Date()), 0);
  document.getElementById('status').textContent = s.text;
  document.querySelector('.status').classList.toggle('open', s.open);
  if (today.iso > '2026-12-24') document.getElementById('xmas').hidden = true;
  document.querySelectorAll('tr.today').forEach(r => r.classList.remove('today'));
  const row = document.querySelector(today.iso in DATES ? `[data-date="${today.iso}"]` : `[data-day="${today.day}"]`);
  if (row) row.classList.add('today');
}
paint();
setInterval(paint, 60000);
document.documentElement.classList.add('ready');
