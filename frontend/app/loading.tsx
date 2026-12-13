import { Skeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="shell py-24">
      <Skeleton className="mx-auto h-64 w-full max-w-[720px]" />
    </div>
  );
}
