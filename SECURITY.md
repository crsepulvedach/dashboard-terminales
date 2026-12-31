# Security Policy

## Reporting a vulnerability

This repository handles operational data and integrations (Jira / SharePoint). **Do not open public issues** for security findings.

Report suspected vulnerabilities or data exposure privately to the repository owner/maintainer (Cristian Sepulveda) through a private channel. Include:

- affected file/workflow and commit/branch
- reproduction steps or evidence
- impact (secrets exposure, PII/data leak, workflow abuse, etc.)

## Handling guidelines

- Rotate exposed credentials immediately (Jira API token, webhook secrets, GitHub secrets).
- Treat Jira issue data, assignee identities, and internal URLs as confidential/internal unless explicitly approved for publication.
- Do not paste secrets, tokens, or raw internal exports in issues, PRs, or logs.
