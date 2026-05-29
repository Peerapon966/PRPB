# PRPB (prpblog.com)

Welcome to the source code for [prpblog.com](https://prpblog.com). This document serves as a quick reference for the project architecture, content workflow, and setup.

## Architecture & Tech Stack

The project is a fully static site organized into two main parts:

1. **Frontend (Web)**
   - Framework: Astro 5 for static site generation (`@astrojs/mdx`, `@astrojs/sitemap`).
   - Components: Native `.astro` components for layout/navigation/blog UI, with React (`@astrojs/react`) for interactive filtering on `/blogs`.
   - Styling: Tailwind CSS.
   - Content & Assets: Astro Content Collections (`src/content/blog/*.mdx`) with schema validation in `src/content.config.ts`, and `astro:assets` for automatic WebP/responsive image optimization.
   - Hosting: AWS S3 + CloudFront (managed via Terraform).

2. **Infrastructure & CI/CD**
   - IaC: Terraform (`terraform/` directory).
   - Pipelines: GitHub Actions (`.github/workflows/test.yaml`, `.github/workflows/deploy.yaml`).

## Environments

The project utilizes four environments:
- **Local**: Docker (`node:24`) or local Node.js dev server.
- **Dev**: AWS S3 + CloudFront (deployed locally via `scripts/deploy-dev.sh`).
- **Staging**: AWS S3 + CloudFront (deployed via GitHub Actions on merge to `main` or manual dispatch).
- **Prod**: AWS S3 + CloudFront at `prpblog.com` (deployed via GitHub Actions manual dispatch).

## Getting Started

### Prerequisites
- Node.js 24+ (or Docker & Docker Compose)
- Terraform & AWS CLI (only required for infrastructure/deployments)

### Local Development

1. **Environment Variables** (optional): Create `.env.local` in the project root if you want to override defaults:
   ```env
   PUBLIC_BLOG_ITEMS_PER_PAGE=12
   ```
2. **Start Frontend**:
   - Using Docker:
     ```sh
     docker compose up -d
     ```
     Starts the Astro dev server inside a `node:24` container using `.env.local`. Stop it with `docker compose down`.
   - Using Node natively:
     ```sh
     npm install
     npm run dev
     ```
3. The site will be running at http://localhost:43210.

## Content Management (Blogs, Tags & Assets)

Blog posts are managed with **Astro Content Collections** and validated at both test time and build time.

- **Location**: Add new `.mdx` files to `src/content/blog/<post-slug>.mdx` with frontmatter:
  ```mdx
  ---
  title: "Post Title"
  description: "Short summary of the post"
  author: "Peerapon Boonkaweenapanon"
  publishDate: "2026-04-24"
  tags:
    - AWS
    - S3
  thumbnail: "../../assets/blog/<post-slug>/thumbnail.png"
  ---
  import CodeBlock from "@/components/blog/CodeBlock.astro";
  import Image from "@/components/blog/Image.astro";
  import Link from "@/components/blog/Link.astro";
  ```
- **Assets**: Place post images in `src/assets/blog/<post-slug>/` and render them in MDX with `<Image filename="01.png" altText="..." />`. Astro automatically optimizes them into responsive WebP images during build.
- **Code Blocks**: Wrap fenced code blocks in `<CodeBlock>` (or `<CodeBlock foldable summary="...">` for collapsible sections).
- **Tags Validation**: Allowed tags are defined in `src/lib/tags.ts` (`ALLOWED_TAGS`). To introduce a new tag, add it there first—both the Content Collection schema (`src/content.config.ts`) and unit tests (`tests/unit/blog.test.ts`) will fail if an undefined tag or missing image asset is referenced.

## Testing & Linting

- **Lint (ESLint)**:
  ```sh
  npm run lint
  ```
- **Unit Tests (Vitest)**:
  ```sh
  npm run test:unit
  ```
  Validates every blog post's required frontmatter, `ALLOWED_TAGS` membership, thumbnail path, and referenced `<Image>` assets.
- **E2E Tests (Playwright)**:
  ```sh
  npm run test:e2e
  ```
  Covers navigation, responsive header & theme toggle, `/blogs` filtering & URL sync, code blocks, and TOC drawer behavior.

## Infrastructure & Deployment

### Terraform Management
Infrastructure is defined in `terraform/`:
- Backend state configs: `terraform/init/backend-dev.hcl`, `backend-staging.hcl`, `backend-prod.hcl`.
- Environment variables: `terraform/tfvars/`.

### Deployments
Staging and production deployments are handled by GitHub Actions (`.github/workflows/deploy.yaml`). You can also deploy manually to the `dev` environment locally:

Local development
```sh
supabase start
docker compose up -d
```

deploy to dev env
```sh
# Build and sync static site to the dev S3 bucket + invalidate CloudFront
npm run deploy

# Also run terraform apply (with optional auto-approve)
npm run deploy -- --deploy-terraform --auto-approve-terraform
```

## Key Directories

- `.github/`: CI/CD workflows (`test.yaml`, `deploy.yaml`) and composite deploy action.
- `src/content/blog/`: MDX blog posts (Content Collection).
- `src/assets/blog/`: Source blog images optimized by `astro:assets`.
- `src/components/`: Astro and React UI components (`header/`, `footer/`, `blog/`, `blogs/`, `ui/`).
- `src/layouts/`: Base and blog page layouts (`Layout.astro`, `BlogLayout.astro`).
- `src/pages/`: Astro routes (`index.astro`, `about.astro`, `blogs.astro`, `blog/[slug].astro`).
- `src/lib/`: Shared utilities and `ALLOWED_TAGS` registry.
- `terraform/`: AWS infrastructure code (S3, CloudFront, ACM, Route 53).
- `scripts/`: Local deployment script (`deploy-dev.sh`).
- `tests/`: Vitest unit tests (`tests/unit/`) and Playwright E2E tests (`tests/e2e/`).
