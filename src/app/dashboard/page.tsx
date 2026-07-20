import PostComposer from "@/components/feed/PostComposer";
import RefreshFeedButton from "@/components/feed/RefreshFeedButton";
import CreatorsFeed from "@/components/feed/CreatorsFeed";

export default function DashboardPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <PostComposer />
      <div className="px-4 pt-6 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#322110] dark:text-[#f5f0ea]">
            Trending Creators
          </h2>
          <RefreshFeedButton />
        </div>
        <CreatorsFeed />
      </div>
    </div>
  );
}
