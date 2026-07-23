# Security Policy

Fort RBAC Defender is a static, client-side educational web app — there is no
backend, no database, no accounts, and no server-side persistence. All state
lives in the browser (`localStorage`) or is rendered server-side purely for
SSR/SEO purposes. This significantly limits the realistic attack surface, but
a few things are still worth reporting responsibly:

- Cross-site scripting (XSS) via the "paste YAML" analyzer or anywhere
  user-supplied text is rendered
- Dependency vulnerabilities with a real exploit path in this app's usage
- Anything that would let one user's browser session affect another user's

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security reports. Instead,
use [GitHub's private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing/privately-reporting-a-security-vulnerability)
on this repository ("Security" tab → "Report a vulnerability"), or reach out
to the maintainer directly.

Please include:

- A description of the issue and its potential impact
- Steps to reproduce (a minimal repro is ideal)
- Any suggested fix, if you have one

We'll acknowledge reports within a few days and aim to follow up with a fix
or a clear explanation of scope/severity.

## Out of scope

This project intentionally does not model or evaluate live Kubernetes
clusters — it's a teaching tool that generates and analyzes RBAC YAML
locally. Findings about the *accuracy* of the risk model (missed or
incorrectly flagged RBAC patterns) are welcome, but should be filed as a
regular bug report, not a security report — see [CONTRIBUTING.md](CONTRIBUTING.md).
