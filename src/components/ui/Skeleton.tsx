export default function Skeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-[#e8e0d6] dark:border-[#1a1008] animate-pulse">
      <div className="w-12 h-12 rounded-full bg-[#e8e0d6] dark:bg-[#050302] shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-28 rounded bg-[#e8e0d6] dark:bg-[#050302]" />
        <div className="h-3 w-20 rounded bg-[#e8e0d6] dark:bg-[#050302]" />
      </div>
      <div className="h-8 w-20 rounded-lg bg-[#e8e0d6] dark:bg-[#050302]" />
    </div>
  );
}
