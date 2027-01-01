import { useState, useEffect, useMemo, useRef, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type TagFilterProps = {
  tags: string[];
  selectedTags: string[];
  onSelectedTagsChange: (nextTags: string[]) => void;
  searchText: string;
  onSearchTextChange: (nextSearch: string) => void;
  useAndLogic: boolean;
  onUseAndLogicChange: (nextUseAnd: boolean) => void;
  onApply: () => void;
  onClear: () => void;
};

export function TagFilter({
  tags,
  selectedTags,
  onSelectedTagsChange,
  searchText,
  onSearchTextChange,
  useAndLogic,
  onUseAndLogicChange,
  onApply,
  onClear,
}: TagFilterProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const [debouncedTagSearch, setDebouncedTagSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredTags = useMemo(() => {
    const keyword = debouncedTagSearch.trim().toLowerCase();
    if (!keyword) return tags;
    return tags.filter((tag) => tag.toLowerCase().includes(keyword));
  }, [tags, debouncedTagSearch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedTagSearch(tagSearch);
    }, 200);
    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [tagSearch]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsDropdownOpen(false);
    onApply();
  }

  function handleClear() {
    setTagSearch("");
    setDebouncedTagSearch("");
    setIsDropdownOpen(false);
    onClear();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-7xl px-4 select-none [&_*]:transition-none"
    >
      <div className="w-full bg-transparent p-3">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] items-start">
          <div className="relative w-full" ref={dropdownRef}>
            <div
              role="button"
              tabIndex={0}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              onClick={() => setIsDropdownOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setIsDropdownOpen((open) => !open);
                }
              }}
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
            >
              {selectedTags.length > 0 ? (
                <div className="flex flex-1 flex-wrap items-center gap-1 py-0.5 pr-2">
                  {selectedTags.map((selectedValue) => (
                    <span
                      key={selectedValue}
                      className="inline-flex items-center rounded-md bg-primary px-2 py-1 text-xs leading-none text-primary-foreground font-medium"
                    >
                      {selectedValue}
                      <button
                        type="button"
                        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-sm text-sm leading-none text-primary-foreground/90 hover:bg-primary-foreground/15 hover:text-primary-foreground"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectedTagsChange(
                            selectedTags.filter((tag) => tag !== selectedValue),
                          );
                        }}
                        aria-label={`Remove ${selectedValue}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3.5 w-3.5 fill-primary-foreground"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M5.29289 5.29289C5.68342 4.90237 6.31658 4.90237 6.70711 5.29289L12 10.5858L17.2929 5.29289C17.6834 4.90237 18.3166 4.90237 18.7071 5.29289C19.0976 5.68342 19.0976 6.31658 18.7071 6.70711L13.4142 12L18.7071 17.2929C19.0976 17.6834 19.0976 18.3166 18.7071 18.7071C18.3166 19.0976 17.6834 19.0976 17.2929 18.7071L12 13.4142L6.70711 18.7071C6.31658 19.0976 5.68342 19.0976 5.29289 18.7071C4.90237 18.3166 4.90237 17.6834 5.29289 17.2929L10.5858 12L5.29289 6.70711C4.90237 6.31658 4.90237 5.68342 5.29289 5.29289Z"
                          />
                        </svg>
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <span className="flex min-h-5 items-center text-muted-foreground">
                  Select tags
                </span>
              )}
              <span className="ml-2 shrink-0 text-xs text-muted-foreground">
                ▼
              </span>
            </div>

            {isDropdownOpen && (
              <div className="absolute left-0 top-11 z-20 w-full rounded-md border bg-background p-2 shadow-md">
                <Input
                  value={tagSearch}
                  onChange={(event) => setTagSearch(event.target.value)}
                  placeholder="Search tags..."
                  aria-label="Search tags"
                  className="mb-2"
                />
                <div className="scrollbar-hide max-h-56 space-y-1 overflow-y-auto pr-1">
                  {filteredTags.length === 0 && (
                    <div className="px-2 py-1 text-sm text-muted-foreground">
                      No tags found
                    </div>
                  )}
                  {filteredTags.map((tag) => {
                    const checked = selectedTags.includes(tag);
                    return (
                      <label
                        key={tag}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-sm hover:bg-accent",
                          checked && "bg-accent/80",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const nextSelected = checked
                              ? selectedTags.filter((value) => value !== tag)
                              : [...selectedTags, tag];
                            onSelectedTagsChange(nextSelected);
                          }}
                          className="h-4 w-4 shrink-0"
                        />
                        <span className="truncate">{tag}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="w-full relative">
            <Input
              placeholder="Search blogs..."
              aria-label="Search blogs"
              className="h-11 pr-9"
              value={searchText}
              onChange={(event) => onSearchTextChange(event.target.value)}
            />
            {searchText.trim() !== "" && (
              <button
                type="button"
                className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                onClick={() => onSearchTextChange("")}
                aria-label="Clear text search"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M5.29289 5.29289C5.68342 4.90237 6.31658 4.90237 6.70711 5.29289L12 10.5858L17.2929 5.29289C17.6834 4.90237 18.3166 4.90237 18.7071 5.29289C19.0976 5.68342 19.0976 6.31658 18.7071 6.70711L13.4142 12L18.7071 17.2929C19.0976 17.6834 19.0976 18.3166 18.7071 18.7071C18.3166 19.0976 17.6834 19.0976 17.2929 18.7071L12 13.4142L6.70711 18.7071C6.31658 19.0976 5.68342 19.0976 5.29289 18.7071C4.90237 18.3166 4.90237 17.6834 5.29289 17.2929L10.5858 12L5.29289 6.70711C4.90237 6.31658 4.90237 5.68342 5.29289 5.29289Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            )}
          </div>

          <div className="flex w-full flex-row justify-end gap-2 lg:w-auto">
            <Button type="submit" className="h-11 flex-1 lg:flex-none">
              Apply
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 lg:flex-none"
              onClick={handleClear}
            >
              Clear
            </Button>
          </div>
        </div>

        <div className="mt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={useAndLogic}
              onChange={(event) => onUseAndLogicChange(event.target.checked)}
              className="h-4 w-4"
            />
            Match all selected tags (AND)
          </label>
        </div>
      </div>
    </form>
  );
}
