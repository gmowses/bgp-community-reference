import { useState, useEffect, useMemo } from 'react'
import { Search, Sun, Moon, Languages, Tag } from 'lucide-react'

const translations = {
  en: {
    title: 'BGP Community Reference',
    subtitle: 'Well-known BGP communities, extended communities and common ISP communities. Everything client-side.',
    searchPlaceholder: 'Search community, value or description...',
    type: 'Type',
    value: 'Value',
    name: 'Name',
    description: 'Description',
    category: 'Category',
    all: 'All',
    wellKnown: 'Well-Known',
    informational: 'Informational',
    isp: 'ISP',
    noResults: 'No communities match your search.',
    totalShowing: 'Showing',
    of: 'of',
    communities: 'communities',
    builtBy: 'Built by',
    note: 'Communities marked RFC are standardized. ISP communities vary by provider — check vendor documentation.',
  },
  pt: {
    title: 'Referencia de Comunidades BGP',
    subtitle: 'Comunidades BGP well-known, extended communities e comunidades comuns de ISPs. Tudo no navegador.',
    searchPlaceholder: 'Buscar comunidade, valor ou descricao...',
    type: 'Tipo',
    value: 'Valor',
    name: 'Nome',
    description: 'Descricao',
    category: 'Categoria',
    all: 'Todas',
    wellKnown: 'Well-Known',
    informational: 'Informacional',
    isp: 'ISP',
    noResults: 'Nenhuma comunidade encontrada.',
    totalShowing: 'Exibindo',
    of: 'de',
    communities: 'comunidades',
    builtBy: 'Criado por',
    note: 'Comunidades marcadas RFC sao padronizadas. Comunidades de ISP variam por provedor — consulte a documentacao do fabricante.',
  },
} as const

type Lang = keyof typeof translations

interface Community {
  value: string
  name: string
  description: string
  category: 'well-known' | 'informational' | 'isp'
  rfc?: string
}

const COMMUNITIES: Community[] = [
  // Well-Known (IANA / RFC 1997)
  { value: '65535:65281', name: 'NO_EXPORT', description: 'Do not export to any EBGP peer (not to other ASes)', category: 'well-known', rfc: 'RFC 1997' },
  { value: '65535:65282', name: 'NO_ADVERTISE', description: 'Do not advertise to any BGP peer', category: 'well-known', rfc: 'RFC 1997' },
  { value: '65535:65283', name: 'NO_EXPORT_SUBCONFED', description: 'Do not export to EBGP peers, but can export within a confederation sub-AS', category: 'well-known', rfc: 'RFC 1997' },
  { value: '65535:0', name: 'GRACEFUL_SHUTDOWN', description: 'Signal graceful shutdown of a BGP session (set local-pref 0)', category: 'well-known', rfc: 'RFC 8326' },
  { value: '65535:65284', name: 'NOPEER', description: 'Do not send to EBGP peers (peer-only routes)', category: 'well-known', rfc: 'RFC 3765' },
  // Blackhole
  { value: '65535:666', name: 'BLACKHOLE', description: 'Trigger remote-triggered blackhole (RTBH) for DDoS mitigation', category: 'well-known', rfc: 'RFC 7999' },
  // Informational / action communities
  { value: 'X:100', name: 'local-pref 100 (example)', description: 'Typical ISP pattern to set local preference (value varies)', category: 'informational' },
  { value: 'X:0', name: 'local-pref 0', description: 'Lowest preference — traffic engineering to deprioritize a path', category: 'informational' },
  { value: 'X:50', name: 'prepend 1x (example)', description: 'Trigger 1x AS-path prepend on readvertisement (ISP-specific)', category: 'informational' },
  { value: 'X:200', name: 'prepend 2x (example)', description: 'Trigger 2x AS-path prepend on readvertisement (ISP-specific)', category: 'informational' },
  { value: 'X:300', name: 'prepend 3x (example)', description: 'Trigger 3x AS-path prepend on readvertisement (ISP-specific)', category: 'informational' },
  // Common ISP / IXP communities
  { value: '0:peer-ASN', name: 'DO_NOT_ANNOUNCE (to peer)', description: 'Suppress announcement to a specific peer ASN (Cogent, NTT, etc.)', category: 'isp' },
  { value: '13335:10070', name: 'Cloudflare: do not announce to peers', description: 'Cloudflare (AS13335) — suppress to all peers', category: 'isp' },
  { value: '13335:10080', name: 'Cloudflare: do not announce to transit', description: 'Cloudflare (AS13335) — suppress to all transit providers', category: 'isp' },
  { value: '174:21000', name: 'Cogent: do not readvertise', description: 'Cogent (AS174) — do not readvertise to any peers', category: 'isp' },
  { value: '174:22000', name: 'Cogent: blackhole', description: 'Cogent (AS174) — remote-triggered blackhole', category: 'isp' },
  { value: '209:16', name: 'Qwest/CenturyLink: no export US', description: 'AS209 — do not export in the US', category: 'isp' },
  { value: '701:80', name: 'Verizon/UUNET: no export', description: 'AS701 — do not export to downstream', category: 'isp' },
  { value: '2914:410', name: 'NTT: prepend 1x', description: 'NTT (AS2914) — prepend once on all out', category: 'isp' },
  { value: '2914:420', name: 'NTT: prepend 2x', description: 'NTT (AS2914) — prepend twice on all out', category: 'isp' },
  { value: '2914:666', name: 'NTT: blackhole', description: 'NTT (AS2914) — trigger blackhole', category: 'isp' },
  { value: '3356:9999', name: 'Lumen/L3: blackhole', description: 'Lumen Technologies (AS3356) — remote-triggered blackhole', category: 'isp' },
  { value: '6939:9999', name: 'HE: blackhole', description: 'Hurricane Electric (AS6939) — blackhole any prefix', category: 'isp' },
  { value: '6939:6939', name: 'HE: no readvertise to peers', description: 'Hurricane Electric (AS6939) — do not readvertise to peering partners', category: 'isp' },
  { value: '7922:9000', name: 'Comcast: blackhole', description: 'Comcast (AS7922) — remote-triggered blackhole', category: 'isp' },
  { value: '1273:666', name: 'CW/Vodafone: blackhole', description: 'Vodafone/CW (AS1273) — trigger blackhole', category: 'isp' },
  { value: '3491:601', name: 'PCCW: no export to customers', description: 'PCCW (AS3491) — do not export to customer routes', category: 'isp' },
  // Large communities (RFC 8092)
  { value: 'ASN:function:value', name: 'Large Community format', description: 'Large BGP Communities (RFC 8092) — 12-byte, three 32-bit fields: ASN:function:value', category: 'informational', rfc: 'RFC 8092' },
  // Extended communities
  { value: '0x0002:ASN:local-admin', name: 'Route Target (RT)', description: 'Extended community type 0x02 — used in MPLS VPN to identify VRFs', category: 'informational', rfc: 'RFC 4360' },
  { value: '0x0003:ASN:local-admin', name: 'Route Origin (RO)', description: 'Extended community type 0x03 — identifies VPN site of origin', category: 'informational', rfc: 'RFC 4360' },
  // IXP typical communities
  { value: 'IXP-ASN:1000', name: 'IXP: learned at exchange', description: 'Generic IXP community to tag routes learned at the peering fabric', category: 'isp' },
  { value: 'IXP-ASN:2000', name: 'IXP: do not export back', description: 'Do not readvertise to IXP peers (loop prevention)', category: 'isp' },
]

const CATEGORY_COLORS: Record<string, string> = {
  'well-known': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  informational: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  isp: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
}

export default function BgpCommunityReference() {
  const [lang, setLang] = useState<Lang>(() => (navigator.language.startsWith('pt') ? 'pt' : 'en'))
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState<string>('all')

  const t = translations[lang]
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return COMMUNITIES.filter(c => {
      const matchCat = catFilter === 'all' || c.category === catFilter
      const matchSearch = !q || c.value.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || (c.rfc?.toLowerCase().includes(q) ?? false)
      return matchCat && matchSearch
    })
  }, [search, catFilter])

  const cats = [
    { key: 'all', label: t.all },
    { key: 'well-known', label: t.wellKnown },
    { key: 'informational', label: t.informational },
    { key: 'isp', label: t.isp },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 transition-colors">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Tag size={18} className="text-white" />
            </div>
            <span className="font-semibold">BGP Community Reference</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(l => l === 'en' ? 'pt' : 'en')} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <Languages size={14} />{lang.toUpperCase()}
            </button>
            <button onClick={() => setDark(d => !d)} className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <a href="https://github.com/gmowses/bgp-community-reference" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-10">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{t.title}</h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">{t.subtitle}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {cats.map(c => (
                <button key={c.key} onClick={() => setCatFilter(c.key)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${catFilter === c.key ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-zinc-400">{t.totalShowing} {filtered.length} {t.of} {COMMUNITIES.length} {t.communities}</div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
                    <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">{t.value}</th>
                    <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">{t.name}</th>
                    <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">{t.description}</th>
                    <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">{t.category}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={4} className="px-4 py-12 text-center text-zinc-400">{t.noResults}</td></tr>
                  ) : filtered.map((c, i) => (
                    <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                        {c.value}
                        {c.rfc && <span className="ml-2 text-[10px] text-zinc-400 font-sans font-normal">{c.rfc}</span>}
                      </td>
                      <td className="px-4 py-3 font-medium whitespace-nowrap">{c.name}</td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{c.description}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${CATEGORY_COLORS[c.category]}`}>
                          {c.category === 'well-known' ? t.wellKnown : c.category === 'informational' ? t.informational : t.isp}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-zinc-400 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3">{t.note}</p>
        </div>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs text-zinc-400">
          <span>{t.builtBy} <a href="https://github.com/gmowses" className="text-zinc-600 dark:text-zinc-300 hover:text-indigo-500 transition-colors">Gabriel Mowses</a></span>
          <span>MIT License</span>
        </div>
      </footer>
    </div>
  )
}
