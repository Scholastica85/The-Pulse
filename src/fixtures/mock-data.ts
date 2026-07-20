import type { Creator } from "@/lib/types";

const now = Date.now();

const creators: Creator[] = [
  {
    id: "c1",
    name: "Alex Rivera",
    avatar_url: "/avatars/alex.jpg",
    follower_count: 28400,
    recent_post_count: 142,
    isFollowed: false,
    bio: "Building the future of productivity | Founder & CEO | Writing about startups, engineering, and design.",
    recentPost: {
      id: "p1",
      content:
        "Just shipped a new feature that lets you customize your entire dashboard layout. Drag and drop components, resize panels, and save your perfect workspace. The team has been working on this for months and I couldn't be more proud of what we've built. Would love to hear your feedback!",
      likes: 342,
      views: 12800,
      createdAt: new Date(now - 3_600_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c2",
    name: "Sarah Chen",
    avatar_url: "/avatars/sarah.jpg",
    follower_count: 15300,
    recent_post_count: 89,
    isFollowed: false,
    bio: "Staff Engineer @ TechCo | React core contributor | Writing about frontend architecture and system design.",
    recentPost: {
      id: "p2",
      content:
        "Hot take: the best code is the code you don't write. Before reaching for a new library or framework, ask yourself if you really need it. Sometimes a simple function is all you need. I've seen too many projects die under the weight of unnecessary abstractions.",
      likes: 891,
      views: 34200,
      createdAt: new Date(now - 7_200_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c3",
    name: "Marcus Johnson",
    avatar_url: "/avatars/marcus.jpg",
    follower_count: 42100,
    recent_post_count: 231,
    isFollowed: false,
    bio: "Fitness coach & endurance athlete | Marathoner | Helping people build strength and discipline through running.",
    recentPost: {
      id: "p3",
      content:
        "Started my morning run at 5 AM today. 10 kilometers through the park, the sunrise was incredible. There's something about pushing your body to its limits that clears the mind like nothing else. Who else is part of the early morning workout crew?",
      likes: 567,
      views: 18900,
      createdAt: new Date(now - 14_400_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c4",
    name: "Yuki Tanaka",
    avatar_url: "/avatars/yuki.jpg",
    follower_count: 9800,
    recent_post_count: 56,
    isFollowed: false,
    bio: "Software engineer & avid reader | Writing about tech, books, and the intersection of science and art.",
    recentPost: {
      id: "p4",
      content:
        "Just finished reading 'The Art of Doing Science and Engineering' by Richard Hamming. His insights on how to approach difficult problems are timeless. The chapter on creativity and the importance of having 'open doors' in your mind really resonated with me.",
      likes: 234,
      views: 7600,
      createdAt: new Date(now - 86_400_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c5",
    name: "Priya Patel",
    avatar_url: "/avatars/priya.jpg",
    follower_count: 31200,
    recent_post_count: 178,
    isFollowed: false,
    bio: "Open source advocate | Creator of popular dev tools | Speaking at conferences about community-driven development.",
    recentPost: {
      id: "p5",
      content:
        "We just hit 10k stars on GitHub! 🎉 This open-source journey has been incredible. What started as a side project to solve my own problem has grown into a community of thousands of contributors and millions of users. Thank you to everyone who has been part of this ride.",
      likes: 1203,
      views: 45600,
      createdAt: new Date(now - 172_800_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c6",
    name: "Oluwaseun Adeyemi",
    avatar_url: "/avatars/seun.jpg",
    follower_count: 7600,
    recent_post_count: 43,
    isFollowed: false,
    bio: "Startup founder in Lagos | Building fintech for Africa | Sharing lessons from the trenches of entrepreneurship.",
    recentPost: {
      id: "p6",
      content:
        "Building in public: here's our monthly metrics report. Revenue grew 23% month over month, we acquired 1,200 new customers, and our churn rate dropped to 3.2%. The biggest driver was improving our onboarding flow. Lesson learned: first impressions matter more than anything.",
      likes: 178,
      views: 5400,
      createdAt: new Date(now - 259_200_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c7",
    name: "Emma Williams",
    avatar_url: "/avatars/emma.jpg",
    follower_count: 19800,
    recent_post_count: 112,
    isFollowed: false,
    bio: "Product designer @ DesignStudio | Design systems advocate | Writing about UX, typography, and design thinking.",
    recentPost: {
      id: "p7",
      content:
        "Dear designers: please stop using Lorem Ipsum in your mockups. Use real content. The way text flows, the length of words, the rhythm of sentences — it all affects how your design feels. Real content reveals problems that placeholder text hides every single time.",
      likes: 678,
      views: 22100,
      createdAt: new Date(now - 345_600_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c8",
    name: "Carlos Mendez",
    avatar_url: "/avatars/carlos.jpg",
    follower_count: 24700,
    recent_post_count: 95,
    isFollowed: false,
    bio: "Travel photographer & storyteller | Capturing the world one frame at a time | Sony Ambassador | Based in Mexico City.",
    recentPost: {
      id: "p8",
      content:
        "The key to great photography is not the camera — it's learning to see light. How it falls, where it bounces, the color temperature, the shadows it casts. Once you train your eye to read light, you can make magic with even a phone camera.",
      likes: 445,
      views: 15300,
      createdAt: new Date(now - 432_000_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c9",
    name: "Aisha Mohammed",
    avatar_url: "/avatars/aisha.jpg",
    follower_count: 18500,
    recent_post_count: 134,
    isFollowed: false,
    bio: "AI/ML researcher | PhD in Computer Science | Using technology to solve agricultural challenges in Africa.",
    recentPost: {
      id: "p9",
      content:
        "Just deployed a machine learning model that predicts crop yields based on satellite imagery and weather data. We're working with smallholder farmers in sub-Saharan Africa to help them plan their planting seasons. Technology at its best is when it serves humanity's most fundamental needs.",
      likes: 892,
      views: 28900,
      createdAt: new Date(now - 518_400_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c10",
    name: "Liam O'Brien",
    avatar_url: "/avatars/liam.jpg",
    follower_count: 5600,
    recent_post_count: 28,
    isFollowed: false,
    bio: "Serial entrepreneur | CEO @ StartupStudio | Bootstrapped to profitability | Writing about startups, leadership, and resilience.",
    recentPost: {
      id: "p10",
      content:
        "5 years ago today I quit my corporate job to build my own thing. It was terrifying. I had a newborn, a mortgage, and no safety net. Today my company employs 30 people and we're profitable. To anyone dreaming of taking the leap: start small, save aggressively, and just begin.",
      likes: 1567,
      views: 52300,
      createdAt: new Date(now - 604_800_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c11",
    name: "Zara Khan",
    avatar_url: "/avatars/zara.jpg",
    follower_count: 33900,
    recent_post_count: 201,
    isFollowed: false,
    bio: "Cryptography researcher | PhD candidate | Quantum-safe security | Women in STEM advocate | Opinions my own.",
    recentPost: {
      id: "p11",
      content:
        "Just published my research paper on quantum-resistant cryptography! It's been two years of work, countless late nights, and more coffee than I care to admit. Grateful for my advisor and lab mates who pushed me to dig deeper when I wanted to settle. Link in bio to the full paper.",
      likes: 734,
      views: 19800,
      createdAt: new Date(now - 691_200_000).toISOString(),
      isLiked: false,
    },
  },
  {
    id: "c12",
    name: "David Kim",
    avatar_url: "/avatars/david.jpg",
    follower_count: 12200,
    recent_post_count: 67,
    isFollowed: false,
    bio: "Creative developer & musician | Building weird and wonderful things on the web | Web Audio API enthusiast.",
    recentPost: {
      id: "p12",
      content:
        "TIL: You can use the Web Audio API to visualize your Spotify listening history in real-time. Built a small prototype over the weekend that creates these beautiful audio-reactive visualizations. The web platform is incredibly powerful if you dig below the surface. Code on GitHub.",
      likes: 312,
      views: 10400,
      createdAt: new Date(now - 777_600_000).toISOString(),
      isLiked: false,
    },
  },
];

export function getAllCreators(): Creator[] {
  return creators.map((c) => ({ ...c, recentPost: { ...c.recentPost } }));
}

export function getCreatorById(id: string): Creator | undefined {
  const c = creators.find((c) => c.id === id);
  if (!c) return undefined;
  return { ...c, recentPost: { ...c.recentPost } };
}
