/**
 * Verified transparent-background Indian wedding assets in /public/assets.
 */
export const WEDDING_ASSETS = {
  images: {
    lordGanesha: "/assets/images/lord-ganesha.png",
    lordGaneshaIcon: "/assets/images/lord-ganesha-icon.png",
    marigoldIllustration: "/assets/images/marigold-illustration.png",
    mandalaSacred: "/assets/images/mandala-sacred.svg",
    kalashFinial: "/assets/images/kalash-finial.svg",
    lotusGeometric: "/assets/images/lotus-geometric.svg",
    lotusStacked: "/assets/images/lotus-stacked.svg",
    lotusEmoji: "/assets/images/lotus-emoji.svg",
    redRose: "/assets/images/red-rose.svg",
    omSymbol: "/assets/images/om-symbol.svg",
    hinduSwastik: "/assets/images/hindu-swastik.svg",
    groomPhoto: "/assets/images/photo/Groom.png",
    bridePhoto: "/assets/images/photo/bride.png",
  },
  gifs: {
    diyaAnimated: "/assets/gifs/diya-animated.gif",
    lotusAnimated: "/assets/gifs/lotus-animated.gif",
    sparklesAnimated: "/assets/gifs/sparkles-animated.gif",
    bouquetAnimated: "/assets/gifs/bouquet-animated.gif",
    roseAnimated: "/assets/gifs/rose-animated.gif",
    blossomAnimated: "/assets/gifs/blossom-animated.gif",
    ringAnimated: "/assets/gifs/ring-animated.gif",
    celebrationAnimated: "/assets/gifs/celebration-animated.gif",
    glowingStarAnimated: "/assets/gifs/glowing-star-animated.gif",
    sacredFireAnimated: "/assets/gifs/sacred-fire-animated.gif",
  },
  audio: {
    ganeshMantra: `/assets/audio/${encodeURIComponent(
      "Vakratunda Mahakaya वकरतड महकय  Ganesh Mantra #god #bhakti.mp3"
    )}`,
    weddingMusic: "/assets/audio/petrushkasound-romantic-and-weeding-music-461943.mp3",
    magicChime: "/assets/audio/magic-chime.ogg",
    chimeBell: "/assets/audio/chime-bell.ogg",
    templeBell: "/assets/audio/temple-bell.ogg",
  },
} as const;
