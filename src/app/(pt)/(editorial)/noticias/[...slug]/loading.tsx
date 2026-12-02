export default function NewsArticleLoading() {
  return (
    <div
      className="relative mx-auto flex min-h-[75vh] w-full max-w-[1440px] justify-center gap-6 px-2 my-4 sm:px-4 md:my-8 lg:px-6 xl:gap-8"
      aria-busy="true"
      aria-label="Carregando notícia"
    >
      <div className="w-full max-w-[720px] min-w-0 px-4 pt-4 pb-10 sm:px-6 md:px-8 md:pt-8 md:pb-16">
        <div className="h-4 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-5 space-y-3 border-b border-zinc-200 pb-5 dark:border-zinc-800 sm:mt-6 sm:pb-6">
          <div className="h-8 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800 sm:h-10" />
          <div className="h-8 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800 sm:h-10" />
          <div className="h-5 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
          <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
        </div>
        <div className="mt-6 aspect-video w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
        </div>
      </div>
    </div>
  );
}
