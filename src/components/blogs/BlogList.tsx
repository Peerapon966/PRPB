import { useState, useEffect, useMemo, useCallback } from "react";

import { TagFilter } from "@/components/blogs/TagFilter";
import { BlogItem } from "@/components/blogs/BlogItem";
import { Button } from "@/components/ui/button";

const BLOGS_PER_PAGE = Number(
  import.meta.env.PUBLIC_BLOG_ITEMS_PER_PAGE ?? 12,
);

export type BlogDetail = {
  title: string;
  description: string;
  author: string;
  publishDate: string;
  tags: string[];
  thumbnailSrc?: string;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
};

export type BlogItemProps = BlogDetail & {
  slug: string;
};

type FilterState = {
  page: number;
  searchText: string;
  selectedTags: string[];
  useAndLogic: boolean;
};

type BlogListProps = {
  initialBlogs: BlogItemProps[];
  tags: string[];
};

function parseFiltersFromUrl(validTags: string[]): FilterState {
  const params = new URLSearchParams(window.location.search);
  const rawPage = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const searchText = params.get("search") ?? "";
  const validTagSet = new Set(validTags);
  const selectedTags = [
    ...new Set(params.getAll("tag").filter((tag) => validTagSet.has(tag))),
  ];
  const useAndLogic = params.get("and") === "true";

  return { page, searchText, selectedTags, useAndLogic };
}

function buildUrlFromFilters(state: FilterState): string {
  const params = new URLSearchParams();
  for (const tag of state.selectedTags) {
    params.append("tag", tag);
  }
  const trimmedSearch = state.searchText.trim();
  if (trimmedSearch !== "") {
    params.set("search", trimmedSearch);
  }
  if (state.useAndLogic) {
    params.set("and", "true");
  }
  if (state.page > 1) {
    params.set("page", String(state.page));
  }
  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ""}`;
}

function filterBlogs(
  allBlogs: BlogItemProps[],
  { searchText, selectedTags, useAndLogic }: FilterState,
): BlogItemProps[] {
  const keyword = searchText.trim().toLowerCase();
  return allBlogs.filter((blog) => {
    const matchesSearch =
      keyword === "" || blog.title.toLowerCase().includes(keyword);
    const matchesTags =
      selectedTags.length === 0 ||
      (useAndLogic
        ? selectedTags.every((tag) => blog.tags.includes(tag))
        : selectedTags.some((tag) => blog.tags.includes(tag)));
    return matchesSearch && matchesTags;
  });
}

export function BlogList({ initialBlogs, tags }: BlogListProps) {
  const sortedBlogs = useMemo(
    () =>
      [...initialBlogs].sort((a, b) =>
        b.publishDate.localeCompare(a.publishDate),
      ),
    [initialBlogs],
  );

  // Draft values bound to the filter controls
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [draftSearch, setDraftSearch] = useState<string>("");
  const [draftUseAnd, setDraftUseAnd] = useState<boolean>(false);

  // Applied values that drive the rendered blog list and URL
  const [applied, setApplied] = useState<FilterState>({
    page: 1,
    searchText: "",
    selectedTags: [],
    useAndLogic: false,
  });

  const syncFromUrl = useCallback(() => {
    const fromUrl = parseFiltersFromUrl(tags);
    const matched = filterBlogs(sortedBlogs, fromUrl);
    const maxPage = Math.max(1, Math.ceil(matched.length / BLOGS_PER_PAGE));
    const normalized: FilterState = {
      ...fromUrl,
      page: Math.min(fromUrl.page, maxPage),
    };
    setDraftTags(normalized.selectedTags);
    setDraftSearch(normalized.searchText);
    setDraftUseAnd(normalized.useAndLogic);
    setApplied(normalized);
  }, [sortedBlogs, tags]);

  useEffect(() => {
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [syncFromUrl]);

  const filteredBlogs = useMemo(
    () => filterBlogs(sortedBlogs, applied),
    [sortedBlogs, applied],
  );

  const maxPage = Math.max(1, Math.ceil(filteredBlogs.length / BLOGS_PER_PAGE));
  const currentPage = Math.min(applied.page, maxPage);

  const paginatedBlogs = useMemo(() => {
    const offset = BLOGS_PER_PAGE * (currentPage - 1);
    return filteredBlogs.slice(offset, offset + BLOGS_PER_PAGE);
  }, [filteredBlogs, currentPage]);

  function commitFilters(nextState: FilterState) {
    const matched = filterBlogs(sortedBlogs, nextState);
    const nextMaxPage = Math.max(1, Math.ceil(matched.length / BLOGS_PER_PAGE));
    const normalized: FilterState = {
      ...nextState,
      page: Math.min(nextState.page, nextMaxPage),
    };

    setApplied(normalized);
    const nextUrl = buildUrlFromFilters(normalized);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.pushState({}, "", nextUrl);
    }
  }

  function handleApply() {
    commitFilters({
      page: 1,
      searchText: draftSearch,
      selectedTags: draftTags,
      useAndLogic: draftUseAnd,
    });
  }

  function handleClear() {
    const emptyState: FilterState = {
      page: 1,
      searchText: "",
      selectedTags: [],
      useAndLogic: false,
    };
    setDraftTags([]);
    setDraftSearch("");
    setDraftUseAnd(false);
    commitFilters(emptyState);
  }

  function handlePageChange(pageNo: number) {
    if (pageNo === currentPage) return;
    commitFilters({
      ...applied,
      page: pageNo,
    });
  }

  return (
    <div className="w-full min-w-[300px] max-w-[1440px] flex flex-col items-center mt-8">
      <TagFilter
        tags={tags}
        selectedTags={draftTags}
        onSelectedTagsChange={setDraftTags}
        searchText={draftSearch}
        onSearchTextChange={setDraftSearch}
        useAndLogic={draftUseAnd}
        onUseAndLogicChange={setDraftUseAnd}
        onApply={handleApply}
        onClear={handleClear}
      />
      <div
        className="w-full mt-8 px-4 grid gap-x-6 gap-y-6 justify-center"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        }}
      >
        {paginatedBlogs.map((blog, idx) => (
          <BlogItem key={blog.slug} {...blog} priority={idx < 3} />
        ))}
      </div>
      <div className="mt-8 mb-2 flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: maxPage }, (_, index) => index + 1).map(
          (pageNo) => (
            <Button
              key={pageNo}
              type="button"
              variant={pageNo === currentPage ? "default" : "outline"}
              onClick={() => handlePageChange(pageNo)}
            >
              {pageNo}
            </Button>
          ),
        )}
      </div>
    </div>
  );
}
