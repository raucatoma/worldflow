import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, Volume2, X, Trash2, BookOpen, BarChart3, Layers, Sparkles, Copy, RotateCcw, GripVertical } from 'lucide-react'

const starterWords = [
  {id:1,en:'although',es:'aunque',type:'conjunction',deck:'Useful words'},
  {id:2,en:'improve',es:'mejorar',type:'verb',deck:'Useful words'},
  {id:3,en:'freedom',es:'libertad',type:'noun',deck:'Useful words'},
  {id:4,en:'perhaps',es:'quizás',type:'adverb',deck:'Useful words'},
  {id:5,en:'achieve',es:'lograr',type:'verb',deck:'Useful words'},
  {id:6,en:'environment',es:'entorno / medioambiente',type:'noun',deck:'Useful words'},
  {id:7,en:'wonder',es:'preguntarse',type:'verb',deck:'Useful words'},
  {id:8,en:'comfortable',es:'cómodo',type:'adjective',deck:'Useful words'},
  {id:9,en:'instead',es:'en lugar de',type:'adverb',deck:'Useful words'},
  {id:10,en:'experience',es:'experiencia',type:'noun / verb',deck:'Useful words'},
  {id:11,en:'quickly',es:'rápidamente',type:'adverb',deck:'Useful words'},
  {id:12,en:'because',es:'porque',type:'conjunction',deck:'Useful words'}
]
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }

export default function App() {
  const [words,setWords] = useState(() => read('wf_words', starterWords))
  const [counts,setCounts] = useState(() => read('wf_counts', {}))
  const [history,setHistory] = useState(() => read('wf_history', []))
  const [sentence,setSentence] = useState([])
  const [query,setQuery] = useState('')
  const [deck,setDeck] = useState('All words')
  const [tab,setTab] = useState('builder')
  const [showAdd,setShowAdd] = useState(false)
  const [newWord,setNewWord] = useState({en:'',es:'',type:'noun',deck:'My words'})
  const [notice,setNotice] = useState('')
  const [flipped,setFlipped] = useState({})
  const [draggedWord,setDraggedWord] = useState(null)
  const [draggedChip,setDraggedChip] = useState(null)

  useEffect(()=>localStorage.setItem('wf_words',JSON.stringify(words)),[words])
  useEffect(()=>localStorage.setItem('wf_counts',JSON.stringify(counts)),[counts])
  useEffect(()=>localStorage.setItem('wf_history',JSON.stringify(history)),[history])
  const decks = useMemo(()=>['All words',...new Set(words.map(w=>w.deck))],[words])
  const filtered = words.filter(w => (deck==='All words'||w.deck===deck) && `${w.en} ${w.es} ${w.type}`.toLowerCase().includes(query.toLowerCase()))
  const sentenceText = sentence.map(w=>w.en).join(' ')
  const addToSentence = w => setSentence(s=>[...s,{...w,uid:crypto.randomUUID()}])
  const speak = word => { if ('speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(word)) } }
  const removeWord = id => {
    if (!window.confirm('¿Eliminar esta palabra del vocabulario?')) return
    setWords(old=>old.filter(w=>w.id!==id))
    setSentence(old=>old.filter(w=>w.id!==id))
  }
  const moveSentenceItem = (from,to) => {
    if (from===null || to===null || from===to) return
    setSentence(old=>{const next=[...old]; const [item]=next.splice(from,1); next.splice(to,0,item); return next})
  }
  const formSentence = async () => {
    if (!sentence.length) return
    const unique = [...new Set(sentence.map(w=>w.id))]
    setCounts(old=>{const next={...old}; unique.forEach(id=>next[id]=(next[id]||0)+1); return next})
    setHistory(old=>[{id:Date.now(),text:sentenceText,words:unique,date:new Date().toISOString()},...old])
    try { await navigator.clipboard.writeText(sentenceText); setNotice('Oración copiada. Pegala en ChatGPT para pedir una corrección.') }
    catch { setNotice('Oración registrada. Podés copiarla manualmente.') }
  }
  const addWord = e => {
    e.preventDefault()
    if (!newWord.en.trim() || !newWord.es.trim()) return
    setWords(old=>[...old,{...newWord,id:Math.max(0,...old.map(w=>w.id))+1,en:newWord.en.trim(),es:newWord.es.trim()}])
    setNewWord({en:'',es:'',type:'noun',deck:'My words'}); setShowAdd(false)
  }
  const weekly = history.filter(h=>Date.now()-new Date(h.date).getTime()<7*86400000)
  const monthly = history.filter(h=>Date.now()-new Date(h.date).getTime()<30*86400000)
  const ranking = period => {
    const ids=period.flatMap(h=>h.words)
    return Object.entries(ids.reduce((a,id)=>(a[id]=(a[id]||0)+1,a),{})).map(([id,n])=>({word:words.find(w=>w.id===Number(id)),n})).filter(x=>x.word).sort((a,b)=>b.n-a.n).slice(0,5)
  }

  return <div className="app">
    <header><div className="brand"><div className="logo"><Sparkles size={19}/></div><div><b>wordflow</b><small>your English playground</small></div></div><button className="avatar" onClick={()=>setTab('stats')}>WF</button></header>
    <main>
      <section className="hero"><div><span className="eyebrow">LEARN BY CREATING</span><h1>Build a sentence.<br/><em>Explore English.</em></h1><p>Elegí palabras, probá combinaciones y expresá lo que quieras. Sin niveles ni límites.</p></div><div className="hero-art">Aa<span>✦</span></div></section>
      <nav className="tabs"><button className={tab==='builder'?'active':''} onClick={()=>setTab('builder')}><Layers size={16}/> Crear</button><button className={tab==='library'?'active':''} onClick={()=>setTab('library')}><BookOpen size={16}/> Vocabulario</button><button className={tab==='stats'?'active':''} onClick={()=>setTab('stats')}><BarChart3 size={16}/> Estadísticas</button></nav>
      {tab==='builder' && <div className="content">
        <div className="section-heading"><div><span className="eyebrow">01 — YOUR SENTENCE</span><h2>Armá tu oración</h2></div><button className="text-btn" onClick={()=>{setSentence([]);setFlipped({})}}><RotateCcw size={14}/> Limpiar</button></div>
        <div className="sentence-box" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(draggedWord){addToSentence(draggedWord);setDraggedWord(null)}}}>
          <div className="sentence-label">YOUR WORDS</div>
          {sentence.length===0?<p className="placeholder">Arrastrá palabras acá o tocá una tarjeta para agregarla...</p>:
          <div className="chips">{sentence.map((w,i)=><div className="chip-wrap" key={w.uid} draggable onDragStart={()=>setDraggedChip(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();moveSentenceItem(draggedChip,i);setDraggedChip(null)}} onDragEnd={()=>setDraggedChip(null)}>
            <button className={`chip ${flipped[w.uid]?'flipped':''}`} onClick={()=>setFlipped(old=>({...old,[w.uid]:!old[w.uid]}))} title="Tocá para ver la traducción">
              <GripVertical size={12}/><span>{flipped[w.uid]?w.es:w.en}</span>
            </button>
            <button className="chip-remove" aria-label="Quitar palabra" onClick={()=>setSentence(s=>s.filter(x=>x.uid!==w.uid))}><X size={12}/></button>
          </div>)}</div>}
          <div className="sentence-hint">Tocá una tarjeta para ver su traducción · Arrastralas para cambiar el orden</div>
          <div className="sentence-actions"><span>{sentence.length} palabras</span><button className="primary" disabled={!sentence.length} onClick={formSentence}>Formar oración <span>↗</span></button></div>
        </div>
        {notice && <div className="notice" onClick={()=>setNotice('')}>{notice} <X size={14}/></div>}
        <div className="section-heading library-head"><div><span className="eyebrow">02 — WORD LIBRARY</span><h2>Explorá palabras</h2></div><button className="add-btn" onClick={()=>setShowAdd(true)}><Plus size={16}/> Agregar</button></div>
        <div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar en inglés o español..."/></div>
        <div className="deck-row">{decks.map(d=><button key={d} className={deck===d?'selected':''} onClick={()=>setDeck(d)}>{d}</button>)}</div>
        <p className="drag-hint">Arrastrá una palabra a tu oración o tocala para agregarla.</p>
        <div className="word-list">{filtered.map(w=><div className="word-card" key={w.id} draggable onDragStart={()=>setDraggedWord(w)} onDragEnd={()=>setDraggedWord(null)} onClick={()=>addToSentence(w)}>
          <div className="word-main"><b>{w.en}</b><span>{w.es}</span></div><div className="word-meta"><small>{w.type}</small><small>usada {counts[w.id]||0}×</small><div className="word-buttons"><button aria-label="Pronunciar" onClick={e=>{e.stopPropagation();speak(w.en)}}><Volume2 size={16}/></button><button aria-label="Eliminar palabra" onClick={e=>{e.stopPropagation();removeWord(w.id)}}><Trash2 size={15}/></button></div></div>
        </div>)}</div>
        {filtered.length===0&&<p className="empty">No encontramos palabras con esa búsqueda.</p>}
      </div>}
      {tab==='library' && <div className="content"><div className="section-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h2>Tu vocabulario</h2></div><button className="add-btn" onClick={()=>setShowAdd(true)}><Plus size={16}/> Agregar</button></div><p className="subtext">{words.length} palabras guardadas. Podés sumar vocabulario de tus libros y organizarlo por mazos.</p><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar palabra..."/></div><div className="word-list">{filtered.map(w=><div className="word-card" key={w.id}><div className="word-main"><b>{w.en}</b><span>{w.es}</span></div><div className="word-meta"><small>{w.deck}</small><small>{counts[w.id]||0} usos</small><div className="word-buttons"><button onClick={()=>speak(w.en)}><Volume2 size={16}/></button><button onClick={()=>removeWord(w.id)}><Trash2 size={15}/></button></div></div></div>)}</div></div>}
      {tab==='stats' && <div className="content"><span className="eyebrow">YOUR ACTIVITY</span><h2>Tu recorrido</h2><div className="stats-grid"><div className="stat"><small>Palabras guardadas</small><strong>{words.length}</strong></div><div className="stat"><small>Oraciones creadas</small><strong>{history.length}</strong></div><div className="stat"><small>Esta semana</small><strong>{weekly.length}</strong></div><div className="stat"><small>Este mes</small><strong>{monthly.length}</strong></div></div><div className="rank-box"><h3>Más usadas esta semana</h3>{ranking(weekly).length?ranking(weekly).map(x=><div className="rank-row" key={x.word.id}><span>{x.word.en}</span><b>{x.n}×</b></div>):<p className="empty">Todavía no hay actividad esta semana.</p>}</div><div className="rank-box"><h3>Más usadas este mes</h3>{ranking(monthly).length?ranking(monthly).map(x=><div className="rank-row" key={x.word.id}><span>{x.word.en}</span><b>{x.n}×</b></div>):<p className="empty">Todavía no hay actividad este mes.</p>}</div><div className="rank-box"><h3>Oraciones recientes</h3>{history.slice(0,8).map(h=><div className="history-row" key={h.id}><span>{h.text}</span><small>{new Date(h.date).toLocaleDateString('es-AR')}</small></div>)}</div></div>}
    </main>
    {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><form className="modal" onSubmit={addWord} onClick={e=>e.stopPropagation()}><div className="modal-title"><h2>Nueva palabra</h2><button type="button" onClick={()=>setShowAdd(false)}><X/></button></div><label>Palabra en inglés<input autoFocus value={newWord.en} onChange={e=>setNewWord({...newWord,en:e.target.value})} placeholder="e.g. curious" required/></label><label>Traducción<input value={newWord.es} onChange={e=>setNewWord({...newWord,es:e.target.value})} placeholder="e.g. curioso" required/></label><label>Categoría<select value={newWord.type} onChange={e=>setNewWord({...newWord,type:e.target.value})}><option>noun</option><option>verb</option><option>adjective</option><option>adverb</option><option>pronoun</option><option>preposition</option><option>conjunction</option><option>expression</option></select></label><label>Mazo<input value={newWord.deck} onChange={e=>setNewWord({...newWord,deck:e.target.value})} placeholder="My words"/></label><button className="primary full" type="submit">Guardar palabra</button></form></div>}
    <footer>WORD FLOW <span>·</span> LEARN AT YOUR OWN PACE</footer>
  </div>
}
