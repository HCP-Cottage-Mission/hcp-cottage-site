function PlaceholderPage({ heading, sentence, paragraphs, placeholder = true }) {
  const body = paragraphs?.length ? (
    <div className="space-y-6">
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="text-lg text-[#57534e] font-light leading-relaxed">
          {paragraph}
        </p>
      ))}
    </div>
  ) : (
    <p className="text-lg text-[#57534e] font-light leading-relaxed">{sentence}</p>
  )

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-[#e7e5e4] bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center space-x-2">
          <a href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-serif font-bold text-[#8b5e34]">HCP</span>
            <span className="text-2xl font-serif font-light tracking-[0.2em] uppercase">Cottage</span>
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-24">
        {placeholder ? (
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8b5e34] mb-4">
            Placeholder — not guest-facing rules
          </p>
        ) : null}
        <h1 className="text-4xl md:text-6xl font-serif italic mb-8 text-[#1c1917]">{heading}</h1>
        {body}
        {placeholder ? (
          <p className="mt-8 text-sm text-[#78716c] leading-relaxed">
            This page is a placeholder only. Approved guest wording has not been posted.
          </p>
        ) : null}
      </main>

      <footer className="py-20 px-6 bg-white border-t border-[#e7e5e4]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-12 md:space-y-0">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-serif font-bold text-[#8b5e34]">HCP</span>
            <span className="text-2xl font-serif font-light tracking-[0.2em] uppercase">Cottage</span>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a8a29e] mb-2">Designed for Escape</p>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1c1917]">
              © 2026 HCP Cottage · +1 (678) 753-2688 · info@hcpcottage.com
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default PlaceholderPage
