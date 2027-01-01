/** Screenshots shown on the project pages, by project slug. Files live in public/assets/projects/<slug>/. */
export interface AppScreenshot {
  src: string;
  width: number;
  height: number;
  alt: string;
}

const APP_SCREENSHOTS: Record<string, AppScreenshot[]> = {
  "bitsocial-app": [
    {
      src: "/assets/projects/bitsocial-app/thread-light.webp",
      width: 1767,
      height: 1122,
      alt: "The local Bitsocial demo showing an interactive solar system beside its discussion",
    },
    {
      src: "/assets/projects/bitsocial-app/mobile-dark.webp",
      width: 848,
      height: 1264,
      alt: "The same demo thread on a phone in dark mode",
    },
  ],
  "bitsocial-react-hooks": [
    {
      src: "/assets/projects/bitsocial-react-hooks/playground.jpg",
      width: 1186,
      height: 634,
      alt: "The React Hooks playground showing editable code beside a community feed",
    },
  ],
  "bitsocial-stats": [
    {
      src: "/assets/projects/bitsocial-stats/network-light.png",
      width: 2900,
      height: 2044,
      alt: "The Bitsocial Stats dashboard comparing activity on 5chan and Seedit",
    },
  ],
  "5chan": [
    {
      src: "/assets/projects/5chan/catalog.webp",
      width: 1600,
      height: 1034,
      alt: "The Animals & Nature board on 5chan, shown as a catalog of thread thumbnails",
    },
    {
      src: "/assets/projects/5chan/thread.webp",
      width: 1600,
      height: 1155,
      alt: "A photography thread on 5chan with replies and attached photos",
    },
  ],
  seedit: [
    {
      src: "/assets/projects/seedit/modern.webp",
      width: 1600,
      height: 1000,
      alt: "Seedit’s home feed in the Modern interface",
    },
    {
      src: "/assets/projects/seedit/old.webp",
      width: 1600,
      height: 1000,
      alt: "The same feed in Seedit’s Old interface",
    },
  ],
  bitbones: [
    {
      src: "/assets/projects/bitbones/feed.webp",
      width: 1600,
      height: 844,
      alt: "The bitbones feed, with a protocol line under each post and the raw record in a side panel",
    },
  ],
  modelswarm: [
    {
      src: "/assets/projects/modelswarm/home.webp",
      width: 1600,
      height: 1125,
      alt: "ModelSwarm’s home page with signed reports from people who ran a model",
    },
    {
      src: "/assets/projects/modelswarm/run-reports.webp",
      width: 1600,
      height: 911,
      alt: "Run reports for Qwen, compared by hardware, speed and result",
    },
    {
      src: "/assets/projects/modelswarm/try-it.webp",
      width: 1504,
      height: 1016,
      alt: "Qwen answering a question inside the browser",
    },
  ],
  "peoples-archive": [
    {
      src: "/assets/projects/peoples-archive/home.webp",
      width: 1600,
      height: 1303,
      alt: "The home page of People’s Archive, with a search box and a link for each kind of file",
    },
    {
      src: "/assets/projects/peoples-archive/books.webp",
      width: 1600,
      height: 1050,
      alt: "A search for Jane Austen in People’s Archive, shown as book covers",
    },
    {
      src: "/assets/projects/peoples-archive/music.webp",
      width: 1600,
      height: 1050,
      alt: "Early jazz and classical recordings in People’s Archive",
    },
    {
      src: "/assets/projects/peoples-archive/film.webp",
      width: 1600,
      height: 1050,
      alt: "Early films in People’s Archive, with A Trip to the Moon selected",
    },
  ],
  mintpass: [
    {
      src: "/assets/projects/mintpass/home.webp",
      width: 1600,
      height: 1000,
      alt: "The MintPass website, showing a 5chan Pass and a Seedit Gold pass",
    },
  ],
  "bso-names": [
    {
      src: "/assets/projects/bso-names/register.webp",
      width: 1600,
      height: 1000,
      alt: "The .bso names page, where a community or profile gets its name",
    },
  ],
  "5archive": [
    {
      src: "/assets/projects/5archive/thread.webp",
      width: 1600,
      height: 1120,
      alt: "A 5chan thread kept on 5archive with its replies",
    },
    {
      src: "/assets/projects/5archive/search.webp",
      width: 1600,
      height: 783,
      alt: "Search results on 5archive",
    },
  ],
  seeditarchive: [
    {
      src: "/assets/projects/seeditarchive/search.webp",
      width: 1600,
      height: 776,
      alt: "Search results on Seedit Archive",
    },
    {
      src: "/assets/projects/seeditarchive/post.webp",
      width: 1600,
      height: 654,
      alt: "A Seedit post and its comment kept on Seedit Archive",
    },
  ],
  "forge-images": [
    {
      src: "/assets/projects/forge-images/home.webp",
      width: 1600,
      height: 1000,
      alt: "The Forge Images home page with its upload area",
    },
    {
      src: "/assets/projects/forge-images/upload.webp",
      width: 1600,
      height: 958,
      alt: "A finished upload on Forge Images with a link to copy",
    },
  ],
  "pubsub-voting": [
    {
      src: "/assets/projects/pubsub-voting/directories.webp",
      width: 1600,
      height: 1000,
      alt: "The 5chan directory vote, listing the leading board for each directory",
    },
  ],
  "challenge-composer": [
    {
      src: "/assets/projects/challenge-composer/captcha.webp",
      width: 1600,
      height: 1272,
      alt: "Challenge Composer building a captcha, with the settings beside the JSON they produce",
    },
  ],
  wetube: [
    {
      src: "/assets/projects/wetube/watch.webp",
      width: 1600,
      height: 1005,
      alt: "WeTube’s watch page playing Sintel from the Internet Archive",
    },
    {
      src: "/assets/projects/wetube/sources.webp",
      width: 1600,
      height: 1005,
      alt: "The list of sources for one video, with an offline link and three working ones",
    },
    {
      src: "/assets/projects/wetube/feed.webp",
      width: 1600,
      height: 966,
      alt: "WeTube’s home feed with the Open Movies channel selected",
    },
  ],
  infinipedia: [
    {
      src: "/assets/projects/infinipedia/points-of-view.webp",
      width: 1600,
      height: 853,
      alt: "The Pluto article on Infinipedia, with the menu that switches the point of view",
    },
    {
      src: "/assets/projects/infinipedia/home.webp",
      width: 1600,
      height: 1000,
      alt: "Infinipedia’s home page with its search box",
    },
  ],
  gitcommons: [
    {
      src: "/assets/projects/gitcommons/project.webp",
      width: 1600,
      height: 1000,
      alt: "The 5chan repository opened in GitCommons",
    },
    {
      src: "/assets/projects/gitcommons/patch.webp",
      width: 1600,
      height: 1000,
      alt: "A change shown as a diff in GitCommons, ready to send as a signed patch",
    },
    {
      src: "/assets/projects/gitcommons/home.webp",
      width: 1600,
      height: 1000,
      alt: "The GitCommons home page",
    },
  ],
  "bitsocial-forum": [
    {
      src: "/assets/projects/bitsocial-forum/sections.webp",
      width: 1600,
      height: 1237,
      alt: "Bitsocial Forum’s home page with its list of sections",
    },
    {
      src: "/assets/projects/bitsocial-forum/topics.webp",
      width: 1600,
      height: 903,
      alt: "A list of topics in Bitsocial Forum’s dark theme",
    },
  ],
  "bitsocial-chain": [
    {
      src: "/assets/projects/bitsocial-chain/home.webp",
      width: 1600,
      height: 1000,
      alt: "The Bitsocial Chain website, with a diagram of the layer between social apps and Ethereum",
    },
  ],
};

export function getAppScreenshots(slug: string): AppScreenshot[] {
  return APP_SCREENSHOTS[slug] ?? [];
}
