import { Tag } from "@/components/blogs/Tag";
import { type BlogItemProps } from "@/components/blogs/BlogList";

type BlogItemComponentProps = BlogItemProps & {
  priority?: boolean;
};

export function BlogItem({
  title,
  description,
  slug,
  publishDate,
  tags,
  thumbnailSrc,
  thumbnailWidth = 640,
  thumbnailHeight = 320,
  priority = false,
}: BlogItemComponentProps) {
  return (
    <article className="relative">
      <div className="flex flex-wrap gap-2 absolute top-2.5 left-3 z-10">
        {tags.map((tag) => (
          <Tag key={`${slug}-${tag}`} value={tag} themeLock />
        ))}
      </div>
      <a href={`/blog/${slug}`} aria-label={`Open blog ${title}`} className="block">
        {thumbnailSrc && (
          <div>
            <img
              src={thumbnailSrc}
              alt={`${title} thumbnail`}
              className="w-full h-auto rounded-tl-3xl select-none"
              draggable="false"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              height={thumbnailHeight}
              width={thumbnailWidth}
            />
          </div>
        )}
        <div className="px-2 py-2">
          <h2 className="text-base font-medium leading-snug mb-2">{title}</h2>
          <p className="text-xs leading-tight mb-2 font-light">{description}</p>
          <p className="text-xs font-light opacity-75">{publishDate}</p>
        </div>
      </a>
    </article>
  );
}
