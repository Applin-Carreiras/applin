export default function BlogTopicTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-6" aria-labelledby="blog-topics-title">
      <h2 id="blog-topics-title" className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
        <span>Tópicos relacionados</span>
      </h2>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
        {tags.map((tag) => (
          <li key={tag}>#{tag}</li>
        ))}
      </ul>
    </section>
  );
}
