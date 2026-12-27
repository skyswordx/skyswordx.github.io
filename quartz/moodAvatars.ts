export interface MoodAvatarOption {
  readonly id: string
  readonly label: string
  readonly src: string
}

export const moodAvatars: readonly MoodAvatarOption[] = Object.freeze([
  { id: "naiwa-fish", label: "抱鱼奶蛙", src: "/static/mood/naiwa-fish.png" },
  { id: "naiwa-pan", label: "炒锅奶蛙", src: "/static/mood/naiwa-pan.png" },
  { id: "naiwa-gift", label: "送礼奶蛙", src: "/static/mood/naiwa-gift.png" },
  { id: "naiwa-sit", label: "发呆奶蛙", src: "/static/mood/naiwa-sit.png" },
  { id: "naiwa-sushi", label: "寿司奶蛙", src: "/static/mood/naiwa-sushi.png" },
  { id: "naiwa-couch", label: "躺平奶蛙", src: "/static/mood/naiwa-couch.png" },
  { id: "naiwa-horse", label: "摇马奶蛙", src: "/static/mood/naiwa-horse.png" },
  { id: "naiwa-staff", label: "大圣奶蛙", src: "/static/mood/naiwa-staff.png" },
  { id: "naiwa-work", label: "打工奶蛙", src: "/static/mood/naiwa-work.png" },
  { id: "naiwa-read", label: "读书奶蛙", src: "/static/mood/naiwa-read.png" },
])

export function resolveMoodAvatarSrc(mood: string | undefined): string | null {
  if (!mood) return null
  const found = moodAvatars.find((item) => item.id === mood.trim())
  return found ? found.src : null
}
