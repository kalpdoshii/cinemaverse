import { Skeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-16 space-y-8" aria-busy="true">
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-64 w-full" />
      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
    </div>
  );
}
