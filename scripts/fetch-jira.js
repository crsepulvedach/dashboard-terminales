const fs = require("fs");

const REQUIRED_ENV = ["JIRA_DOMAIN", "JIRA_EMAIL", "JIRA_TOKEN"];

function getRequiredEnv(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return String(value).trim();
}

function getConfig() {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name] || !String(process.env[name]).trim());
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  const rawDomain = getRequiredEnv("JIRA_DOMAIN");
  // Accept either "tdentel" or "tdentel.atlassian.net" or full https URL.
  const domain = rawDomain
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/\.atlassian\.net$/i, "");

  return {
    domain,
    email: getRequiredEnv("JIRA_EMAIL"),
    token: getRequiredEnv("JIRA_TOKEN"),
    projectKey: (process.env.JIRA_PROJECT_KEY || "BURC").trim(),
  };
}

function toSafeIssue(issue) {
  const fields = issue && issue.fields ? issue.fields : {};
  const assignee = fields.assignee
    ? {
        // Keep display name only when explicitly allowed; default is anonymized.
        displayName:
          process.env.INCLUDE_ASSIGNEE_NAMES === "true"
            ? fields.assignee.displayName || null
            : null,
      }
    : null;

  return {
    key: issue.key || null,
    fields: {
      summary: fields.summary || "",
      created: fields.created || null,
      resolutiondate: fields.resolutiondate || null,
      assignee,
      priority: fields.priority ? { name: fields.priority.name || null } : null,
      status: fields.status
        ? {
            name: fields.status.name || null,
            statusCategory: fields.status.statusCategory
              ? { name: fields.status.statusCategory.name || null }
              : null,
          }
        : null,
      labels: Array.isArray(fields.labels) ? fields.labels : [],
    },
  };
}

async function fetchAllIssues(config) {
  const auth = Buffer.from(`${config.email}:${config.token}`).toString("base64");
  const allIssues = [];
  let nextPageToken = null;
  let page = 1;
  const seenTokens = new Set();

  while (true) {
    const params = new URLSearchParams({
      jql: `project = ${config.projectKey} ORDER BY created DESC`,
      fields: "summary,status,assignee,priority,labels,created,resolutiondate",
      maxResults: "100",
    });
    if (nextPageToken) params.set("nextPageToken", nextPageToken);

    const url = `https://${config.domain}.atlassian.net/rest/api/3/search/jql?${params.toString()}`;
    console.log(`Reading page ${page}...`);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      // Do not echo response body (may contain sensitive details).
      throw new Error(`Jira request failed with status ${response.status}`);
    }

    const data = await response.json();
    const pageIssues = Array.isArray(data.issues) ? data.issues : [];
    console.log(`Page ${page}: ${pageIssues.length} issues`);
    allIssues.push(...pageIssues.map(toSafeIssue));

    if (data.isLast === true || !data.nextPageToken) {
      break;
    }
    if (seenTokens.has(data.nextPageToken)) {
      console.warn("Repeated pagination token received. Stopping to avoid loop.");
      break;
    }

    seenTokens.add(data.nextPageToken);
    nextPageToken = data.nextPageToken;
    page += 1;
  }

  return allIssues;
}

(async () => {
  try {
    const config = getConfig();
    const issues = await fetchAllIssues(config);

    const output = {
      lastUpdate: new Date().toISOString(),
      totalIssues: issues.length,
      projectKey: config.projectKey,
      issues,
    };

    fs.writeFileSync("data.json", JSON.stringify(output, null, 2));
    console.log(`Extraction completed: ${issues.length} issues`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`Extraction failed: ${message}`);
    process.exit(1);
  }
})();
