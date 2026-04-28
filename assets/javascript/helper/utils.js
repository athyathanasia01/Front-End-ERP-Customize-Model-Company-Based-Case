function formatDateToYMD(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
}

function isWeekend(date) {
  const day = new Date(date).getDay();
  return day === 0 || day === 6; // Minggu (0), Sabtu (6)
}

export function getAllWeekends(year, month = null) {
  const weekends = [];
  const months = month ? [month] : Array.from({ length: 12 }, (_, i) => i + 1);
  for (const m of months) {
    let d = new Date(`${year}-${String(m).padStart(2, "0")}-01`);
    while (d.getMonth() + 1 === m) {
      if (isWeekend(d)) weekends.push(formatDateToYMD(d));
      d.setDate(d.getDate() + 1);
    }
  }
  return weekends;
}

export function getAllTotalDays(year, month = null) {
  if (month) return new Date(year, month, 0).getDate();
  let total = 0;
  for (let m = 1; m <= 12; m++) total += getAllTotalDays(year, m);
  return total;
}

export function formatRoundedNumber(num) {
  return Math.round(num / 1000) * 1000;
}

const holidayCache = {};

export async function getHolidays(year) {
  if (holidayCache[year]) return holidayCache[year];
  const api = `https://calendarific.com/api/v2/holidays?api_key=ToGCg9p7nWZvMbOAQPpk2iEdkXXWSFGm&country=ID&year=${year}`;
  const res = await fetch(api);
  const data = await res.json();
  holidayCache[year] = data.response.holidays;
  return holidayCache[year];
}
