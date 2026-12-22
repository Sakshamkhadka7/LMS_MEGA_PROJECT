const Skeleton = ({ className = "", rounded = "rounded-md" }) => {
  return (
    <div
      aria-hidden="true"
      className={`skeleton ${rounded} ${className}`}
    />
  );
};

export const CardSkeleton = ({ imageClassName = "h-48" }) => (
  <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white">
    <Skeleton className={imageClassName} rounded="rounded-none" />
    <div className="space-y-4 p-5">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-6 w-4/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-10 w-full" />
    </div>
  </div>
);

export default Skeleton;
