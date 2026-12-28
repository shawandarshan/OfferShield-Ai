import React, { useState as state, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { ScanLine, ArrowRight, History, FileText, Link2, Image, Upload, LockKeyhole, Play, ScanText, Sparkles, X, Menu, Printer, Trash2, ChevronDown, ArrowUpRight, FileSearch, BrainCircuit, ListChecks } from 'lucide-react'
import '@fontsource-variable/manrope'
import './style.css'
import { analyze, extract } from './detect'
const tabs = [['Paste text', FileText], ['Upload PDF', Upload], ['Job URL', Link2], ['Screenshot', Image]]
const demo = 'Congratulations! You have been selected for a remote marketing internship without an interview. To confirm your position, please pay a refundable registration fee of ₹2,500 within 2 hours. Send your receipt via WhatsApp to receive your onboarding package.'
const faq = [
    ['Can OfferShield prove a job is real?', 'No. Even low-risk offers can be fraudulent. Find the role on the official careers site and contact the employer through an independently sourced number.'],
    ['What should I do if I already paid?', 'Contact your bank or payment provider immediately, preserve receipts and messages, and report the incident to your local cybercrime authority.'],
    ['How is my risk score calculated?', 'The score adds warning points for patterns like upfront fees, urgency and sensitive requests. A logistic regression model trained on English job postings adds 35 points for a positive match when enough vocabulary is available. The score is experimental, not a probability. Scores of 30, 60 and 80 start the moderate, high and critical bands.'],
    ['Where is my information stored?', 'Processing happens in this browser. History keeps up to 30 report summaries on this device, including matched phrases. Clear history on shared devices. Remove personal details before scanning.'],
    ['What can I upload?', 'Use a text-based PDF of up to 20 pages or an English PNG or JPEG screenshot under 10 MB. Review the extracted text before analyzing. A URL check only looks at the address.']]
const GITHUB_URL = 'https://github.com/shawandarshan/OfferShield-Ai'
const LINKEDIN_URL = 'https://www.linkedin.com/in/shawandarshan/'
const trustStats = [['100% Local', 'Runs privately in browser'], ['PDF & OCR', 'Text PDF + screenshot scan'], ['Zero Keys', 'No external API required']]
function GitHubIcon() {
    return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" /></svg>
}
function LinkedInIcon() {
    return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" /></svg>
}
function SocialLinks({ compact = false }) {
    return <div className={'social' + (compact ? ' compact' : '')}>
        <a className="social-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label={compact ? 'OfferShield AI on GitHub' : undefined}><GitHubIcon />{!compact && <span>GitHub</span>}</a>
        <a className="social-link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label={compact ? 'Shawan Darshan on LinkedIn' : undefined}><LinkedInIcon />{!compact && <span>LinkedIn</span>}</a>
    </div>
}
function Logo() { return <a className="logo" href="#home"><img src="/logo.svg" alt="" width="34" height="38" /><span>OfferShield <b>AI</b></span></a> }
function App() {
    const [tab, T] = state(0), [values, V] = state(['', '', '', '']), [error, E] = state(''), [busy, B] = state(''), [modal, M] = state(''), [report, R] = state(null), [menu, U] = state(false), [history, H] = state(() => JSON.parse(localStorage.getItem('scans') || '[]')), [active, A] = state('home')
    const dialog = useRef(), input = useRef()
    const value = values[tab], change = (s, i = tab) => { V(v => v.map((x, j) => j === i ? s : x)); E('') }
    function save(h) { H(h); localStorage.setItem('scans', JSON.stringify(h)) }
    useEffect(() => { if (modal) dialog.current.showModal(); else dialog.current.close() }, [modal])
    useEffect(() => { function scroll() { A(['faq', 'guide', 'how', 'home'].find(id => document.getElementById(id).getBoundingClientRect().top <= 140) || 'home') } addEventListener('scroll', scroll); return () => removeEventListener('scroll', scroll) }, [])
    function scan() { M(''); U(false); document.querySelector('#scan').scrollIntoView(); input.current?.focus({ preventScroll: true }) }
    async function run(example = false) {
        const t = example ? demo : value.trim()
        if (!t) return E('Add an offer to analyze first.')
        B('Analyzing…'); E('')
        try {
            const r = { ...await analyze(t, !example && tab === 2), date: new Date().toLocaleString(), type: example ? 'Demo offer' : tabs[tab][0] }
            R(r); M('Analysis report'); if (!example) save([r, ...history].slice(0, 30))
        } catch (e) { E(e.message) } finally { B('') }
    }
    async function upload(e) {
        const f = e.target.files[0]; if (!f) return
        B('Extracting text…'); E('')
        try { const s = await extract(f, tab === 3); if (!s.trim()) throw Error('No text found. Try a clearer screenshot.'); change(s.trim()) } catch (e) { E(e.message) } finally { B('') }
    }
    return <div id="home">
        <header><div className="wrap bar"><Logo /><nav className={menu ? 'open' : ''}>{[['home', 'Home'], ['how', 'How it works'], ['guide', 'Scam guide'], ['faq', 'FAQ']].map(([id, label]) => <a className={active === id ? 'active' : ''} key={id} href={'#' + id} onClick={() => U(false)}>{label}</a>)}</nav>
            <div className="row"><SocialLinks compact /><button aria-label="History" className="history" onClick={() => M('Scan history')}><History /> <span>History</span></button><button className="primary top" onClick={scan}>Scan offer <ArrowUpRight /></button><button className="mobile" aria-label="Menu" onClick={() => U(!menu)}><Menu /></button></div></div></header>
        <main className="wrap">
            <section className="hero"><div className="scene" aria-hidden="true" /><div className="copy">
                <div className="tag"><Sparkles /> AI-powered fraud detection</div>
                <h1>Detect fake jobs.<br /><em>Protect your future.</em></h1>
                <p>Check job offers, internships, and recruiter messages for signs of fraud with AI-powered analysis.</p>
                <div className="row"><button className="primary" onClick={scan}><ScanLine />Scan an offer <ArrowRight /></button><button onClick={() => run(true)} disabled={!!busy}><Play /> Try demo</button></div>
                <div className="metrics" aria-label="Platform highlights">{trustStats.map(([k, v]) => <div className="metric" key={k}><strong>{k}</strong><span>{v}</span></div>)}</div>
            </div></section>
            <section id="scan" className="panel">
                <div className="spread"><h2><ScanLine /> Offer scanner</h2><small><LockKeyhole /> Private & secure</small></div>
                <div className="tabs">{tabs.map(([name, I], i) => <button disabled={!!busy} key={name} className={tab === i ? 'selected' : ''} onClick={() => { T(i); E('') }}><I />{name}</button>)}</div>
                {tab % 2 && !value ? <label className="upload"><Upload />{busy || 'Choose ' + (tab === 1 ? 'a text PDF' : 'a screenshot') + ' (max 10 MB)'}<input disabled={!!busy} type="file" accept={tab === 1 ? 'application/pdf' : 'image/png,image/jpeg'} onChange={upload} /></label> : <>{tab % 2 === 1 && <p>Review the extracted text before scanning.</p>}<textarea aria-label={tabs[tab][0]} ref={input} value={value} onChange={e => change(e.target.value)} placeholder={tab === 2 ? 'Paste a job URL to check the address only…' : 'Paste your job description, internship offer, or recruiter message here…'} /></>}
                {error && <p role="alert">{error}</p>}
                <div className="spread bottom"><small>{value ? <button onClick={() => change('')}>Clear</button> : 'Processed locally in your browser'}</small><button disabled={!!busy} onClick={() => run()} className="primary"><Sparkles />{busy || 'Analyze offer'}</button></div>
            </section>
            <section id="how"><h2>How it works</h2><div className="grid">{[[FileSearch, 'Submit an offer', 'Paste a message, upload a document or screenshot, or check a job URL.'], [BrainCircuit, 'Check for warning signs', 'AI checks longer English descriptions. Rules look for specific patterns like fee requests.'], [ListChecks, 'Review your report', 'Read the flagged phrases and follow practical steps to verify the offer.']].map(([I, h, p]) => <article key={h}><I /><h3>{h}</h3><p>{p}</p></article>)}</div></section>
            <section id="guide"><h2>Scam guide</h2><div className="grid">{[['Upfront fees', 'A “refundable” deposit to secure a role is a warning sign. Pause before paying for equipment or training.'], ['Recruiter impersonation', 'Look for misspelled domains. Confirm the recruiter through the employer’s official website.'], ['Identity theft', 'Keep banking codes and passwords private. Verify the employer before sharing identity documents.']].map(([h, p]) => <article key={h}><h3>{h}</h3><p>{p}</p></article>)}</div></section>
            <section id="faq"><h2>Frequently asked questions</h2>{faq.map(([q, a]) => <details key={q}><summary>{q}<ChevronDown /></summary><p>{a}</p></details>)}</section>
            <footer className="footer">
                <div className="footer-brand"><Logo /><p>Local-first job offer &amp; internship scam scanner built by <a className="author-link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">Shawan Darshan</a>. Open-source on <a className="author-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>.</p></div>
                <div className="footer-actions"><SocialLinks /><a className="top-link" href="#home">Back to top ↑</a></div>
            </footer>
        </main>
        <dialog ref={dialog} onCancel={() => M('')}><div className="spread"><h2>{modal}</h2><button aria-label="Close" onClick={() => M('')}><X /></button></div>
            {modal === 'Scan history' ? history.length ? <><p>Saved on this device</p>{history.map((r, i) => <button className="entry" key={i} onClick={() => { R(r); M('Analysis report') }}>{r.type} · {r.date} <b>{r.label}</b></button>)}<button onClick={() => save([])}><Trash2 />Clear history</button></> : <p>No scans yet. Your last 30 reports will appear here.</p> : report && <>
                <p>{report.type} · {report.date}</p><h2 style={{ color: report.score >= 60 ? '#ff7889' : '#e1c398' }}>{report.label} {report.score !== null && ' · ' + report.score + '/100'}</h2>
                <p>{report.type !== "Job URL" && <strong>Language model · </strong>}{report.signal}</p>{report.hits.map(h => <article key={h.title}><strong>{h.title} · <b>“{h.quote}”</b></strong><p>{h.advice}</p></article>)}
                <p>Experimental screening only. Verify the vacancy through the employer’s official careers page before sharing information or paying anything.</p>
                <div className="row"><button onClick={() => window.print()}><Printer />Print / PDF</button><button className="primary" onClick={() => { change(""); scan() }}>New scan</button></div></>}</dialog></div>
}
createRoot(document.getElementById('root')).render(<App />)
