// Refresh the GitHub contribution calendar used by the home heatmap.
// Usage: GITHUB_LOGIN=<login> GITHUB_TOKEN=<token> node scripts/fetch-github-contributions.mjs
// Without GITHUB_TOKEN it falls back to the public contributions API for local snapshots.
import fs from "node:fs/promises";

const login = process.env.GITHUB_LOGIN?.trim();
if (!login) {
  console.warn("fetch-github-contributions: GITHUB_LOGIN is not set, skipping");
  process.exit(0);
}

const token = process.env.GITHUB_TOKEN?.trim();
const output = "data/githubContributions.json";
const levelMap = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const normalizeDays = (days) =>
  days.map((day) => ({
    date: day.date,
    count: Math.max(0, Number(day.count) || 0),
    level: Math.max(0, Math.min(4, Number(day.level) || 0)),
  }));

const fetchFromGraphQL = async () => {
  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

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

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "ferro-site",
    },
    body: JSON.stringify({
      query,
      variables: {
        login,
        from: from.toISOString(),
        to: to.toISOString(),
      },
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

  return {
    total: calendar.totalContributions,
    days: normalizeDays(
      calendar.weeks.flatMap((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: levelMap[day.contributionLevel] ?? 0,
        })),
      ),
    ),
  };
};

const fetchFromPublicApi = async () => {
  const endpoint = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(login)}?y=last`;
  const response = await fetch(endpoint, { headers: { "User-Agent": "ferro-site" } });
  if (!response.ok) {
    throw new Error(`public contributions API ${response.status}: ${await response.text()}`);
  }

  const payload = await response.json();
  const days = normalizeDays(Array.isArray(payload.contributions) ? payload.contributions : []);
  return {
    total: payload.total?.lastYear ?? days.reduce((sum, day) => sum + day.count, 0),
    days,
  };
};

let data;
try {
  data = token ? await fetchFromGraphQL() : await fetchFromPublicApi();
} catch (error) {
  if (token) {
    console.warn(`GitHub GraphQL failed (${error.message}); trying public fallback`);
    try {
      data = await fetchFromPublicApi();
    } catch (fallbackError) {
      console.warn(`fetch-github-contributions: ${fallbackError.message}; keeping existing data`);
      process.exit(0);
    }
  } else {
    console.warn(`fetch-github-contributions: ${error.message}; keeping existing data`);
    process.exit(0);
  }
}

await fs.mkdir("data", { recursive: true });
await fs.writeFile(
  output,
  `${JSON.stringify({ login, total: data.total, days: data.days }, null, 2)}\n`,
);
console.log(`wrote ${output}: ${data.days.length} days, ${data.total} contributions`);
