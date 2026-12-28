export function ChinchaBrandLogo({
  theme = 'light',
  headingLevel = 'p',
}: {
  theme?: 'light' | 'dark'
  headingLevel?: 'h1' | 'p'
}) {
  const isDark = theme === 'dark'
  const logoClassName = `text-[19px] sm:text-[21px] font-black tracking-[-0.03em] font-sans leading-none whitespace-nowrap transition-colors ${
    isDark
      ? 'text-white group-hover:text-[#fde047]'
      : 'text-[#0f172a] group-hover:text-[#1e3a8a]'
  }`

  return (
    <div className="inline-flex items-center gap-2.5 select-none cursor-pointer group shrink-0 whitespace-nowrap">
      <span
        aria-hidden="true"
        lang="ko"
        className={`w-8 h-8 rounded-xl flex items-center justify-center text-[15px] font-black leading-none shrink-0 shadow-2xs transition-colors ${
          isDark
            ? 'bg-white text-[#1e3a8a]'
            : 'bg-[#1e3a8a] text-white group-hover:bg-[#2563eb]'
        }`}
      >
        한
      </span>

      <div className="flex flex-col justify-center">
        {headingLevel === 'h1' ? (
          <h1 className={logoClassName} style={{ fontWeight: 900 }}>
            チンチャハングル
            <span className="sr-only"> チンチャハングル 実用韓国語専門スタジオ</span>
          </h1>
        ) : (
          <p className={logoClassName} style={{ fontWeight: 900 }}>
            チンチャハングル
          </p>
        )}
        <span
          className={`text-[9.5px] font-extrabold tracking-[0.18em] uppercase mt-1 whitespace-nowrap transition-colors ${
            isDark
              ? 'text-white/75 group-hover:text-white'
              : 'text-[#2563eb] group-hover:text-[#1e3a8a]'
          }`}
        >
          CHINCHAHANGUL
        </span>
      </div>
    </div>
  )
}
