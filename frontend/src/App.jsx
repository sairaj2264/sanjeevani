import { useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabaseClient.js'

const routeFromHash = () => {
  const route = window.location.hash.slice(1)
  return ['/signup', '/login', '/dashboard', '/parser', '/history'].includes(route) ? route : '/'
}

function Icon({ name, size = 20, className = '' }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    heart: <path d="M20.8 8.7c0 5.5-8.8 10.3-8.8 10.3S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z" />,
    leaf: <><path d="M20 4c-7.7 0-13 2.6-13 8a5 5 0 0 0 5 5c5.4 0 8-5.3 8-13Z" /><path d="M4 21c2.5-5.2 6.3-8.5 12-11" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    chart: <><path d="M4 19V5" /><path d="M4 19h17" /><path d="m7 15 4-4 3 2 5-6" /></>,
    scale: <><path d="M12 3v18" /><path d="M5 6h14" /><path d="M5 6 2 12h6L5 6Z" /><path d="m19 6-3 6h6l-3-6Z" /><path d="M7 21h10" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>{paths[name] || paths.sparkle}</svg>
}

function Brand({ light = false }) {
  return <span className={`inline-flex items-center gap-2 font-display text-lg font-bold tracking-[-.06em] ${light ? 'text-white' : 'text-ink'}`}><span className="grid size-8 place-items-center rounded-xl bg-mint text-[#073d38]"><Icon name="leaf" size={19} /></span>sanjeevani</span>
}

function RouteLink({ to, navigate, className = '', children, ...props }) {
  return <a href={`#${to}`} className={className} onClick={(event) => { event.preventDefault(); navigate(to) }} {...props}>{children}</a>
}

function App() {
  const [path, setPath] = useState(routeFromHash)
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)

  const navigate = (to) => {
    window.history.pushState({}, '', `#${to}`)
    setPath(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const syncPath = () => setPath(routeFromHash())
    window.addEventListener('popstate', syncPath)
    window.addEventListener('hashchange', syncPath)
    return () => { window.removeEventListener('popstate', syncPath); window.removeEventListener('hashchange', syncPath) }
  }, [])

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return undefined }
    let mounted = true
    supabase.auth.getSession().then(({ data }) => { if (mounted) { setSession(data.session); setAuthReady(true) } })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => { setSession(nextSession); setAuthReady(true) })
    return () => { mounted = false; data.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!authReady) return
    if (['/dashboard', '/parser', '/history'].includes(path) && !session) navigate('/login')
    if ((path === '/login' || path === '/signup') && session) navigate('/dashboard')
  }, [authReady, path, session])

  if (['/dashboard', '/parser', '/history'].includes(path) && !authReady) return <div className="grid min-h-screen place-items-center text-sm text-slate-500"><div className="text-center"><span className="mx-auto mb-4 block size-8 animate-spin rounded-full border-2 border-mint border-t-transparent" />Getting your space ready…</div></div>
  if (path === '/signup' || path === '/login') return <AuthPage mode={path.slice(1)} navigate={navigate} />
  if (path === '/dashboard' && session) return <DashboardPage user={session.user} navigate={navigate} />
  if (path === '/parser' && session) return <JsonParserPage user={session.user} navigate={navigate} />
  if (path === '/history' && session) return <MetricHistoryPage user={session.user} navigate={navigate} />
  return <LandingPage navigate={navigate} />
}

function LandingPage({ navigate }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const linkStyle = 'text-sm font-semibold text-slate-600 transition hover:text-purple'
  const buttonStyle = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-mint px-5 font-bold text-[#073a35] shadow-lg shadow-mint/20 transition hover:-translate-y-0.5 hover:shadow-xl'
  return <div className="overflow-hidden bg-paper">
    <header className="relative z-20 px-5 sm:px-8"><div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between">
      <RouteLink to="/" navigate={navigate} aria-label="Sanjeevani home"><Brand /></RouteLink>
      <button type="button" className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white md:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
      <nav className={`${menuOpen ? 'absolute inset-x-4 top-[64px] flex flex-col items-stretch rounded-2xl border border-slate-100 bg-white p-4 shadow-xl' : 'hidden'} gap-5 md:static md:flex md:flex-row md:items-center md:gap-8 md:border-0 md:bg-transparent md:p-0 md:shadow-none`} aria-label="Main navigation">
        <a className={linkStyle} href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a className={linkStyle} href="#what-you-track" onClick={() => setMenuOpen(false)}>What you track</a>
        <RouteLink to="/login" navigate={navigate} className={`${linkStyle} md:ml-2`} onClick={() => setMenuOpen(false)}>Log in</RouteLink>
        <RouteLink to="/signup" navigate={navigate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-bold text-white transition hover:bg-purple" onClick={() => setMenuOpen(false)}>Get started <Icon name="arrow" size={16} /></RouteLink>
      </nav>
    </div></header>

    <main>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-8 sm:px-8 sm:pb-20 lg:min-h-[620px] lg:grid-cols-[1fr_1fr] lg:gap-8 lg:py-14">
        <div className="relative z-10 max-w-2xl lg:pl-2">
          <div className="inline-flex items-center gap-2 text-[.68rem] font-bold uppercase tracking-[.14em] text-slate-600 sm:text-xs"><span className="size-2 rounded-full bg-pink shadow-[0_0_0_4px_rgba(255,52,131,.12)]" />A kinder way to track your health</div>
          <h1 className="mt-6 font-display text-[3.4rem] font-semibold leading-[.98] tracking-[-.075em] text-ink sm:text-6xl lg:text-7xl xl:text-[5.6rem]">Progress that feels <span className="text-purple">like yours.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-500 sm:text-lg sm:leading-8">Small steps add up. See your body metrics clearly, understand your trends, and build a routine that works for real life.</p>
          <div className="mt-8 flex flex-col items-start gap-5 min-[420px]:flex-row min-[420px]:items-center"><RouteLink to="/signup" navigate={navigate} className={buttonStyle}>Start your journey <Icon name="arrow" size={18} /></RouteLink><a href="#how-it-works" className="font-bold text-slate-600 transition hover:text-purple">See how it works <span className="ml-1 text-purple">↓</span></a></div>
          <div className="mt-9 flex items-center gap-3 text-xs font-semibold text-slate-500 sm:text-sm"><span className="flex -space-x-2"><i className="grid size-7 place-items-center rounded-full border-2 border-paper bg-pink/20 not-italic text-purple">✦</i><i className="grid size-7 place-items-center rounded-full border-2 border-paper bg-yellow/40 not-italic text-amber-800">♡</i><i className="grid size-7 place-items-center rounded-full border-2 border-paper bg-mint/40 not-italic text-emerald-800">✿</i></span>Built for steady, sustainable progress</div>
        </div>

        <div className="relative mx-auto flex min-h-[350px] w-full max-w-[570px] items-center justify-center sm:min-h-[480px] lg:min-h-[530px]">
          <div className="absolute h-[78%] w-[78%] rotate-[-17deg] rounded-[45%] border border-purple/10 sm:h-[82%] sm:w-[82%]" /><div className="absolute h-[65%] w-[95%] rotate-[17deg] rounded-[45%] border border-mint/30" /><div className="absolute right-[12%] top-[6%] size-20 rounded-full bg-yellow/80 blur-[1px] sm:size-28" />
          <div className="relative z-10 w-[84%] max-w-[430px] rounded-[26px] border border-white bg-white p-5 shadow-[0_30px_90px_rgba(33,30,54,.15)] sm:rounded-[32px] sm:p-7">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500"><span>Your week at a glance</span><span className="text-lg tracking-widest">···</span></div>
            <div className="mt-6 flex items-end justify-between"><div><p className="text-xs text-slate-500">Body score</p><p className="mt-1 font-display text-5xl font-semibold tracking-[-.07em] text-ink sm:text-6xl">74<span className="text-lg font-medium text-slate-400">/100</span></p></div><div className="grid size-14 place-items-center rounded-full border-[6px] border-mint/30 border-t-mint text-xl text-purple sm:size-16">↗</div></div>
            <div className="mt-8 flex items-center justify-between text-xs font-semibold text-slate-500"><span>Weekly progress</span><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-purple" />This week</span></div>
            <div className="mt-4 flex h-24 items-end justify-between gap-2 sm:h-28">{[36, 55, 44, 70, 53, 84, 67].map((height, index) => <span key={index} style={{ height: `${height}%` }} className={`w-full rounded-t-lg ${index === 5 ? 'bg-pink' : 'bg-mint/40'}`} />)}</div>
            <div className="mt-2 flex justify-between px-1 text-[10px] font-semibold text-slate-400"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
          </div>
          <div className="absolute left-0 top-[27%] z-20 flex items-center gap-3 rounded-2xl border border-white bg-white/95 p-3 shadow-xl sm:left-[-1%] sm:p-4"><span className="grid size-9 place-items-center rounded-xl bg-mint/20 text-emerald-800"><Icon name="scale" size={17} /></span><span><small className="block text-[10px] text-slate-500">Body weight</small><b className="text-sm text-ink">65.6 <i className="text-xs font-medium text-slate-400">kg</i></b></span><em className="text-sm text-emerald-600">↗</em></div>
          <div className="absolute bottom-[15%] right-0 z-20 flex items-center gap-3 rounded-2xl border border-white bg-white/95 p-3 shadow-xl sm:right-[-1%] sm:p-4"><span className="grid size-9 place-items-center rounded-xl bg-pink/15 text-pink"><Icon name="heart" size={17} /></span><span><small className="block text-[10px] text-slate-500">BMI</small><b className="text-sm text-ink">20.2</b></span></div>
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white px-5 sm:px-8"><div className="mx-auto grid max-w-6xl divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">{[['chart', 'Know your numbers', 'bg-mint/20 text-emerald-800'], ['heart', 'Celebrate small wins', 'bg-pink/15 text-pink'], ['lock', 'Your health, your space', 'bg-yellow/30 text-amber-800']].map(([icon, label, style]) => <div key={label} className="flex min-h-16 items-center gap-3 py-3 sm:justify-center sm:py-5"><span className={`grid size-9 place-items-center rounded-xl ${style}`}><Icon name={icon} size={18} /></span><span className="text-sm font-bold text-slate-700">{label}</span></div>)}</div></section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28" id="how-it-works">
        <div className="mb-9 grid gap-4 md:grid-cols-2 md:items-end"><div><div className="inline-flex items-center gap-2 text-[.68rem] font-bold uppercase tracking-[.14em] text-slate-500 sm:text-xs"><span className="size-2 rounded-full bg-purple" />Simple by design</div><h2 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-[-.065em] text-ink sm:text-5xl">Less guesswork.<br /><span className="text-purple">More understanding.</span></h2></div><p className="max-w-md text-sm leading-7 text-slate-500 md:justify-self-end md:text-base">Your health data should make sense at a glance, without turning your day into a spreadsheet.</p></div>
        <div className="grid gap-4 md:grid-cols-3" id="what-you-track">
          <FeatureCard number="01 / SEE THE PATTERN" title={<>Your progress,<br />in context.</>} description="Follow meaningful changes over time with clear charts for the metrics you care about." color="purple" icon="chart" />
          <FeatureCard number="02 / KEEP IT PERSONAL" title={<>Built around<br />your real life.</>} description="Make space for consistency, not perfection." color="pink" icon="sparkle" />
          <FeatureCard number="03 / YOUR DATA STAYS YOURS" title={<>Private by<br />default.</>} description="Your health information belongs to you. Full stop." color="yellow" icon="lock" />
        </div>
      </section>

      <section className="relative overflow-hidden rounded-t-[28px] bg-purple px-5 py-16 text-center text-white sm:rounded-t-[40px] sm:py-24"><span className="absolute left-[8%] top-6 text-5xl text-mint/70">✳</span><span className="absolute bottom-6 right-[8%] text-5xl text-yellow">✦</span><div className="relative mx-auto max-w-xl"><div className="text-xs font-bold uppercase tracking-[.14em] text-white/75"><span className="mr-2 text-mint">●</span>Your next step starts here</div><h2 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-[-.06em] sm:text-6xl">A little more in tune.<br /><span className="text-mint">A lot more you.</span></h2><RouteLink to="/signup" navigate={navigate} className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-5 font-bold text-ink transition hover:-translate-y-0.5">Create your free account <Icon name="arrow" size={18} /></RouteLink></div></section>
    </main>
    <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-slate-500 sm:px-8"><RouteLink to="/" navigate={navigate}><Brand /></RouteLink><span>Move with meaning. Every day.</span><span>© {new Date().getFullYear()} Sanjeevani</span></footer>
  </div>
}

function FeatureCard({ number, title, description, color, icon }) {
  const palettes = { purple: 'bg-purple/10 text-purple', pink: 'bg-pink/15 text-pink', yellow: 'bg-yellow/40 text-amber-800' }
  return <article className="relative min-h-[270px] overflow-hidden rounded-[26px] border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-7"><span className={`grid size-11 place-items-center rounded-2xl ${palettes[color]}`}><Icon name={icon} size={21} /></span><p className="mt-6 text-[10px] font-bold tracking-[.11em] text-slate-400">{number}</p><h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-.04em] text-ink">{title}</h3><p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">{description}</p><span className="absolute -bottom-10 -right-5 size-28 rounded-full border-[14px] border-current opacity-[.05]" /></article>
}

function AuthPage({ mode, navigate }) {
  const isSignup = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault(); setError(''); setMessage('')
    if (!supabase) { setError('Supabase isn’t configured yet. Add the project URL and publishable key to frontend/.env.local.'); return }
    if (isSignup && password !== confirmPassword) { setError('Those passwords don’t match. Please try again.'); return }
    setBusy(true)
    try {
      if (isSignup) {
        const { data, error: signupError } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() }, emailRedirectTo: `${window.location.origin}${window.location.pathname}#/dashboard` } })
        if (signupError) throw signupError
        if (data.session) navigate('/dashboard')
        else setMessage('Account created. Check your email to confirm your address, then log in.')
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (loginError) throw loginError
        navigate('/dashboard')
      }
    } catch (authError) { setError(authError.message || 'Something went wrong. Please try again.') }
    finally { setBusy(false) }
  }

  const field = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-mint focus:ring-4 focus:ring-mint/15'
  return <main className="min-h-screen bg-paper px-3 pb-4 sm:px-6 sm:pb-7">
    <header className="mx-auto flex h-[66px] max-w-6xl items-center justify-between px-1"><RouteLink to="/" navigate={navigate}><Brand /></RouteLink><RouteLink to="/" navigate={navigate} className="text-xs font-bold text-slate-500 transition hover:text-purple sm:text-sm">← Back to home</RouteLink></header>
    <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[24px] bg-white shadow-[0_20px_70px_rgba(32,33,50,.09)] md:min-h-[670px] md:grid-cols-2 md:rounded-[32px]">
      <section className={`relative flex min-h-[205px] items-end overflow-hidden p-6 text-white sm:min-h-[250px] sm:p-9 md:min-h-full md:items-center md:p-12 ${isSignup ? 'bg-purple' : 'bg-[#4d174e]'}`}><div className="relative z-10 max-w-md"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-white/75">✳ &nbsp; A fresh start, at your pace</span><h1 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-.06em] sm:text-5xl">{isSignup ? <>Make space<br />for <span className="text-mint">yourself.</span></> : <>Good to see<br /><span className="text-mint">you again.</span></>}</h1><p className="mt-3 max-w-sm text-sm leading-6 text-white/75 sm:mt-5 sm:text-base">{isSignup ? 'A little clarity can change how you feel about your progress. Let’s make it yours.' : 'Pick up where you left off and keep building the habits that feel good.'}</p><div className="mt-7 hidden items-center gap-3 text-xs text-white/80 md:flex"><span className="grid size-10 place-items-center rounded-2xl bg-white/10 text-pink"><Icon name="heart" /></span><span>Progress isn’t a straight line.<br /><b className="text-white">That’s what makes it yours.</b></span></div></div><span className="absolute -right-20 -top-24 size-72 rounded-full border border-white/15" /><span className="absolute -bottom-36 -right-4 size-72 rounded-full border-[28px] border-mint/15" /><span className="absolute right-[14%] top-[18%] text-4xl text-yellow">✳</span></section>
      <section className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-12"><div className="w-full max-w-sm"><span className="text-[10px] font-bold tracking-[.14em] text-purple">{isSignup ? 'YOUR JOURNEY STARTS HERE' : 'WELCOME BACK'}</span><h2 className="mt-2 font-display text-2xl font-semibold tracking-[-.04em] text-ink sm:text-3xl">{isSignup ? 'Create your account' : 'Log in to Sanjeevani'}</h2><p className="mt-2 text-sm text-slate-500">{isSignup ? 'A few details, then you’re in.' : 'Your progress is right where you left it.'}</p>
        {error && <div role="alert" className="mt-5 rounded-xl border border-pink/20 bg-pink/10 p-3 text-xs leading-5 text-[#a3194d]">{error}</div>}{message && <div role="status" className="mt-5 rounded-xl border border-mint/30 bg-mint/10 p-3 text-xs leading-5 text-emerald-900">{message}</div>}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>{isSignup && <label className="block text-xs font-bold text-slate-700">Your name<input className={`${field} mt-2`} type="text" placeholder="e.g. Alex Rivera" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></label>}
          <label className="block text-xs font-bold text-slate-700">Email address<input className={`${field} mt-2`} type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label className="block text-xs font-bold text-slate-700">Password<input className={`${field} mt-2`} type="password" placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {isSignup && <label className="block text-xs font-bold text-slate-700">Confirm password<input className={`${field} mt-2`} type="password" placeholder="Type your password again" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required /></label>}
          <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-mint px-5 font-bold text-[#073a35] transition hover:bg-[#24ebc8] disabled:cursor-wait disabled:opacity-60" type="submit" disabled={busy}>{busy ? <span className="size-4 animate-spin rounded-full border-2 border-emerald-900 border-t-transparent" /> : null}{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}{!busy && <Icon name="arrow" size={18} />}</button>
        </form>
        {!supabase && <p className="mt-4 rounded-xl bg-yellow/25 p-3 text-xs leading-5 text-slate-600">Add <code className="rounded bg-white px-1">frontend/.env.local</code> with your Supabase URL and publishable key to enable account access.</p>}
        <p className="mt-5 text-center text-xs text-slate-500">{isSignup ? 'Already have an account?' : 'New to Sanjeevani?'}{' '}<RouteLink className="font-bold text-purple hover:underline" to={isSignup ? '/login' : '/signup'} navigate={navigate}>{isSignup ? 'Log in' : 'Create an account'}</RouteLink></p>
        <p className="mt-5 text-center text-[10px] leading-5 text-slate-400">By continuing, you agree to our <a href="#terms" onClick={(e) => e.preventDefault()} className="underline">Terms</a> and <a href="#privacy" onClick={(e) => e.preventDefault()} className="underline">Privacy Policy</a>.</p>
      </div></section>
    </div>
  </main>
}

function DashboardPage({ user, navigate }) {
  const [profileName, setProfileName] = useState('')
  const [metrics, setMetrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase || !user?.id) { setLoading(false); return }
      const [profile, result] = await Promise.all([supabase.from('users').select('name').eq('id', user.id).maybeSingle(), supabase.from('metrics').select('id, measured_at, body_weight, bmi, body_fat, muscle_rate, body_water, body_score').eq('user_id', user.id).order('measured_at', { ascending: false }).limit(12)])
      if (!active) return
      if (profile.error || result.error) setLoadError(profile.error?.message || result.error?.message || 'Could not load your metrics.')
      else { setProfileName(profile.data?.name || user.user_metadata?.name || ''); setMetrics(result.data || []) }
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [user])
  async function signOut() { await supabase?.auth.signOut(); navigate('/') }
  function scrollTo(event, id) { event.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const name = profileName || user.user_metadata?.name || user.email?.split('@')[0] || 'there'
  const latest = metrics[0]
  const date = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const navItems = [['overview', 'Overview', 'chart']]
  return <div className="min-h-screen bg-[#f5f7f5] text-ink md:grid md:grid-cols-[230px_minmax(0,1fr)]">
    <aside className="hidden border-r border-slate-200 bg-white px-5 py-7 md:sticky md:top-0 md:flex md:h-screen md:flex-col"><RouteLink to="/dashboard" navigate={navigate}><Brand /></RouteLink><p className="mb-3 mt-12 text-[10px] font-bold tracking-[.15em] text-slate-400">YOUR SPACE</p><nav className="space-y-1" aria-label="Dashboard navigation"><a href="#overview" onClick={(e) => scrollTo(e, 'overview')} className="flex items-center gap-3 rounded-xl bg-purple/10 px-3 py-3 text-sm font-semibold text-purple"><Icon name="chart" size={18} />Overview</a><RouteLink to="/parser" navigate={navigate} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-purple"><Icon name="check" size={18} />Import JSON</RouteLink><RouteLink to="/history" navigate={navigate} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-purple"><Icon name="clock" size={18} />History by date</RouteLink></nav><div className="mt-auto rounded-2xl bg-paper p-4"><span className="text-2xl text-pink">“</span><p className="mt-1 text-sm leading-6 text-slate-600">Small steps.<br /><b className="text-ink">Strong roots.</b></p><button type="button" onClick={signOut} className="mt-5 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-pink"><Icon name="logout" size={17} />Log out</button></div></aside>
    <main className="min-w-0 pb-24 md:pb-0" id="overview">
      <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7 md:static md:h-[76px] md:px-9"><div className="md:hidden"><Brand /></div><span className="hidden text-sm font-semibold text-slate-500 md:block">{date}</span><button type="button" onClick={signOut} className="flex items-center gap-2 rounded-full border border-slate-100 bg-white p-1.5 pr-2 text-sm font-semibold text-slate-600 transition hover:border-pink/30"><span className="grid size-8 place-items-center rounded-full bg-mint/30 text-xs font-bold text-emerald-900">{initials(name)}</span><span className="hidden max-w-40 truncate sm:inline">{name}</span><Icon name="logout" size={15} className="hidden sm:block" /></button></header>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 md:px-9 md:py-9">
        <section className="mb-6 flex items-start justify-between gap-3 sm:mb-8"><div><span className="inline-flex items-center gap-2 text-[9px] font-bold tracking-[.14em] text-purple sm:text-[10px]"><i className="size-2 rounded-full bg-mint" />YOUR HEALTH, IN FOCUS</span><h1 className="mt-2 font-display text-2xl font-semibold tracking-[-.05em] text-ink sm:text-3xl md:text-4xl">Good day, {name.split(' ')[0]} <span className="text-yellow">✦</span></h1><p className="mt-1 max-w-md text-xs leading-5 text-slate-500 sm:text-sm">Here’s where you are today. Keep showing up for yourself.</p></div><div className="hidden items-center gap-2 rounded-2xl bg-yellow/30 px-3 py-2 text-purple sm:flex"><span className="text-2xl">✳</span><small className="text-[10px] font-bold leading-4">one day<br />at a time</small></div></section>
        {loadError && <div role="alert" className="mb-5 rounded-xl bg-pink/10 p-3 text-sm text-[#a3194d]">{loadError}</div>}
        {loading ? <div className="grid min-h-64 place-items-center text-sm text-slate-500"><span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-mint border-t-transparent" />Loading your metrics…</div> : latest ? <>
          <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4" aria-label="Latest body metrics"><MetricCard tint="mint" icon="scale" label="Body weight" value={formatMetric(latest.body_weight, 2)} unit="kg" note="Latest check-in" /><MetricCard tint="purple" icon="chart" label="BMI" value={formatMetric(latest.bmi, 1)} note="Body mass index" /><MetricCard tint="pink" icon="heart" label="Body fat" value={formatMetric(latest.body_fat, 1)} unit="%" note="Composition" /><MetricCard tint="yellow" icon="sparkle" label="Body score" value={formatMetric(latest.body_score, 0)} note="Overall balance" /></section>
          <section className="mt-3 grid gap-3 xl:grid-cols-[1.2fr_.8fr]" id="body-metrics"><article className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"><div className="flex items-center justify-between"><div><span className="text-[9px] font-bold tracking-[.13em] text-purple">OVER TIME</span><h2 className="mt-1 font-display text-lg font-semibold">Body weight</h2></div><span className="rounded-full bg-mint/20 px-3 py-1 text-[10px] font-bold text-emerald-900">Last check-ins</span></div><WeightChart records={metrics} /><div className="flex justify-between pl-9 text-[10px] text-slate-400"><span>Older</span><span>Recent</span></div></article>
          <article className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"><div className="flex items-center justify-between"><div><span className="text-[9px] font-bold tracking-[.13em] text-purple">LATEST CHECK-IN</span><h2 className="mt-1 font-display text-lg font-semibold">Body composition</h2></div><span className="text-2xl text-pink">✳</span></div><div className="mt-4 space-y-5"><CompositionBar label="Body fat" value={latest.body_fat} color="bg-pink" /><CompositionBar label="Muscle rate" value={latest.muscle_rate} color="bg-purple" /><CompositionBar label="Body water" value={latest.body_water} color="bg-mint" /></div><p className="mt-5 flex items-center gap-2 text-[10px] text-slate-500"><Icon name="sparkle" size={14} />A snapshot, not the whole story.</p></article></section>
          <section className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6" id="check-ins"><span className="text-[9px] font-bold tracking-[.13em] text-purple">YOUR LOG</span><h2 className="mt-1 font-display text-lg font-semibold">Recent check-ins</h2><div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4"><span className="grid size-10 place-items-center rounded-xl bg-mint/20 text-emerald-800"><Icon name="clock" size={18} /></span><span className="min-w-0 flex-1"><b className="block truncate text-xs">{formatDate(latest.measured_at)}</b><small className="text-[10px] text-slate-500">Body composition reading</small></span><b className="text-sm text-purple">{formatMetric(latest.body_weight, 2)} kg</b></div></section>
        </> : <section className="grid gap-2 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8 md:grid-cols-2 md:items-center"><div className="relative grid min-h-44 place-items-center overflow-hidden"><span className="absolute size-36 rounded-full border-[18px] border-mint/20" /><span className="absolute size-24 rounded-full border border-purple/20" /><span className="relative grid size-16 place-items-center rounded-3xl bg-pink/15 text-pink"><Icon name="heart" size={30} /></span><span className="absolute right-[24%] top-5 text-3xl text-yellow">✦</span><span className="absolute bottom-5 left-[25%] text-3xl text-purple">✳</span></div><div><span className="text-[9px] font-bold tracking-[.13em] text-purple">YOUR FIRST CHECK-IN</span><h2 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-[-.04em] sm:text-3xl">Your progress starts<br />with one small step.</h2><p className="mt-3 max-w-md text-xs leading-6 text-slate-500 sm:text-sm">Once your first body-composition reading is added, your trends and metrics will show up here.</p><p className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-slate-500"><Icon name="lock" size={14} />Only you can see your health data.</p></div></section>}
        <footer className="mt-7 hidden items-center justify-between text-xs text-slate-400 md:flex"><Brand /><span>Move with meaning, every day.</span></footer>
      </div>
    </main>
    <nav className="fixed inset-x-0 bottom-0 z-30 grid min-h-[68px] grid-cols-4 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur md:hidden" aria-label="Mobile dashboard navigation"><a href="#overview" onClick={(e) => scrollTo(e, 'overview')} className="grid place-items-center gap-0.5 text-[9px] font-bold text-purple"><Icon name="chart" size={18} /><span>Overview</span></a><RouteLink to="/parser" navigate={navigate} className="grid place-items-center gap-0.5 text-[9px] font-bold text-slate-400"><Icon name="check" size={18} /><span>Import JSON</span></RouteLink><RouteLink to="/history" navigate={navigate} className="grid place-items-center gap-0.5 text-[9px] font-bold text-slate-400"><Icon name="clock" size={18} /><span>History</span></RouteLink><button type="button" onClick={signOut} className="grid place-items-center gap-0.5 text-[9px] font-bold text-slate-400"><Icon name="logout" size={18} /><span>Log out</span></button></nav>
  </div>
}

function MetricCard({ tint, icon, label, value, unit = '', note }) {
  const iconColor = { mint: 'bg-mint/20 text-emerald-800', purple: 'bg-purple/10 text-purple', pink: 'bg-pink/15 text-pink', yellow: 'bg-yellow/35 text-amber-800' }[tint]
  return <article className="min-w-0 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:rounded-3xl sm:p-5"><div className="flex items-center justify-between gap-1"><span className={`grid size-8 shrink-0 place-items-center rounded-xl sm:size-10 ${iconColor}`}><Icon name={icon} size={18} /></span><span className="truncate text-[8px] text-slate-400 sm:text-[10px]">{note}</span></div><p className="mt-3 text-[10px] font-semibold text-slate-500 sm:mt-5 sm:text-xs">{label}</p><p className="mt-0.5 truncate font-display text-2xl font-semibold tracking-[-.05em] text-ink sm:text-3xl">{value}<small className="ml-1 text-xs font-medium text-slate-400 sm:text-sm">{unit}</small></p></article>
}

function WeightChart({ records }) {
  const points = useMemo(() => records.slice().reverse().filter((record) => Number.isFinite(Number(record.body_weight))), [records])
  if (!points.length) return <div className="grid h-44 place-items-center text-xs text-slate-400">Add a weight reading to see your trend.</div>
  const values = points.map((item) => Number(item.body_weight)); const min = Math.min(...values); const max = Math.max(...values); const spread = Math.max(max - min, 0.8)
  const coords = values.map((value, index) => ({ x: points.length === 1 ? 180 : 12 + index * (336 / (points.length - 1)), y: 126 - ((value - (min - spread * .2)) / (spread * 1.4)) * 102 }))
  const path = coords.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x} ${y}`).join(' ')
  return <div className="mt-4 grid h-44 grid-cols-[28px_1fr] items-center gap-1"><div className="flex h-32 flex-col justify-between text-right text-[9px] text-slate-400"><span>{(max + spread * .25).toFixed(1)}</span><span>{((max + min) / 2).toFixed(1)}</span><span>{(min - spread * .25).toFixed(1)}</span></div><svg className="h-36 w-full overflow-visible" viewBox="0 0 360 140" preserveAspectRatio="none" role="img" aria-label="Body weight over recent check-ins"><defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#00e0ba" stopOpacity=".28" /><stop offset="100%" stopColor="#00e0ba" stopOpacity="0" /></linearGradient></defs><path d="M 12 20 H 348 M 12 70 H 348 M 12 120 H 348" stroke="#e9eeeb" strokeDasharray="3 5" fill="none" /><path d={`${path} L 348 135 L 12 135 Z`} fill="url(#chart-fill)" /><path d={path} stroke="#00a98e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />{coords.map((point, index) => <circle key={points[index].id || index} cx={point.x} cy={point.y} r="4" fill={index === coords.length - 1 ? '#ff3483' : '#fff'} stroke={index === coords.length - 1 ? '#ff3483' : '#00a98e'} strokeWidth="2" />)}</svg></div>
}

function CompositionBar({ label, value, color }) {
  const number = Number(value); const valid = value !== null && value !== undefined && Number.isFinite(number)
  return <div><div className="flex items-center justify-between text-xs"><span className="font-medium text-slate-600">{label}</span><b className="text-ink">{valid ? `${formatMetric(number, 1)}%` : '—'}</b></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${color}`} style={{ width: valid ? `${Math.min(number, 100)}%` : '0%' }} /></div></div>
}

function WorkspaceHeader({ title, detail, navigate }) {
  return <header className="flex min-h-[70px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7"><RouteLink to="/dashboard" navigate={navigate}><Brand /></RouteLink><div className="hidden text-right sm:block"><p className="text-xs font-bold text-ink">{title}</p><p className="text-[10px] text-slate-500">{detail}</p></div><RouteLink to="/dashboard" navigate={navigate} className="text-xs font-bold text-purple hover:underline">← Dashboard</RouteLink></header>
}

function JsonParserPage({ user, navigate }) {
  const [jsonText, setJsonText] = useState('')
  const [measurementDate, setMeasurementDate] = useState(localDate())
  const [parsed, setParsed] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

  async function parseJson(event) {
    event.preventDefault(); setError(''); setNotice(''); setParsed(null)
    let source
    try { source = JSON.parse(jsonText) } catch { setError('This does not look like valid JSON. Check the braces, commas, and quotation marks.'); return }
    setBusy(true)
    try {
      const response = await fetch(`${apiBase}/metrics/parse`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(source) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'The parser could not read this JSON.')
      setParsed(result)
      setNotice(`Found ${Object.keys(result.metrics || {}).length} body metrics. Metadata such as units, statuses, and trends was skipped.`)
    } catch (parseError) {
      setError(parseError instanceof TypeError ? `Could not reach the FastAPI parser at ${apiBase}. Start the backend, then parse again.` : (parseError.message || 'The parser could not read this JSON.'))
    } finally { setBusy(false) }
  }

  async function saveMetrics() {
    if (!parsed || !supabase) { setError('Supabase is not configured for this frontend.'); return }
    setBusy(true); setError(''); setNotice('')
    const measuredAt = new Date(`${measurementDate}T12:00:00`).toISOString()
    try {
      const { error: insertError } = await supabase.from('metrics').insert({ user_id: user.id, measured_at: measuredAt, ...parsed.metrics })
      if (insertError) throw insertError
      if (Object.keys(parsed.user || {}).length) {
        const { error: profileError } = await supabase.from('users').update(parsed.user).eq('id', user.id)
        if (profileError) { setParsed(null); setJsonText(''); setNotice(`Metrics saved for ${formatDate(measuredAt)}. Personal details could not be updated: ${profileError.message}`); setBusy(false); return }
      }
      navigate('/history')
    } catch (saveError) { setError(saveError.message || 'Could not save these metrics to Supabase.') }
    finally { setBusy(false) }
  }

  return <WorkspacePage navigate={navigate} active="parser" title="Import health data" detail="Paste your body composition JSON"><div className="mx-auto max-w-6xl px-4 py-7 sm:px-7 md:py-10">
    <div className="mb-7 max-w-2xl"><span className="text-[10px] font-bold tracking-[.14em] text-purple">JSON PARSER</span><h1 className="mt-2 font-display text-3xl font-semibold tracking-[-.05em] sm:text-4xl">Bring your stats in.</h1><p className="mt-3 text-sm leading-6 text-slate-500">Paste the health report as-is. Sanjeevani extracts personal details and metric values, then skips units, status labels, and trend notes.</p></div>
    {error && <div role="alert" className="mb-4 rounded-xl border border-pink/20 bg-pink/10 p-3 text-sm text-[#a3194d]">{error}</div>}{notice && <div role="status" className="mb-4 rounded-xl border border-mint/30 bg-mint/10 p-3 text-sm text-emerald-900">{notice}</div>}
    <div className="grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
      <form onSubmit={parseJson} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"><div className="flex items-center justify-between gap-3"><label htmlFor="health-json" className="font-display text-lg font-semibold">Paste JSON</label><span className="rounded-full bg-paper px-3 py-1 text-[10px] font-semibold text-slate-500">JSON input</span></div><textarea id="health-json" value={jsonText} onChange={(event) => { setJsonText(event.target.value); setParsed(null) }} required spellCheck="false" placeholder={'{\n  "personal_info": {\n    "age": 22,\n    "gender": "male",\n    "height": { "feet": 5, "inches": 11 }\n  },\n  "body_composition": {\n    "body_weight": { "value": 65.6, "unit": "kg" },\n    "bmi": { "value": 20.2 }\n  }\n}'} className="mt-4 min-h-[300px] w-full resize-y rounded-xl border border-slate-200 bg-[#fafbf9] p-4 font-mono text-xs leading-6 text-slate-700 outline-none placeholder:text-slate-400 focus:border-mint focus:ring-4 focus:ring-mint/15 sm:min-h-[390px]"/><div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><label className="text-xs font-bold text-slate-600">Measurement date<input type="date" value={measurementDate} onChange={(event) => setMeasurementDate(event.target.value)} required className="mt-2 block min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-mint focus:outline-none focus:ring-4 focus:ring-mint/15" /></label><button type="submit" disabled={busy || !jsonText.trim()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white transition hover:bg-purple disabled:cursor-wait disabled:opacity-50">{busy && !parsed ? 'Parsing…' : 'Parse JSON'}<Icon name="arrow" size={17} /></button></div></form>
      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"><div className="flex items-center justify-between"><div><span className="text-[9px] font-bold tracking-[.13em] text-purple">EXTRACTED DATA</span><h2 className="mt-1 font-display text-lg font-semibold">Review before saving</h2></div><span className="grid size-10 place-items-center rounded-xl bg-mint/20 text-emerald-800"><Icon name="check" /></span></div>
        {!parsed ? <div className="mt-5 grid min-h-[250px] place-items-center rounded-xl border border-dashed border-slate-200 bg-[#fafbf9] px-5 text-center sm:min-h-[330px]"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-purple/10 text-purple"><Icon name="sparkle" size={22} /></span><p className="mt-4 text-sm font-semibold text-slate-700">Your preview will show here</p><p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">Parse the pasted JSON to check what will be saved.</p></div></div> : <div className="mt-5 space-y-5">
          <div><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Personal details · saved to your profile</p><div className="grid grid-cols-2 gap-2">{Object.entries(parsed.user || {}).map(([key, value]) => <DataPreview key={key} label={humanize(key)} value={value} />)}{!Object.keys(parsed.user || {}).length && <p className="col-span-2 text-xs text-slate-400">No personal details found.</p>}</div></div>
          <div><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Measurement · {formatDate(`${measurementDate}T12:00:00`)}</p><div className="grid grid-cols-2 gap-2">{Object.entries(parsed.metrics || {}).map(([key, value]) => <DataPreview key={key} label={humanize(key)} value={value} />)}</div></div>
          <button type="button" onClick={saveMetrics} disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-mint px-5 font-bold text-[#073a35] transition hover:bg-[#24ebc8] disabled:cursor-wait disabled:opacity-60">{busy ? 'Saving…' : 'Save stats to my account'}<Icon name="check" size={18} /></button>
        </div>}
      </section>
    </div>
  </div></WorkspacePage>
}

function DataPreview({ label, value }) {
  return <div className="min-w-0 rounded-xl bg-paper px-3 py-2.5"><p className="truncate text-[9px] font-semibold text-slate-500">{label}</p><p className="mt-0.5 truncate text-sm font-bold text-ink">{String(value)}</p></div>
}

function WorkspacePage({ navigate, title, detail, active = 'history', children }) {
  const itemClass = (key) => `grid place-items-center gap-0.5 text-[9px] font-bold ${active === key ? 'text-purple' : 'text-slate-400'}`
  return <div className="min-h-screen bg-[#f5f7f5] pb-20 md:pb-0"><WorkspaceHeader title={title} detail={detail} navigate={navigate}/>{children}<nav className="fixed inset-x-0 bottom-0 z-30 grid min-h-[68px] grid-cols-4 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur md:hidden" aria-label="Mobile workspace navigation"><RouteLink to="/dashboard" navigate={navigate} className={itemClass('overview')}><Icon name="chart" size={18}/><span>Overview</span></RouteLink><RouteLink to="/parser" navigate={navigate} className={itemClass('parser')}><Icon name="check" size={18}/><span>Import JSON</span></RouteLink><RouteLink to="/history" navigate={navigate} className={itemClass('history')}><Icon name="clock" size={18}/><span>History</span></RouteLink><button type="button" onClick={() => { supabase?.auth.signOut(); navigate('/') }} className="grid place-items-center gap-0.5 text-[9px] font-bold text-slate-400"><Icon name="logout" size={18}/><span>Log out</span></button></nav></div>
}

function MetricHistoryPage({ user, navigate }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDate, setSelectedDate] = useState('all')
  useEffect(() => {
    let active = true
    supabase.from('metrics').select('id, measured_at, created_at, body_weight, bmi, body_fat, muscle_rate, body_water, bone_mass, bmr, metabolic_age, visceral_fat, subcutaneous_fat, protein_mass, muscle_mass, weight_without_fat, obesity_level, skeletal_muscle_mass, ideal_body_weight, water_weight, obesity_grade, fat_mass, body_score').eq('user_id', user.id).order('created_at', { ascending: false }).limit(200).then(({ data, error: queryError }) => {
      if (!active) return
      if (queryError) setError(queryError.message)
      else setRecords(data || [])
      setLoading(false)
    })
    return () => { active = false }
  }, [user.id])
  const dateKeys = [...new Set(records.map((record) => localDate(new Date(record.created_at))))]
  const visibleRecords = selectedDate === 'all' ? records : records.filter((record) => localDate(new Date(record.created_at)) === selectedDate)
  const groups = visibleRecords.reduce((result, record) => { const key = localDate(new Date(record.created_at)); (result[key] ||= []).push(record); return result }, {})
  return <WorkspacePage navigate={navigate} active="history" title="Stats history" detail="Browse uploads by date"><div className="mx-auto max-w-6xl px-4 py-7 sm:px-7 md:py-10">
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><span className="text-[10px] font-bold tracking-[.14em] text-purple">YOUR MEASUREMENTS</span><h1 className="mt-2 font-display text-3xl font-semibold tracking-[-.05em] sm:text-4xl">Stats by date.</h1><p className="mt-2 text-sm text-slate-500">Choose a date to review the health stats uploaded that day.</p></div><label className="text-xs font-bold text-slate-600">Uploaded date<select value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="mt-2 block min-h-11 w-full min-w-56 rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-mint focus:outline-none focus:ring-4 focus:ring-mint/15"><option value="all">All dates ({records.length})</option>{dateKeys.map((key) => <option key={key} value={key}>{formatDate(`${key}T12:00:00`)} · {records.filter((record) => localDate(new Date(record.created_at)) === key).length}</option>)}</select></label></div>
    {error && <div role="alert" className="mb-4 rounded-xl bg-pink/10 p-3 text-sm text-[#a3194d]">{error}</div>}
    {loading ? <div className="grid min-h-60 place-items-center text-sm text-slate-500"><span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-mint border-t-transparent"/>Loading your upload history…</div> : !visibleRecords.length ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-mint/20 text-emerald-800"><Icon name="clock" size={22}/></span><h2 className="mt-4 font-display text-xl font-semibold">No stats for this date yet</h2><p className="mt-2 text-sm text-slate-500">Import a measurement JSON to start your dated history.</p><RouteLink to="/parser" navigate={navigate} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-purple">Import JSON <Icon name="arrow" size={17}/></RouteLink></div> : <div className="space-y-6">{Object.entries(groups).map(([dateKey, dailyRecords]) => <section key={dateKey} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm sm:rounded-3xl"><div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6"><div><span className="text-[9px] font-bold tracking-[.14em] text-purple">UPLOAD DATE</span><h2 className="mt-1 font-display text-lg font-semibold">{formatDate(`${dateKey}T12:00:00`)}</h2></div><span className="rounded-full bg-mint/20 px-3 py-1 text-[10px] font-bold text-emerald-900">{dailyRecords.length} {dailyRecords.length === 1 ? 'reading' : 'readings'}</span></div><div className="divide-y divide-slate-100">{dailyRecords.map((record) => <article key={record.id} className="p-4 sm:px-6"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold text-ink">Uploaded {new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(record.created_at))}</span><span className="text-[10px] text-slate-400">Measured {formatDate(record.measured_at)}</span></div><div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"><HistoryValue label="Weight" value={record.body_weight} unit="kg" digits={2}/><HistoryValue label="BMI" value={record.bmi} digits={1}/><HistoryValue label="Body fat" value={record.body_fat} unit="%"/><HistoryValue label="Muscle rate" value={record.muscle_rate} unit="%"/><HistoryValue label="Body water" value={record.body_water} unit="%"/><HistoryValue label="BMR" value={record.bmr} unit="kcal" digits={0}/><HistoryValue label="Score" value={record.body_score} digits={0}/></div><details className="mt-3"><summary className="cursor-pointer text-[10px] font-bold text-purple">Show all saved stats</summary><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">{Object.entries(record).filter(([key, value]) => !['id', 'measured_at', 'created_at', 'body_weight', 'bmi', 'body_fat', 'muscle_rate', 'body_water', 'bmr', 'body_score'].includes(key) && value !== null).map(([key, value]) => <HistoryValue key={key} label={humanize(key)} value={value}/>)}</div></details></article>)}</div></section>)}</div>}
  </div></WorkspacePage>
}

function HistoryValue({ label, value, unit = '', digits = 1 }) {
  const shown = typeof value === 'number' || (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) ? formatMetric(value, digits) : value ?? '—'
  return <div className="min-w-0 rounded-xl bg-paper px-3 py-2"><p className="truncate text-[9px] font-semibold text-slate-500">{label}</p><p className="mt-0.5 truncate text-sm font-bold text-ink">{shown}<small className="ml-1 text-[9px] font-medium text-slate-400">{unit}</small></p></div>
}

function humanize(key) { return key.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) }
function localDate(date = new Date()) { const year = date.getFullYear(); const month = String(date.getMonth() + 1).padStart(2, '0'); const day = String(date.getDate()).padStart(2, '0'); return `${year}-${month}-${day}` }

function formatMetric(value, digits = 1) { if (value === null || value === undefined || value === '') return '—'; const number = Number(value); return Number.isFinite(number) ? number.toFixed(digits) : '—' }
function formatDate(value) { return value ? new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(value)) : 'Most recent check-in' }
function initials(value) { return String(value || 'S').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() }

export default App
