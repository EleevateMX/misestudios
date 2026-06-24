import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** Renderiza el contenido Markdown de una guía con los estilos `prose-study`. */
export default function MarkdownView({ content }: { content: string }) {
  return (
    <div className="prose-study">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  )
}
