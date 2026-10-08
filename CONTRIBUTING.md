# Contributing to Applin

Thank you for your interest in contributing to Applin! We welcome bug reports, feature suggestions, and pull requests.

## Development Workflow

1. **Fork or Clone the repository:**
   ```bash
   git clone https://github.com/genildoburgos/applin.git
   cd applin
   ```

2. **Install dependencies:**
   ```bash
   npm ci
   ```

3. **Configure environment:**
   Copy `.env.example` to `.env` and fill in necessary keys for local development:
   ```bash
   cp .env.example .env
   ```

4. **Run the local development server:**
   ```bash
   npm run dev
   ```

## Commit Conventions & Automated Releases

This repository uses **Conventional Commits** to automate semantic versioning and release notes:

| Prefix | SemVer Bump | Description |
|---|---|---|
| `feat:` | Minor (`0.X.0`) | New feature or capability |
| `fix:` | Patch (`0.0.X`) | Bug fix |
| `perf:` | Patch (`0.0.X`) | Performance improvement |
| `docs:` | Patch (`0.0.X`) | Documentation updates |
| `refactor:` | Patch (`0.0.X`) | Code refactoring without behavior change |
| `chore:` | Patch (`0.0.X`) | Routine maintenance or tool updates |
| `BREAKING CHANGE:` | Major (`X.0.0`) | Breaking API or behavior change |

Example:
```bash
git commit -m "feat(seo): add automated breadcrumbs for blog satellites"
```

## Quality Checklist Before Pull Requests

Always run local validation before pushing your branch:

```bash
npm run typecheck       # Verify TypeScript types
npm run lint            # Run ESLint rules
npm test                # Run Vitest test suites
npm run blog:validate   # Validate blog articles and metadata integrity
npm run validate:links  # Ensure all internal links are valid
```
