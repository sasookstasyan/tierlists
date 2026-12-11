import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const STORAGE_KEYS = {
  lists: 'tierly-lists',
  likes: 'tierly-likes',
  favorites: 'tierly-favorites',
  ratings: 'tierly-ratings',
  profile: 'tierly-profile',
}

const tierColors = {
  S: '#ff795e',
  A: '#f5b84b',
  B: '#9abf72',
  C: '#7fa9d8',
  D: '#a99ad4',
}

const starterLists = [
  {
    id: 'coffee',
    title: 'Кофейный рейтинг: от «вау» до «никогда снова»',
    category: 'Еда и напитки',
    creator: 'mila.jpg',
    avatar: 'М',
    cover: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=85',
    description: 'Мой честный рейтинг напитков, которыми я спасаюсь по утрам.',
    votes: 284,
    likes: 52,
    rows: [
      { tier: 'S', items: [{ name: 'Капучино', image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=360&q=80' }, { name: 'Флэт уайт', image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'A', items: [{ name: 'Матча', image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'B', items: [{ name: 'Американо', image: 'https://images.unsplash.com/photo-1551030173-122aabc4489c?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'C', items: [{ name: 'Раф', image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'D', items: [] },
    ],
  },
  {
    id: 'films',
    title: 'Фильмы, которые хочется пересматривать',
    category: 'Кино',
    creator: 'artem.exe',
    avatar: 'А',
    cover: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=85',
    description: 'От уютной классики до фильмов, после которых молчишь в титрах.',
    votes: 196,
    likes: 38,
    rows: [
      { tier: 'S', items: [{ name: 'Интерстеллар', image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'A', items: [{ name: 'Гранд Будапешт', image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=360&q=80' }, { name: 'Ла-Ла Ленд', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'B', items: [{ name: 'Дюна', image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'C', items: [] },
      { tier: 'D', items: [] },
    ],
  },
  {
    id: 'weekend',
    title: 'Идеальный выходной: собираем по кусочкам',
    category: 'Образ жизни',
    creator: 'sonya.sun',
    avatar: 'С',
    cover: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=85',
    description: 'Субъективно и очень уютно: как выглядит мой идеальный день.',
    votes: 142,
    likes: 24,
    rows: [
      { tier: 'S', items: [{ name: 'Долгий завтрак', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'A', items: [{ name: 'Прогулка', image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'B', items: [{ name: 'Книжный', image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=360&q=80' }] },
      { tier: 'C', items: [] },
      { tier: 'D', items: [] },
    ],
  },
]

const emptyRows = ['S', 'A', 'B', 'C', 'D'].map((tier) => ({ tier, items: [] }))

function readStorage(key, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function Icon({ name, size = 20, ...props }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
    bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" />,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M4 20h16" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    menu: <><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></>,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}

function App() {
  const [customLists, setCustomLists] = useState(() => readStorage(STORAGE_KEYS.lists, []))
  const [likes, setLikes] = useState(() => readStorage(STORAGE_KEYS.likes, []))
  const [favorites, setFavorites] = useState(() => readStorage(STORAGE_KEYS.favorites, []))
  const [ratings, setRatings] = useState(() => readStorage(STORAGE_KEYS.ratings, {}))
  const [profile, setProfile] = useState(() => readStorage(STORAGE_KEYS.profile, { name: 'Мой профиль' }))
  const [page, setPage] = useState('home')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Все темы')
  const [detail, setDetail] = useState(null)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [editor, setEditor] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editorCategory, setEditorCategory] = useState('Другое')
  const [rows, setRows] = useState(emptyRows)
  const [looseItems, setLooseItems] = useState([])
  const [error, setError] = useState('')
  const fileInput = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    const handleStorageError = () => setError('Не удалось сохранить данные. Возможно, хранилище браузера переполнено.')
    window.addEventListener('tierly-storage-error', handleStorageError)
    return () => window.removeEventListener('tierly-storage-error', handleStorageError)
  }, [])

  const allLists = useMemo(() => [...customLists, ...starterLists], [customLists])
  const categories = ['Все темы', ...new Set(allLists.map((item) => item.category))]
  const currentUser = profile.name || 'Мой профиль'

  useEffect(() => {
    const values = [
      [STORAGE_KEYS.lists, customLists],
      [STORAGE_KEYS.likes, likes],
      [STORAGE_KEYS.favorites, favorites],
      [STORAGE_KEYS.ratings, ratings],
      [STORAGE_KEYS.profile, profile],
    ]
    try {
      values.forEach(([key, value]) => window.localStorage.setItem(key, JSON.stringify(value)))
    } catch {
      window.dispatchEvent(new Event('tierly-storage-error'))
    }
  }, [customLists, likes, favorites, ratings, profile])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  function notify(message) {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }

  const visibleLists = useMemo(() => {
    let result = allLists
    if (page === 'mine') result = customLists
    if (page === 'favorites') result = allLists.filter((item) => favorites.includes(item.id))
    if (category !== 'Все темы' && page === 'home') result = result.filter((item) => item.category === category)
    if (query.trim()) {
      const search = query.trim().toLowerCase()
      result = result.filter((item) => `${item.title} ${item.category} ${item.creator}`.toLowerCase().includes(search))
    }
    return result
  }, [allLists, customLists, favorites, page, category, query])

  function toggleList(setter, id) {
    setter((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  }

  function openEditor() {
    setTitle('')
    setDescription('')
    setEditorCategory('Другое')
    setRows(emptyRows.map((row) => ({ ...row, items: [] })))
    setLooseItems([])
    setError('')
    setEditor(true)
    setPage('create')
  }

  async function addImages(files) {
    const selected = Array.from(files || [])
    for (const file of selected) {
      if (!file.type.startsWith('image/')) {
        setError(`${file.name}: выберите файл изображения.`)
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name}: размер изображения должен быть меньше 5 МБ.`)
        continue
      }
      try {
        const image = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = () => reject(new Error('Не удалось прочитать изображение.'))
          reader.readAsDataURL(file)
        })
        setLooseItems((items) => [...items, { id: crypto.randomUUID(), name: file.name.replace(/\.[^.]+$/, ''), image }])
        setError('')
      } catch (uploadError) {
        setError(uploadError.message)
      }
    }
    if (fileInput.current) fileInput.current.value = ''
  }

  function placeItem(item, tier) {
    setLooseItems((items) => items.filter((entry) => entry.id !== item.id))
    setRows((current) => current.map((row) => row.tier === tier ? { ...row, items: [...row.items.filter((entry) => entry.id !== item.id), item] } : { ...row, items: row.items.filter((entry) => entry.id !== item.id) }))
  }

  function removeItem(item) {
    setRows((current) => current.map((row) => ({ ...row, items: row.items.filter((entry) => entry.id !== item.id) })))
    setLooseItems((items) => [...items, item])
  }

  function saveList(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Добавьте название тирлиста.')
      return
    }
    const list = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim() || 'Мой новый тирлист — оценивайте и делитесь своим мнением.',
      category: editorCategory,
      creator: currentUser,
      avatar: currentUser.slice(0, 1).toUpperCase(),
      cover: rows.flatMap((row) => row.items)[0]?.image || 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=85',
      votes: 0,
      rows: rows.map((row) => ({ ...row, items: row.items.map(({ id: _id, ...item }) => item) })),
    }
    setCustomLists((items) => [list, ...items])
    setEditor(false)
    setPage('mine')
    setCategory('Все темы')
    notify('Тирлист сохранён в твоём профиле')
  }

  const pageTitles = {
    home: ['Тирлисты сообщества', 'Находи интересное, делись своим мнением и сохраняй любимое.'],
    mine: ['Мои тирлисты', 'Всё, что ты создал — в одном месте.'],
    favorites: ['Избранное', 'Тирлисты, к которым хочется вернуться.'],
  }

  if (editor) {
    return (
      <div className="app-shell editor-shell">
        <header className="editor-topbar">
          <button className="brand" onClick={() => { setEditor(false); setPage('home') }} aria-label="На главную"><span className="brand-mark"><Icon name="layers" size={21} /></span><span>tierly<span className="brand-dot">.</span></span></button>
          <span className="save-status"><span className="status-dot" /> Сохранение на устройстве</span>
          <button className="button button-primary" onClick={saveList}><Icon name="check" size={17} /> Опубликовать тирлист</button>
        </header>
        <main className="editor-main">
          <div className="editor-heading">
            <button className="back-link" onClick={() => { setEditor(false); setPage('home') }}>← Назад к сообществу</button>
            <div className="eyebrow"><Icon name="sparkles" size={15} /> КОНСТРУКТОР ТИРЛИСТОВ</div>
            <h1>Собери свою <span>шкалу вкуса.</span></h1>
            <p>Добавь фотографии, а затем перетащи их на нужный уровень.</p>
          </div>
          <form className="builder-card" onSubmit={saveList}>
            <div className="builder-fields">
              <label className="field-label">Название тирлиста<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Например, лучшие завтраки в городе" maxLength={90} /></label>
              <label className="field-label">Тема<select value={editorCategory} onChange={(event) => setEditorCategory(event.target.value)}>{['Другое', 'Еда и напитки', 'Кино', 'Музыка', 'Игры', 'Образ жизни', 'Путешествия', 'Спорт'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="field-label field-description">Короткое описание<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Расскажи, по какому принципу расставлял..." rows="2" maxLength={180} /></label>
            </div>
            <div className="tier-board">
              {rows.map((row) => (
                <div className="tier-row" key={row.tier} onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
                  event.preventDefault()
                  const item = [...looseItems, ...rows.flatMap((tierRow) => tierRow.items)].find((entry) => entry.id === event.dataTransfer.getData('text/plain'))
                  if (item) placeItem(item, row.tier)
                }}>
                  <div className="tier-label" style={{ backgroundColor: tierColors[row.tier] }}>{row.tier}</div>
                  <div className="tier-items">
                    {row.items.map((item) => <div className="builder-item" key={item.id} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)}><img src={item.image} alt={item.name} /><span title={item.name}>{item.name}</span><button type="button" onClick={() => removeItem(item)} aria-label={`Убрать ${item.name}`}><Icon name="close" size={14} /></button></div>)}
                    {!row.items.length && <span className="drop-hint">Перетащи фото сюда</span>}
                  </div>
                </div>
              ))}
            </div>
            <div className="upload-section">
              <div className="upload-heading"><div><h3>Твои фотографии</h3><p>Загрузи картинки, до 5 МБ каждая</p></div><button type="button" className="button button-outline" onClick={() => fileInput.current?.click()}><Icon name="upload" size={17} /> Добавить фото</button><input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(event) => addImages(event.target.files)} /></div>
              {looseItems.length ? <div className="loose-items">{looseItems.map((item) => <div className="loose-item" key={item.id} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)}><img src={item.image} alt={item.name} /><span>{item.name}</span></div>)}</div> : <button type="button" className="upload-dropzone" onClick={() => fileInput.current?.click()}><span className="upload-icon"><Icon name="upload" size={22} /></span><strong>Перетащи фото сюда</strong><span>или нажми, чтобы выбрать на устройстве</span></button>}
              {error && <p className="form-error">{error}</p>}
            </div>
            <div className="builder-footer"><span>💡 Совет: можно перетаскивать фото между уровнями</span><button className="button button-primary" type="submit">Сохранить тирлист <Icon name="arrow" size={17} /></button></div>
          </form>
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <button className="brand" onClick={() => { setPage('home'); setMobileNav(false) }}><span className="brand-mark"><Icon name="layers" size={21} /></span><span>tierly<span className="brand-dot">.</span></span></button>
        <div className="sidebar-label">МЕНЮ</div>
        <nav className="side-nav">
          <button className={page === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => { setPage('home'); setMobileNav(false) }}><Icon name="grid" /> Обзор <span className="nav-indicator" /></button>
          <button className={page === 'mine' ? 'nav-item active' : 'nav-item'} onClick={() => { setPage('mine'); setMobileNav(false) }}><Icon name="layers" /> Мои тирлисты {customLists.length > 0 && <span className="nav-count">{customLists.length}</span>}</button>
          <button className={page === 'favorites' ? 'nav-item active' : 'nav-item'} onClick={() => { setPage('favorites'); setMobileNav(false) }}><Icon name="heart" /> Избранное {favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}</button>
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-prompt"><span className="prompt-sparkle"><Icon name="sparkles" size={18} /></span><h3>Есть своё мнение?</h3><p>Создай тирлист и покажи всем, как оно на самом деле.</p><button onClick={openEditor}>Создать тирлист <Icon name="arrow" size={15} /></button></div>
        <div className="sidebar-bottom"><button className={`profile-link ${page === 'profile' ? 'active' : ''}`} onClick={() => { setPage('profile'); setMobileNav(false) }}><span className="profile-avatar">{currentUser.slice(0, 1).toUpperCase()}</span><span className="profile-copy"><strong>{currentUser}</strong><small>Локальный профиль</small></span><span className="profile-more">···</span></button><div className="local-note"><span /> Данные хранятся на этом устройстве</div></div>
      </aside>
      {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Закрыть меню" />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Открыть меню"><Icon name="menu" /></button><div className="breadcrumb">Сообщество <span>/</span> <strong>{page === 'home' ? 'Обзор' : page === 'mine' ? 'Мои тирлисты' : page === 'favorites' ? 'Избранное' : 'Профиль'}</strong></div><div className="topbar-actions"><label className="searchbox"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти тирлист..." /><kbd>⌘ K</kbd></label><button className="top-create button button-primary" onClick={openEditor}><Icon name="plus" size={17} /> Создать</button><button className="top-avatar" onClick={() => setPage('profile')} aria-label="Профиль">{currentUser.slice(0, 1).toUpperCase()}</button></div></header>
        {page === 'profile' ? (
          <section className="content profile-page">
            <div className="profile-cover"><div className="profile-large-avatar">{currentUser.slice(0, 1).toUpperCase()}</div><div><span className="eyebrow">ТВОЁ ПРОСТРАНСТВО</span><h1>{currentUser}</h1><p>Локальный профиль · только для тебя</p></div></div>
            <div className="profile-stats"><div><strong>{customLists.length}</strong><span>тирлистов</span></div><div><strong>{likes.length}</strong><span>лайков</span></div><div><strong>{favorites.length}</strong><span>в избранном</span></div></div>
            <div className="profile-settings"><div><h2>Настройки профиля</h2><p>Имя и твои действия сохраняются только в этом браузере.</p></div><label className="field-label">Имя профиля<input value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} placeholder="Как тебя называть?" maxLength={28} /></label></div>
          </section>
        ) : (
          <section className="content">
            {page === 'home' && <div className="welcome-banner"><div className="welcome-copy"><div className="eyebrow"><span className="live-dot" /> ТВОЯ ШКАЛА — ТВОИ ПРАВИЛА</div><h1>У всего есть<br /><span>своё место.</span></h1><p>Собирай рейтинги, спорь о вкусах и находи людей, которые думают так же (или совсем иначе).</p><button className="button button-light" onClick={openEditor}>Создать свой тирлист <Icon name="arrow" size={17} /></button><div className="banner-note"><Icon name="sparkles" size={14} /> Начни с того, что любишь</div></div><div className="welcome-art" aria-hidden="true"><div className="art-glow" /><div className="art-card art-card-back"><span>A</span><div className="art-line" /><div className="art-line short" /></div><div className="art-card art-card-front"><div className="art-card-top"><span>МОЙ ТОП</span><Icon name="star" size={15} /></div><div className="art-tier"><b>S</b><span>✦ ✦ ✦</span></div><div className="art-tier"><b>A</b><span>✦ ✦</span></div><div className="art-tier"><b>B</b><span>✦</span></div><div className="art-signature">собрано с ♥</div></div><div className="art-floating">✳</div></div></div>}
            <div className="section-heading"><div><div className="eyebrow">{page === 'home' ? 'ЛЕНТА СООБЩЕСТВА' : page === 'mine' ? 'ТВОЯ КОЛЛЕКЦИЯ' : 'СОХРАНЁННОЕ'}</div><h2>{pageTitles[page]?.[0]}</h2><p>{pageTitles[page]?.[1]}</p></div>{page === 'home' && <button className="text-button" onClick={() => setCategory('Все темы')}>Смотреть всё <Icon name="arrow" size={16} /></button>}</div>
            {page === 'home' && <div className="category-row">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>{item === 'Все темы' && <span className="chip-spark">✳</span>}{item}</button>)}</div>}
            {visibleLists.length ? <div className="list-grid">            {visibleLists.map((list, index) => <article className="list-card" key={list.id} style={{ '--card-delay': `${index * 55}ms` }}><button className="card-cover" onClick={() => setDetail(list)} aria-label={`Открыть тирлист «${list.title}»`}><img src={list.cover} alt="" /><span className="cover-category">{list.category}</span><span className="cover-open"><Icon name="arrow" size={18} /></span></button><div className="card-content"><div className="card-creator"><span className="mini-avatar">{list.avatar || list.creator.slice(0, 1).toUpperCase()}</span><span>{list.creator}</span><span className="creator-dot">·</span><span>{list.votes + (ratings[list.id] ? 1 : 0)} оценок</span></div><button className="card-title" onClick={() => setDetail(list)}>{list.title}</button><p className="card-description">{list.description}</p><div className="mini-tier-preview">{list.rows.slice(0, 3).map((row) => <div className="mini-tier-row" key={row.tier}><b style={{ backgroundColor: tierColors[row.tier] }}>{row.tier}</b><span>{row.items.slice(0, 3).map((item, itemIndex) => <img src={item.image} alt="" key={`${item.name}-${itemIndex}`} />)}{row.items.length > 3 && <i>+{row.items.length - 3}</i>}{row.items.length === 0 && <i className="empty-dot">·</i>}</span></div>)}</div><div className="card-footer"><button className={`card-action ${likes.includes(list.id) ? 'liked' : ''}`} onClick={() => toggleList(setLikes, list.id)} aria-label={likes.includes(list.id) ? 'Убрать лайк' : 'Поставить лайк'}><Icon name="heart" size={17} /><span>{(list.likes || 0) + (likes.includes(list.id) ? 1 : 0)}</span></button><button className="rate-action" onClick={() => setDetail(list)}><Icon name="star" size={15} /> {ratings[list.id] ? `Твоя оценка: ${ratings[list.id]}/5` : 'Оценить'}</button><button className={`bookmark-action ${favorites.includes(list.id) ? 'saved' : ''}`} onClick={() => { toggleList(setFavorites, list.id); notify(favorites.includes(list.id) ? 'Удалено из избранного' : 'Добавлено в избранное') }} aria-label={favorites.includes(list.id) ? 'Удалить из избранного' : 'В избранное'}><Icon name="bookmark" size={18} /></button></div></div></article>)}</div> : <div className="empty-state"><span className="empty-icon"><Icon name={page === 'favorites' ? 'heart' : page === 'mine' ? 'layers' : 'search'} size={25} /></span><h3>{page === 'favorites' ? 'Пока ничего не сохранено' : page === 'mine' ? 'Твоя первая идея ждёт' : 'Ничего не нашлось'}</h3><p>{page === 'favorites' ? 'Нажимай на закладку у понравившихся тирлистов — они появятся здесь.' : page === 'mine' ? 'Создай тирлист и собери собственный рейтинг.' : 'Попробуй изменить запрос или выбрать другую тему.'}</p>{page === 'mine' && <button className="button button-primary" onClick={openEditor}><Icon name="plus" size={17} /> Создать тирлист</button>}</div>}
          </section>
        )}
        <footer className="page-footer"><span>tierly<span className="brand-dot">.</span></span><span>Собрано по вкусу. Сохранено у тебя.</span><span>© 2025</span></footer>
      </main>
      {detail && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null) }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close" onClick={() => setDetail(null)} aria-label="Закрыть"><Icon name="close" /></button><img className="detail-cover" src={detail.cover} alt="" /><div className="detail-body"><span className="cover-category detail-category">{detail.category}</span><div className="card-creator"><span className="mini-avatar">{detail.avatar || detail.creator.slice(0, 1).toUpperCase()}</span><span>{detail.creator}</span><span className="creator-dot">·</span><span>{detail.votes} оценок</span></div><h2 id="detail-title">{detail.title}</h2><p className="detail-description">{detail.description}</p><div className="detail-tiers">{detail.rows.map((row) => <div className="detail-tier" key={row.tier}><b style={{ backgroundColor: tierColors[row.tier] }}>{row.tier}</b><div>{row.items.length ? row.items.map((item, index) => <span className="detail-item" key={`${item.name}-${index}`}><img src={item.image} alt="" />{item.name}</span>) : <span className="no-items">Пока пусто</span>}</div></div>)}</div><div className="rating-panel"><div><strong>Как тебе этот тирлист?</strong><span>Твоя оценка сохранится в профиле</span></div><div className="rating-stars">{[1, 2, 3, 4, 5].map((score) => <button key={score} className={score <= (ratings[detail.id] || 0) ? 'star-selected' : ''} onClick={() => { setRatings((current) => ({ ...current, [detail.id]: score })); notify(`Твоя оценка: ${score} из 5`) }} aria-label={`Оценить на ${score}`}><Icon name="star" size={24} /></button>)}</div></div><div className="detail-actions"><button className={`button ${likes.includes(detail.id) ? 'button-liked' : 'button-outline'}`} onClick={() => toggleList(setLikes, detail.id)}><Icon name="heart" size={17} /> {likes.includes(detail.id) ? 'Нравится' : 'Поставить лайк'}</button><button className={`button ${favorites.includes(detail.id) ? 'button-saved' : 'button-outline'}`} onClick={() => { toggleList(setFavorites, detail.id); notify(favorites.includes(detail.id) ? 'Удалено из избранного' : 'Добавлено в избранное') }}><Icon name="bookmark" size={17} /> {favorites.includes(detail.id) ? 'В избранном' : 'В избранное'}</button></div></div></section></div>}
      {error && !editor && <div className="toast toast-error"><span>{error}</span><button onClick={() => setError('')} aria-label="Закрыть"><Icon name="close" size={16} /></button></div>}
      {toast && <div className="toast"><Icon name="check" size={17} /><span>{toast}</span></div>}
    </div>
  )
}

export default App
