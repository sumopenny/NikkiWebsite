import type { ShowcaseCategory } from './data/showcase'

/** 分类首图优先；当前正在显示的图片交给 DOM 加载，不重复入队。 */
export function screenshotSources(categories: ShowcaseCategory[], current: string | null): string[] {
  const images = [...categories.map(c => c.views[0]?.image), ...categories.flatMap(c => c.views.map(v => v.image))]
  return [...new Set(images.filter((src): src is string => !!src && src !== current))]
}
