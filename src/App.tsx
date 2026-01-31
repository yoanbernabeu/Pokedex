import { useState, useEffect, useRef } from 'react'
import type { Pokemon, PokemonSpecies } from './types'

const TYPE_COLORS: Record<string, string> = {
  normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
  grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
  ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
  rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
  steel: '#B8B8D0', fairy: '#EE99AC',
}

const TYPE_NAMES: Record<string, string> = {
  normal: 'Normal', fire: 'Feu', water: 'Eau', electric: 'Électrik',
  grass: 'Plante', ice: 'Glace', fighting: 'Combat', poison: 'Poison',
  ground: 'Sol', flying: 'Vol', psychic: 'Psy', bug: 'Insecte',
  rock: 'Roche', ghost: 'Spectre', dragon: 'Dragon', dark: 'Ténèbres',
  steel: 'Acier', fairy: 'Fée',
}

const FEATURED = [
  { id: 25, name: 'pikachu' },
  { id: 6, name: 'charizard' },
  { id: 150, name: 'mewtwo' },
  { id: 94, name: 'gengar' },
  { id: 149, name: 'dragonite' },
  { id: 131, name: 'lapras' },
]

interface PokemonListItem { name: string; url: string }

export default function App() {
  const [query, setQuery] = useState('')
  const [pokemon, setPokemon] = useState<Pokemon | null>(null)
  const [species, setSpecies] = useState<PokemonSpecies | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [allPokemon, setAllPokemon] = useState<PokemonListItem[]>([])
  const [suggestions, setSuggestions] = useState<PokemonListItem[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [cardKey, setCardKey] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('https://pokeapi.co/api/v2/pokemon?limit=1025')
      .then(res => res.json())
      .then(data => setAllPokemon(data.results))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (query.length < 1) { setSuggestions([]); return }
    const filtered = allPokemon.filter(p => p.name.startsWith(query.toLowerCase())).slice(0, 5)
    setSuggestions(filtered)
    setSelectedIndex(-1)
  }, [query, allPokemon])

  const search = async (name: string) => {
    const q = name.trim().toLowerCase()
    if (!q) return
    setLoading(true)
    setError('')
    setPokemon(null)
    setShowSuggestions(false)
    setSuggestions([])
    setQuery(q)

    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${q}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setPokemon(data)
      setCardKey(k => k + 1)
      const speciesRes = await fetch(data.species.url)
      if (speciesRes.ok) setSpecies(await speciesRes.json())
    } catch {
      setError(`"${name}" introuvable`)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1)) }
    else if (e.key === 'Enter' && selectedIndex >= 0) { e.preventDefault(); search(suggestions[selectedIndex].name) }
    else if (e.key === 'Escape') { setShowSuggestions(false) }
  }

  const primaryType = pokemon?.types[0]?.type.name || 'electric'
  const primaryColor = TYPE_COLORS[primaryType] || '#F8D030'
  const secondaryType = pokemon?.types[1]?.type.name
  const secondaryColor = secondaryType ? TYPE_COLORS[secondaryType] : primaryColor

  const imageUrl = pokemon?.sprites.other['official-artwork'].front_default || pokemon?.sprites.front_default
  const hpStat = pokemon?.stats.find(s => s.stat.name === 'hp')?.base_stat || 0

  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 })
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePos({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height })
  }

  // Sparkle positions
  const sparkles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 3}s`,
    size: Math.random() * 3 + 1,
  }))

  return (
    <div className="h-screen overflow-hidden relative flex flex-col noise">
      {/* Epic Background */}
      <div className="fixed inset-0 bg-[#050508]">
        {/* Aurora Effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-[-50%] left-[-25%] w-[150%] h-[100%] opacity-30 animate-pulse-glow"
            style={{
              background: `conic-gradient(from 180deg at 50% 50%, ${primaryColor}00 0deg, ${primaryColor}40 60deg, ${secondaryColor}40 120deg, ${primaryColor}00 180deg, ${secondaryColor}40 240deg, ${primaryColor}40 300deg, ${primaryColor}00 360deg)`,
              filter: 'blur(80px)',
            }}
          />
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-white/20"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `float ${5 + Math.random() * 10}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 5}s`,
              }}
            />
          ))}
        </div>

        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `
            linear-gradient(${primaryColor}20 1px, transparent 1px),
            linear-gradient(90deg, ${primaryColor}20 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col p-4">
        <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col">

          {/* Header */}
          <header className="text-center py-3">
            <h1
              onClick={() => { setPokemon(null); setError(''); setQuery(''); setSuggestions([]); }}
              className="text-4xl md:text-6xl font-black tracking-tighter cursor-pointer inline-block"
              style={{
                background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #f97316 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              POKÉDEX
            </h1>
          </header>

          {/* Search */}
          <form onSubmit={(e) => { e.preventDefault(); search(query); }} className="mb-4 relative z-20">
            <div className="max-w-lg mx-auto relative">
              <div className="relative group">
                {/* Animated border */}
                <div
                  className="absolute -inset-[2px] rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 animate-border-dance"
                  style={{ background: `linear-gradient(90deg, ${primaryColor}, #ec4899, #f97316, #a855f7, ${primaryColor})` }}
                />
                <div className="absolute -inset-[2px] rounded-2xl opacity-0 group-focus-within:opacity-50 blur-xl transition-opacity duration-500"
                  style={{ background: `linear-gradient(90deg, ${primaryColor}, #ec4899, #f97316)` }}
                />

                <div className="relative flex gap-2 bg-zinc-950/90 backdrop-blur-xl p-2 rounded-2xl border border-white/5">
                  {/* Scan icon */}
                  <div className="flex items-center pl-3">
                    <div className="w-6 h-6 rounded-full border-2 border-white/20 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white/40" />
                    </div>
                  </div>

                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    onKeyDown={handleKeyDown}
                    placeholder="Scanner un Pokémon..."
                    className="flex-1 bg-transparent px-3 py-2.5 text-white placeholder-white/30 focus:outline-none text-lg"
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-2.5 rounded-xl font-bold text-white text-sm uppercase tracking-wider transition-all hover:scale-105 active:scale-95"
                    style={{
                      background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                      boxShadow: `0 0 30px ${primaryColor}50`
                    }}
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : 'SCAN'}
                  </button>
                </div>
              </div>

              {/* Suggestions */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                  {suggestions.map((s, i) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => search(s.name)}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-all ${
                        i === selectedIndex ? 'bg-white/10' : 'hover:bg-white/5'
                      }`}
                    >
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${s.url.split('/').slice(-2, -1)[0]}.png`}
                        alt="" className="w-10 h-10"
                      />
                      <span className="capitalize font-medium text-white">{s.name}</span>
                      {i === selectedIndex && <span className="ml-auto text-white/30 text-xs">ENTRÉE</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </form>

          {/* Main Content */}
          <div className="flex-1 flex items-center justify-center">

            {error && (
              <div className="text-center animate-fade-up">
                <div className="text-6xl mb-4">😢</div>
                <p className="text-red-400 text-xl mb-3">{error}</p>
                <button onClick={() => setError('')} className="text-white/50 hover:text-white text-sm transition-colors">Réessayer</button>
              </div>
            )}

            {loading && (
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-white/10 border-t-white/50 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full animate-pulse" style={{ background: primaryColor }} />
                </div>
              </div>
            )}

            {/* Welcome */}
            {!pokemon && !loading && !error && (
              <div className="w-full max-w-3xl">
                <p className="text-center text-white/30 text-sm mb-6 tracking-widest uppercase">Sélectionnez un Pokémon</p>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {FEATURED.map((p, i) => (
                    <button
                      key={p.id}
                      onClick={() => search(p.name)}
                      className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-3 transition-all duration-300 animate-fade-up hover:scale-105"
                      style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}
                    >
                      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `radial-gradient(circle at center, ${TYPE_COLORS[['electric', 'fire', 'psychic', 'ghost', 'dragon', 'water'][i]]}30, transparent)` }} />
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`}
                        alt={p.name}
                        className="w-full aspect-square object-contain group-hover:scale-110 transition-transform duration-500 relative z-10"
                      />
                      <p className="text-white/40 group-hover:text-white text-xs text-center capitalize transition-colors mt-1 relative z-10">{p.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pokemon Card - Ultra Premium */}
            {pokemon && !loading && (
              <div
                key={cardKey}
                className="animate-card-enter"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setMousePos({ x: 0.5, y: 0.5 })}
              >
                <div
                  className="relative w-[340px] transition-transform duration-150 ease-out cursor-pointer"
                  style={{
                    transform: `perspective(1000px) rotateY(${(mousePos.x - 0.5) * 25}deg) rotateX(${(0.5 - mousePos.y) * 25}deg)`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Outer glow */}
                  <div
                    className="absolute -inset-4 rounded-[32px] blur-2xl opacity-60"
                    style={{ background: `radial-gradient(ellipse at ${mousePos.x * 100}% ${mousePos.y * 100}%, ${primaryColor}80, transparent 70%)` }}
                  />

                  {/* Card Border - Animated gradient */}
                  <div
                    className="absolute -inset-[3px] rounded-[26px] animate-border-dance"
                    style={{ background: `linear-gradient(135deg, #ffd700, ${primaryColor}, #ffd700, ${secondaryColor}, #ffd700)`, backgroundSize: '300% 300%' }}
                  />

                  {/* Sparkles */}
                  <div className="absolute inset-0 rounded-[24px] overflow-hidden pointer-events-none z-30">
                    {sparkles.map(s => (
                      <div
                        key={s.id}
                        className="absolute rounded-full bg-white"
                        style={{
                          left: s.left,
                          top: s.top,
                          width: s.size,
                          height: s.size,
                          animation: `sparkle 2s ease-in-out infinite`,
                          animationDelay: s.delay,
                        }}
                      />
                    ))}
                  </div>

                  {/* Holographic overlay */}
                  <div
                    className="absolute inset-0 rounded-[24px] pointer-events-none z-20 holographic opacity-60"
                    style={{
                      backgroundPosition: `${mousePos.x * 100}% ${mousePos.y * 100}%`,
                      mixBlendMode: 'overlay',
                    }}
                  />

                  {/* Spotlight */}
                  <div
                    className="absolute inset-0 rounded-[24px] pointer-events-none z-20"
                    style={{
                      background: `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(255,255,255,0.4) 0%, transparent 50%)`,
                    }}
                  />

                  {/* Card */}
                  <div
                    className="relative rounded-[24px] overflow-hidden"
                    style={{ background: `linear-gradient(160deg, ${primaryColor}ee, ${primaryColor}aa 40%, ${secondaryColor}aa 60%, ${secondaryColor}ee)` }}
                  >
                    {/* Inner content */}
                    <div className="m-[6px] rounded-[20px] bg-zinc-950/60 backdrop-blur-md overflow-hidden">

                      {/* Header */}
                      <div className="flex items-center justify-between px-5 pt-4 pb-2">
                        <h2 className="text-white font-black text-xl capitalize tracking-tight">{pokemon.name}</h2>
                        <div className="flex items-center gap-2">
                          <span className="text-white/60 text-sm font-medium">HP</span>
                          <span className="text-white font-black text-3xl">{hpStat}</span>
                          {pokemon.types.map(t => (
                            <div
                              key={t.type.name}
                              className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg"
                              style={{ backgroundColor: TYPE_COLORS[t.type.name], boxShadow: `0 0 15px ${TYPE_COLORS[t.type.name]}` }}
                            >
                              <span className="text-[9px] font-bold text-white/90">{t.type.name.charAt(0).toUpperCase()}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Image */}
                      <div className="mx-4 rounded-xl overflow-hidden relative border-2 border-white/10">
                        {/* Gradient background */}
                        <div
                          className="absolute inset-0"
                          style={{ background: `linear-gradient(180deg, ${primaryColor}40 0%, ${secondaryColor}20 100%)` }}
                        />
                        {/* Pattern */}
                        <div className="absolute inset-0 opacity-10" style={{
                          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
                          backgroundSize: '12px 12px'
                        }} />
                        {/* Scan line effect */}
                        <div
                          className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white/50 to-transparent z-10"
                          style={{ animation: 'scan-line 2s linear infinite' }}
                        />
                        <img
                          src={imageUrl}
                          alt={pokemon.name}
                          className="relative w-full h-48 object-contain p-4 animate-float z-10"
                          style={{ filter: `drop-shadow(0 10px 30px ${primaryColor})` }}
                        />
                      </div>

                      {/* Info */}
                      <div className="px-5 pt-3 flex justify-between items-center text-[11px]">
                        <span className="text-white/50">N°{String(pokemon.id).padStart(3, '0')} · {TYPE_NAMES[primaryType]}</span>
                        <span className="text-white/50">{(pokemon.height / 10).toFixed(1)}m · {(pokemon.weight / 10).toFixed(1)}kg</span>
                      </div>

                      {/* Stats */}
                      <div className="px-5 pt-3 pb-4 space-y-2">
                        {pokemon.stats.map((s, i) => (
                          <div key={s.stat.name} className="flex items-center gap-3 animate-slide-in" style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}>
                            <div className="w-20 text-right">
                              <span className="text-white/40 text-[10px] uppercase tracking-wider">
                                {s.stat.name.replace('-', ' ').replace('special', 'sp.')}
                              </span>
                            </div>
                            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full relative overflow-hidden"
                                style={{
                                  width: `${Math.min(s.base_stat / 150 * 100, 100)}%`,
                                  background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
                                }}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                              </div>
                            </div>
                            <span className="w-8 text-white font-bold text-sm">{s.base_stat}</span>
                          </div>
                        ))}
                      </div>

                    </div>
                  </div>

                  {/* Edge shine */}
                  <div
                    className="absolute inset-0 rounded-[24px] pointer-events-none"
                    style={{
                      background: `linear-gradient(${105 + (mousePos.x - 0.5) * 60}deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%)`,
                    }}
                  />
                </div>
              </div>
            )}

          </div>

          {/* Footer */}
          <footer className="text-center py-2">
            <a href="https://pokeapi.co" target="_blank" rel="noopener noreferrer" className="text-white/10 hover:text-white/30 text-xs transition-colors">PokéAPI</a>
          </footer>

        </div>
      </div>
    </div>
  )
}
