import Skeleton from "./Skeleton";

const Loading = () => {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-6" role="status" aria-label="Loading content">
      <Skeleton className="h-8 w-2/5" />
      <Skeleton className="h-4 w-3/5" />
      <div className="grid gap-5 pt-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-56" rounded="rounded-xl" /><Skeleton className="h-56" rounded="rounded-xl" /><Skeleton className="h-56" rounded="rounded-xl" /></div>
    </div>
  )
}

export default Loading
