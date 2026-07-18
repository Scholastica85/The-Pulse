import RefreshFeedButton from "@/components/RefreshFeedButton";
import CreatorsFeed from "@/components/CreatorsFeed";

export default function DashboardPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white">
          The Pulse
        </h1>
        <RefreshFeedButton />
      </div>
      <CreatorsFeed />
    </div>
  );
}
