import { it, expect, describe } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { ALLOWED_TAGS } from "@/lib/tags";

const BLOG_CONTENT_DIR = path.join(process.cwd(), "src/content/blog");
const mdxFiles = readdirSync(BLOG_CONTENT_DIR)
  .filter((file) => file.endsWith(".mdx"))
  .sort();

type ParsedFrontmatter = {
  title?: string;
  description?: string;
  author?: string;
  publishDate?: string;
  tags: string[];
  thumbnail?: string;
};

function parseFrontmatter(content: string): {
  frontmatter: ParsedFrontmatter;
  body: string;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error("Missing YAML frontmatter block");
  }

  const [, rawYaml, body] = match;
  const frontmatter: ParsedFrontmatter = { tags: [] };
  let inTagsList = false;

  for (const rawLine of rawYaml.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    if (inTagsList && line.startsWith("- ")) {
      frontmatter.tags.push(line.slice(2).trim().replace(/^["']|["']$/g, ""));
      continue;
    }

    inTagsList = false;
    const kvMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (!kvMatch) continue;

    const [, key, rawValue] = kvMatch;
    const value = rawValue.trim().replace(/^["']|["']$/g, "");

    if (key === "tags") {
      if (rawValue.trim().startsWith("[")) {
        frontmatter.tags = rawValue
          .trim()
          .slice(1, -1)
          .split(",")
          .map((item) => item.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean);
      } else {
        inTagsList = true;
      }
    } else if (
      key === "title" ||
      key === "description" ||
      key === "author" ||
      key === "publishDate" ||
      key === "thumbnail"
    ) {
      frontmatter[key] = value;
    }
  }

  return { frontmatter, body };
}

describe("blog content collection", () => {
  it("has at least one blog post", () => {
    expect(mdxFiles.length).toBeGreaterThan(0);
  });

  mdxFiles.forEach((fileName) => {
    const filePath = path.join(BLOG_CONTENT_DIR, fileName);
    const slug = fileName.replace(/\.mdx$/, "");
    const raw = readFileSync(filePath, "utf-8");
    const { frontmatter, body } = parseFrontmatter(raw);

    describe(fileName, () => {
      it("has valid required frontmatter fields", () => {
        expect(frontmatter.title).toBeTruthy();
        expect(frontmatter.description).toBeTruthy();
        expect(frontmatter.author).toBeTruthy();
        expect(frontmatter.publishDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(frontmatter.tags.length).toBeGreaterThan(0);
      });

      it("uses only defined ALLOWED_TAGS", () => {
        expect([...ALLOWED_TAGS]).toEqual(
          expect.arrayContaining(frontmatter.tags),
        );
      });

      it("references an existing thumbnail if specified", () => {
        if (!frontmatter.thumbnail) return;
        const resolvedThumb = path.resolve(
          BLOG_CONTENT_DIR,
          frontmatter.thumbnail,
        );
        expect(existsSync(resolvedThumb)).toBe(true);
      });

      it("references only existing <Image> assets", () => {
        const imageMatches = [...body.matchAll(/<Image\b[^>]*filename="([^"]+)"/g)];
        for (const match of imageMatches) {
          const filename = match[1];
          const assetPath = path.join(
            process.cwd(),
            "src/assets/blog",
            slug,
            filename,
          );
          expect(existsSync(assetPath), `Missing asset: ${assetPath}`).toBe(
            true,
          );
        }
      });
    });
  });
});
