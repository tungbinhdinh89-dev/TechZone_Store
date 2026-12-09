import { useEffect } from "react"
import type { Content } from "../../../shared/types/store"

export function articleMetadata(article: Content) {
  return {
    title: article.seoTitle || article.title,
    description: article.metaDescription || [...(article.summary || article.body.replace(/<[^>]*>/g, "").replace(/\s+/g, " "))].slice(0,320).join(""),
    keywords: article.keywords || "",
  }
}

export default function ArticleMetadata({ article }: { article: Content }) {
  const { title, description, keywords } = articleMetadata(article)
  useEffect(() => {
    const oldTitle = document.title
    document.title = title
    const restorations = [ ["description",description], ["keywords",keywords] ].map(([name,value]) => {
      let meta = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
      const existed = Boolean(meta)
      const oldContent = meta?.getAttribute("content")
      if (!meta) { meta = document.createElement("meta"); meta.name = name; document.head.append(meta) }
      // Set an attribute, never interpolate metadata into HTML.
      meta.setAttribute("content",value)
      const element = meta
      return () => { if (!existed) element.remove(); else if (oldContent === null || oldContent === undefined) element.removeAttribute("content"); else element.setAttribute("content",oldContent) }
    })
    return () => { document.title = oldTitle; restorations.forEach(restore => restore()) }
  }, [title,description,keywords])
  return null
}
