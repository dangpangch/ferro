// Refresh the GitHub heatmap data used by the home page.
// Usage (user contributions): GITHUB_LOGIN=<login> [GITHUB_TOKEN=<token>] node scripts/fetch-github-contributions.mjs
// Usage (repository commits): GITHUB_REPO=<owner>/<repo> [GITHUB_TOKEN=<token>] node scripts/fetch-github-contributions.mjs
// GITHUB_YEARS selects calendar years: "all", or a comma-separated list such as 2024,2025,2026.
// Without GITHUB_YEARS the last three calendar years are fetched.
import fs from "node:fs/promises";

const login = process.env.GITHUB_LOGIN?.trim();
const repo = process.env.GITHUB_REPO?.trim();
const token = process.env.GITHUB_TOKEN?.trim();
if (!login && !repo) {
  console.warn("fetch-github-contributions: set GITHUB_LOGIN or GITHUB_REPO, skipping");
  process.exit(0);
}
if (login && repo) {
  console.warn("fetch-github-contributions: both GITHUB_LOGIN and GITHUB_REPO are set; using GITHUB_REPO");
}

const output = "data/githubContributions.json";
const currentYear = new Date().getFullYear();
const DEFAULT_YEAR_COUNT = 3;
const levelMap = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};
const authHeaders = {
  "User-Agent": "ferro-site",
  ...(token ? { Authorization: `bearer ${token}` } : {}),
};

const fetchJson = async (url) => {
  const response = await fetch(url, { headers: authHeaders });
  if (!response.ok) {
    throw new Error(`${url} ${response.status}: ${await response.text()}`);
  }
  return response.json();
};

const normalizeDays = (days) =>
  days.map((day) => ({
    date: day.date,
    count: Math.max(0, Number(day.count) || 0),
    level: Math.max(0, Math.min(4, Number(day.level) || 0)),
  }));

const mergeDays = (days, years) => {
  const byDate = new Map();
  const allowed = new Set(years.map(String));
  for (const day of days) {
    if (!day || typeof day !== "object") continue;
    if (!allowed.has(String(day.date || "").slice(0, 4))) continue;
    byDate.set(day.date, day);
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
};

const resolveYears = async () => {
  const requested = process.env.GITHUB_YEARS?.trim();
  if (requested && requested.toLowerCase() !== "all") {
    const years = [
      ...new Set(
        requested
          .split(",")
          .map((value) => Number(value.trim()))
          .filter((year) => Number.isInteger(year) && year >= 2008 && year <= currentYear),
      ),
    ].sort((a, b) => a - b);
    if (!years.length) throw new Error(`GITHUB_YEARS has no valid years: ${requested}`);
    return years;
  }
  if (requested?.toLowerCase() === "all") {
    const created = repo
      ? (await fetchJson(`https://api.github.com/repos/${repo}`)).created_at
      : (
          await fetchJson(`https://api.github.com/users/${encodeURIComponent(login)}`)
        ).created_at;
    const startYear = Math.max(2008, Number(String(created || "").slice(0, 4)) || currentYear);
    return Array.from({ length: currentYear - startYear + 1 }, (_, index) => startYear + index);
  }
  return Array.from(
    { length: DEFAULT_YEAR_COUNT },
    (_, index) => currentYear - DEFAULT_YEAR_COUNT + 1 + index,
  );
};

const fetchFromGraphQL = async (years) => {
  const query = `query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }`;
  const days = [];
  for (const year of years) {
    const from = new Date(Date.UTC(year, 0, 1)).toISOString();
    const to =
      year === currentYear
        ? new Date().toISOString()
        : new Date(Date.UTC(year, 11, 31, 23, 59, 59)).toISOString();
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...authHeaders,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { login, from, to },
      }),
    });
    if (!response.ok) {
      throw new Error(`GitHub GraphQL ${response.status}: ${await response.text()}`);
    }
    const payload = await response.json();
    if (payload.errors?.length) {
      throw new Error(payload.errors.map((error) => error.message).join("; "));
    }
    const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) throw new Error("GitHub GraphQL returned no contribution calendar");
    days.push(
      ...calendar.weeks.flatMap((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: levelMap[day.contributionLevel] ?? 0,
        })),
      ),
    );
  }
  return { days: mergeDays(normalizeDays(days), years) };
};

const fetchFromPublicApi = async (years) => {
  const days = [];
  for (const year of years) {
    const endpoint = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(login)}?y=${year}`;
    const response = await fetch(endpoint, { headers: { "User-Agent": "ferro-site" } });
    if (!response.ok) {
      throw new Error(`public contributions API ${response.status}: ${await response.text()}`);
    }
    const payload = await response.json();
    days.push(...normalizeDays(Array.isArray(payload.contributions) ? payload.contributions : []));
  }
  return { days: mergeDays(days, years) };
};

const fetchRepoCommits = async (years) => {
  const counts = new Map();
  const yearSet = new Set(years.map(String));
  for (const year of years) {
    const since = new Date(Date.UTC(year, 0, 1)).toISOString();
    const until =
      year === currentYear
        ? new Date().toISOString()
        : new Date(Date.UTC(year, 11, 31, 23, 59, 59)).toISOString();
    for (let page = 1; ; page += 1) {
      const url = `https://api.github.com/repos/${repo}/commits?since=${encodeURIComponent(since)}&until=${encodeURIComponent(until)}&per_page=100&page=${page}`;
      const items = await fetchJson(url);
      if (!Array.isArray(items)) throw new Error("GitHub commits API returned an unexpected payload");
      for (const item of items) {
        const date = item?.commit?.author?.date || item?.commit?.committer?.date;
        if (!date) continue;
        const key = String(date).slice(0, 10);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      if (items.length < 100) break;
    }
  }

  const positive = [...counts]
    .filter(([date, count]) => count > 0 && yearSet.has(date.slice(0, 4)))
    .map(([, count]) => count)
    .sort((a, b) => a - b);
  const quantile = (fraction) =>
    positive.length
      ? positive[Math.min(positive.length - 1, Math.floor((positive.length - 1) * fraction))]
      : 0;
  const thresholds = [quantile(0.25), quantile(0.5), quantile(0.75)];
  const levelOf = (count) =>
    count <= 0 ? 0 : 1 + thresholds.filter((threshold) => count > threshold).length;

  const today = new Date().toISOString().slice(0, 10);
  const days = [];
  for (const year of years) {
    const cursor = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year, 11, 31));
    while (cursor <= end) {
      const date = cursor.toISOString().slice(0, 10);
      if (date > today) break;
      const count = counts.get(date) || 0;
      days.push({ date, count, level: levelOf(count) });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  }
  return { days };
};

let data;
try {
  const years = await resolveYears();
  if (repo) {
    data = await fetchRepoCommits(years);
  } else if (token) {
    try {
      data = await fetchFromGraphQL(years);
    } catch (error) {
      console.warn(`GitHub GraphQL failed (${error.message}); trying public fallback`);
      data = await fetchFromPublicApi(years);
    }
  } else {
    data = await fetchFromPublicApi(years);
  }
} catch (error) {
  console.warn(`fetch-github-contributions: ${error.message}; keeping existing data`);
  process.exit(0);
}

const days = data.days;
const total = days.reduce((sum, day) => sum + day.count, 0);
await fs.mkdir("data", { recursive: true });
await fs.writeFile(
  output,
  `${JSON.stringify({ ...(repo ? { repo } : { login }), total, days }, null, 2)}\n`,
);
console.log(
  `wrote ${output}: ${days.length} days, ${total} ${repo ? "commits" : "contributions"}`,
);
