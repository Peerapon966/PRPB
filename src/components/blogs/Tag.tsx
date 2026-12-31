import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type TagProps = {
  value: string;
  themeLock?: boolean;
};

export function Tag({ value, themeLock }: TagProps) {
  return (
    <a
      href={`/blogs?tag=${encodeURIComponent(value)}`}
      aria-label={`Open list of blogs with tag ${value}`}
      className={cn(
        buttonVariants({
          size: "default",
          variant: themeLock ? "tag" : "default",
        }),
        "h-auto px-3 py-1 text-sm sm:text-xs rounded-2xl select-none",
      )}
    >
      {value}
    </a>
  );
}
