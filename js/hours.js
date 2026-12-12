// Small parser for OpenStreetMap opening_hours (the common subset used in Riyadh data).
// Handles: 24/7 · "Mo-Su 12:00-02:00" · day lists/ranges (wrapping, e.g. Sa-We) · several rules with ";" or ", Fr ..."
// · multiple time ranges · past-midnight closing · "off"/"closed". Anything fancier returns null (= unknown).
window.Hours = (() => {
  const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const cache = new Map();

  function parseTime(s) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
    if (!m) return null;
    const h = +m[1], mi = +m[2];
    if (h > 48 || mi > 59) return null;
    return h * 60 + mi;
  }
  function parseDays(sel) {
    const out = new Set();
    for (const tok of sel.split(',').map(s => s.trim()).filter(Boolean)) {
      if (tok === 'PH' || tok === 'SH') continue;
      const r = /^(Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su))?$/.exec(tok);
      if (!r) return null;
      const a = DAYS.indexOf(r[1]), b = r[2] ? DAYS.indexOf(r[2]) : a;
      for (let i = a; ; i = (i + 1) % 7) { out.add(i); if (i === b) break; }
    }
    return out;
  }
  function parse(str) {
    if (!str) return null;
    if (cache.has(str)) return cache.get(str);
    let res = null;
    try { res = doParse(str.trim()); } catch { res = null; }
    cache.set(str, res);
    return res;
  }
  function doParse(s) {
    if (/^24\/7$/.test(s)) return { always: true };
    const week = Array.from({ length: 7 }, () => null); // null = not mentioned
    const rules = s.split(/\s*(?:;|\|\|)\s*|,\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)\b)/).filter(Boolean);
    let any = false;
    for (const rule of rules) {
      const m = /^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)?\s*(.*)$/.exec(rule.trim());
      if (!m) return null;
      const daySel = (m[1] || '').trim().replace(/,$/, '');
      const timePart = (m[2] || '').trim().replace(/"[^"]*"/g, '').trim();
      let days;
      if (daySel) { days = parseDays(daySel); if (!days) return null; if (!days.size) continue; }
      else days = new Set([0, 1, 2, 3, 4, 5, 6]);
      let intervals;
      if (/^(off|closed)$/i.test(timePart)) intervals = [];
      else {
        intervals = [];
        for (const part of timePart.split(',').map(x => x.trim()).filter(Boolean)) {
          let p = part.replace(/\+$/, '-24:00').replace(/^sunrise/, '06:00').replace(/sunset$/, '18:00');
          const r = /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(p);
          if (!r) return null;
          let a = parseTime(r[1]), b = parseTime(r[2]);
          if (a == null || b == null) return null;
          if (b <= a) b += 1440;          // closes after midnight
          intervals.push([a, b]);
        }
        if (!intervals.length) return null;
      }
      for (const d of days) week[d] = intervals.map(x => x.slice());
      any = true;
    }
    if (!any) return null;
    return { week: week.map(w => w || []) };
  }

  // Current day (0=Mon) and minute in Riyadh, whatever the phone's timezone.
  function riyadhNow(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const g = t => parts.find(p => p.type === t).value;
    const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(g('weekday'));
    return { day, min: (+g('hour') % 24) * 60 + +g('minute') };
  }

  // { open:true, closes:minutes|null } or { open:false, opensDay, opensMin } or null when unknown
  function status(parsed, now = riyadhNow()) {
    if (!parsed) return null;
    if (parsed.always) return { open: true, closes: null, always: true };
    const { day, min } = now;
    for (const [a, b] of parsed.week[day]) if (min >= a && min < b) return { open: true, closes: b % 1440 };
    const y = (day + 6) % 7;
    for (const [a, b] of parsed.week[y]) if (b > 1440 && min + 1440 >= a && min + 1440 < b) return { open: true, closes: b - 1440 };
    for (let k = 0; k < 7; k++) {
      const d = (day + k) % 7;
      const starts = parsed.week[d].map(x => x[0]).filter(a => k > 0 || a > min).sort((p, q) => p - q);
      if (starts.length) return { open: false, opensDay: k, opensMin: starts[0] };
    }
    return { open: false, never: true };
  }
  // Open at or past midnight on at least one day
  function isLate(parsed) {
    if (!parsed) return false;
    if (parsed.always) return true;
    return parsed.week.some(w => w.some(([, b]) => b > 1440));
  }
  return { parse, status, isLate, riyadhNow, DAYS };
})();
