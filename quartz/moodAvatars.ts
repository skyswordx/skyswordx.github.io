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
  { id: "cat-happy", label: "开心猫", src: "/static/mood/cat-happy.svg" },
  { id: "cat-chill", label: "悠闲猫", src: "/static/mood/cat-chill.svg" },
  { id: "cat-focus", label: "专注猫", src: "/static/mood/cat-focus.svg" },
  { id: "dog-happy", label: "元气狗", src: "/static/mood/dog-happy.svg" },
  { id: "dog-chill", label: "放松狗", src: "/static/mood/dog-chill.svg" },
  { id: "dog-night", label: "夜猫狗", src: "/static/mood/dog-night.svg" },
  { id: "bear-cool", label: "酷小熊", src: "/static/mood/bear-cool.svg" },
  { id: "bear-warm", label: "暖小熊", src: "/static/mood/bear-warm.svg" },
  { id: "bear-spark", label: "灵感熊", src: "/static/mood/bear-spark.svg" },
])

export function resolveMoodAvatarSrc(mood: string | undefined): string | null {
  if (!mood) return null
  const found = moodAvatars.find((item) => item.id === mood.trim())
  return found ? found.src : null
}
