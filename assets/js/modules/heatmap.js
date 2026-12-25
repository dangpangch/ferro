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
  const yearSelect = root.querySelector("[data-heatmap-year]");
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
  const startOfWeek = (date) => addDays(date, -((date.getDay() + 6) % 7));
  const endOfWeek = (date) => addDays(startOfWeek(date), 6);

  const locale = document.documentElement.lang || undefined;
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: "short" });
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: "short" });

  const byDay = new Map();
  if (githubMode) {
    for (const day of rawEntries) {
      if (!day || typeof day !== "object") continue;
      const date = parseDate(day.date);
      if (!date) continue;
      const count = Math.max(0, Number(day.count) || 0);
      const level = Math.max(0, Math.min(4, Number(day.level) || (count ? 1 : 0)));
      byDay.set(dayKey(date), { count, level, posts: [] });
    }
  } else {
    for (const post of rawEntries) {
      if (!post || typeof post !== "object") continue;
      const date = parseDate(post.date);
      if (!date) continue;
      const key = dayKey(date);
      let day = byDay.get(key);
      if (!day) {
        day = { count: 0, level: 0, posts: [] };
        byDay.set(key, day);
      }
      day.posts.push(post);
      day.count = day.posts.length;
      day.level = Math.min(4, day.posts.length);
    }
  }

  const dayTemplate = root.dataset.heatmapDay || "%s · %d";
  const emptyTemplate = root.dataset.heatmapEmpty || "";
  const summaryTemplate = root.dataset.heatmapSummary || "%d";
  const today = startOfDay(new Date());
  const recentStart = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  const years = [...new Set([...byDay.keys()].map((key) => key.slice(0, 4)))]
    .filter((year) => /^\d{4}$/.test(year))
    .sort()
    .reverse();

  if (yearSelect) {
    for (const year of years) {
      if (yearSelect.querySelector(`option[value="${year}"]`)) continue;
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      yearSelect.append(option);
    }
  }

  let weeks = 0;

  const renderGrid = (range) => {
    const year = /^\d{4}$/.test(range) ? Number(range) : null;
    const viewStart = year ? new Date(year, 0, 1) : recentStart;
    const viewEnd = year ? new Date(year, 11, 31) : today;
    const visibleEnd = viewEnd > today ? today : viewEnd;
    const gridStart = startOfWeek(viewStart);
    const gridEnd = endOfWeek(viewEnd);
    const dayMs = 24 * 60 * 60 * 1000;
    weeks = Math.round((gridEnd - gridStart + dayMs) / (7 * dayMs));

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

      for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
        const date = addDays(weekStart, dayIndex);
        const cell = document.createElement("span");
        cell.className = "heatmap-cell";
        if (date < viewStart || date > visibleEnd) {
          cell.style.visibility = "hidden";
        } else {
          const dayData = byDay.get(dayKey(date));
          const count = dayData?.count || 0;
          if (count) cell.dataset.level = String(dayData.level || 1);
          const dayLabel = dayTemplate
            .replace("%s", dateFormatter.format(date))
            .replace("%d", String(count));
          if (githubMode) {
            cell.title = dayLabel;
          } else {
            const titles = (dayData?.posts || []).map((post) => post.title).join(" / ");
            cell.title = count ? `${dayLabel} — ${titles}` : dayLabel;
          }
        }
        gridFragment.append(cell);
      }
    }
    grid.replaceChildren(gridFragment);
    months.replaceChildren(monthsFragment);

    let visibleCount = 0;
    let earliest = null;
    let latest = null;
    for (const [key, day] of byDay) {
      const date = parseDate(key);
      if (!date || date < viewStart || date > visibleEnd) continue;
      visibleCount += day.count;
      if (day.count > 0) {
        if (!earliest || date < earliest) earliest = date;
        if (!latest || date > latest) latest = date;
      }
    }

    let summaryText = emptyTemplate;
    if (visibleCount) {
      summaryText = summaryTemplate
        .replace("%d", String(visibleCount))
        .replace("%s", dateFormatter.format(earliest))
        .replace("%s", dateFormatter.format(latest));
    }
    body.setAttribute("aria-label", summaryText || root.dataset.heatmapEmpty || "Post updates");
  };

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
    if (!availableWidth || !weeks) return;
    const flexGap = Number.parseFloat(getComputedStyle(layout).columnGap) || 0;
    const gridGap = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;
    const gridWidth = availableWidth - weekdays.offsetWidth - flexGap;
    const cellSize = (gridWidth - (weeks - 1) * gridGap) / weeks;
    root.style.setProperty(
      "--heatmap-cell",
      `${Math.max(7, Math.floor(cellSize * 100) / 100)}px`,
    );
  };

  const applyRange = (range) => {
    renderGrid(range);
    fitHeatmap();
    scroller.scrollLeft = 0;
  };

  if (yearSelect) {
    yearSelect.addEventListener("change", () => applyRange(yearSelect.value));
  }
  applyRange(yearSelect?.value || "recent");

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
}
