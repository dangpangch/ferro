export function initHeatmap() {
  const root = document.querySelector("[data-heatmap]");
  if (!root) return;
  const dataNode = root.querySelector("[data-heatmap-data]");
  const grid = root.querySelector("[data-heatmap-grid]");
  const months = root.querySelector("[data-heatmap-months]");
  const weekdays = root.querySelector("[data-heatmap-weekdays]");
  const body = root.querySelector("[data-heatmap-body]");
  const scroller = root.querySelector("[data-heatmap-scroll]");
  const layout = root.querySelector("[data-heatmap-layout]");
  if (!dataNode || !grid || !months || !weekdays || !body || !scroller || !layout) return;

  const githubMode = root.dataset.heatmapSource === "github";

  let rawEntries = [];
  try {
    rawEntries = JSON.parse(dataNode.textContent || "[]");
  } catch {}
  if (!Array.isArray(rawEntries)) rawEntries = [];

  const parseDate = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  };
  const addDays = (date, days) => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
  };
  const dayKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const locale = document.documentElement.lang || undefined;
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: "short" });
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: "short" });

  const byDay = new Map();
  const posts = [];
  if (githubMode) {
    for (const day of rawEntries) {
      if (!day || typeof day !== "object") continue;
      const date = parseDate(day.date);
      if (!date) continue;
      const count = Math.max(0, Number(day.count) || 0);
      const level = Math.max(0, Math.min(4, Number(day.level) || (count ? 1 : 0)));
      byDay.set(dayKey(date), { count, level });
    }
  } else {
    for (const post of rawEntries) {
      if (!post || typeof post !== "object") continue;
      const date = parseDate(post.date);
      if (!date) continue;
      const key = dayKey(date);
      if (!byDay.has(key)) byDay.set(key, []);
      byDay.get(key).push(post);
      posts.push({ ...post, date });
    }
  }

  const dayTemplate = root.dataset.heatmapDay || "%s · %d";
  const emptyTemplate = root.dataset.heatmapEmpty || "";
  const summaryTemplate = root.dataset.heatmapSummary || "%d";
  const today = startOfDay(new Date());
  const weeks = Math.max(1, Number(root.dataset.heatmapWeeks) || 53);
  const todayWeekStart = addDays(today, -((today.getDay() + 6) % 7));
  const gridStart = addDays(todayWeekStart, -(weeks - 1) * 7);

  let earliest = null;
  let latest = null;
  let visibleCount = 0;
  if (githubMode) {
    for (const [key, day] of byDay) {
      const date = parseDate(key);
      if (!date || date < gridStart || date > today) continue;
      visibleCount += day.count;
      if (day.count > 0) {
        if (!earliest || date < earliest) earliest = date;
        if (!latest || date > latest) latest = date;
      }
    }
  } else {
    for (const post of posts) {
      if (post.date < gridStart || post.date > today) continue;
      visibleCount += 1;
      if (!earliest || post.date < earliest) earliest = post.date;
      if (!latest || post.date > latest) latest = post.date;
    }
  }

  const gridFragment = document.createDocumentFragment();
  const monthsFragment = document.createDocumentFragment();
  let previousMonth = -1;
  for (let week = 0; week < weeks; week++) {
    const weekStart = addDays(gridStart, week * 7);
    const monthLabel = document.createElement("span");
    if (weekStart.getMonth() !== previousMonth) {
      monthLabel.textContent = monthFormatter.format(weekStart);
      previousMonth = weekStart.getMonth();
    }
    monthsFragment.append(monthLabel);

    for (let day = 0; day < 7; day++) {
      const date = addDays(weekStart, day);
      const cell = document.createElement("span");
      cell.className = "heatmap-cell";
      if (date < gridStart || date > today) {
        cell.style.visibility = "hidden";
      } else if (githubMode) {
        const day = byDay.get(dayKey(date));
        const count = day?.count || 0;
        if (count) cell.dataset.level = String(day.level);
        cell.title = dayTemplate
          .replace("%s", dateFormatter.format(date))
          .replace("%d", String(count));
      } else {
        const dayPosts = byDay.get(dayKey(date)) || [];
        if (dayPosts.length) cell.dataset.level = String(Math.min(4, dayPosts.length));
        const dayLabel = dayTemplate
          .replace("%s", dateFormatter.format(date))
          .replace("%d", String(dayPosts.length));
        cell.title = dayPosts.length
          ? `${dayLabel} — ${dayPosts.map((post) => post.title).join(" / ")}`
          : dayLabel;
      }
      gridFragment.append(cell);
    }
  }
  grid.replaceChildren(gridFragment);
  months.replaceChildren(monthsFragment);

  const weekdayFragment = document.createDocumentFragment();
  const weekMonday = new Date(2024, 0, 1);
  for (let day = 0; day < 7; day++) {
    const label = document.createElement("span");
    if (day === 0 || day === 2 || day === 4) {
      label.textContent = weekdayFormatter.format(addDays(weekMonday, day));
    }
    weekdayFragment.append(label);
  }
  weekdays.replaceChildren(weekdayFragment);

  const fitHeatmap = () => {
    const availableWidth = scroller.clientWidth;
    if (!availableWidth) return;
    const flexGap = Number.parseFloat(getComputedStyle(layout).columnGap) || 0;
    const gridGap = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;
    const gridWidth = availableWidth - weekdays.offsetWidth - flexGap;
    const cellSize = (gridWidth - (weeks - 1) * gridGap) / weeks;
    root.style.setProperty(
      "--heatmap-cell",
      `${Math.max(7, Math.floor(cellSize * 100) / 100)}px`,
    );
  };

  fitHeatmap();
  if (document.fonts?.ready) document.fonts.ready.then(fitHeatmap);
  if (typeof ResizeObserver !== "undefined") {
    let fitFrame = 0;
    new ResizeObserver(() => {
      if (fitFrame) return;
      fitFrame = requestAnimationFrame(() => {
        fitFrame = 0;
        fitHeatmap();
      });
    }).observe(scroller);
  }

  let summaryText = emptyTemplate;
  if (visibleCount) {
    summaryText = summaryTemplate
      .replace("%d", String(visibleCount))
      .replace("%s", dateFormatter.format(earliest))
      .replace("%s", dateFormatter.format(latest));
  }
  body.setAttribute("aria-label", summaryText || root.dataset.heatmapEmpty || "Post updates");
}
