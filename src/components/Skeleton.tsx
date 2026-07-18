export default function Skeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 animate-pulse">
      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-28 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
      <div className="h-8 w-20 rounded-lg bg-gray-200 dark:bg-gray-800" />
    </div>
  );
}
