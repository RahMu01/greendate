import { useEffect, useRef, useState } from 'react'
import { Download, FileText, Mail, Plus, Printer, Share2, Trash2 } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { sfx } from '../lib/sfx'
import gubLogo from '../assets/coverpage/gub-logo.svg'
import cseLogo from '../assets/coverpage/cse-logo.svg'
import eeeLogo from '../assets/coverpage/eee-logo.svg'
import sweLogo from '../assets/coverpage/swe-logo.svg'
import texLogo from '../assets/coverpage/tex-logo.svg'
import busLogo from '../assets/coverpage/bus-logo.svg'
import engLogo from '../assets/coverpage/eng-logo.svg'
import lawLogo from '../assets/coverpage/law-logo.svg'
import socLogo from '../assets/coverpage/soc-logo.svg'
import jmcLogo from '../assets/coverpage/jmc-logo.svg'

type CoverType = 'lab' | 'assignment' | 'project' | 'proposal'
type Student = { name: string; id: string }

const DEPTS = {
  cse: { label: 'CSE — Computer Science and Engineering', line: 'Department of Computer Science and Engineering (CSE)', faculty: 'Faculty of Sciences and Engineering', program: 'B.Sc. in CSE', logo: cseLogo },
  eee: { label: 'EEE — Electrical and Electronic Engineering', line: 'Department of Electrical and Electronic Engineering (EEE)', faculty: 'Faculty of Sciences and Engineering', program: 'B.Sc. in EEE', logo: eeeLogo },
  swe: { label: 'SWE — Software Engineering', line: 'Department of Software Engineering (SWE)', faculty: 'Faculty of Sciences and Engineering', program: 'B.Sc. in SWE', logo: sweLogo },
  tex: { label: 'Textile Engineering', line: 'Department of Textile Engineering', faculty: 'Faculty of Sciences and Engineering', program: 'B.Sc. in Textile Engineering', logo: texLogo },
  bus: { label: 'Business Administration', line: 'Department of Business Administration', faculty: 'Faculty of Business Studies', program: 'BBA', logo: busLogo },
  eng: { label: 'English', line: 'Department of English', faculty: 'Faculty of Arts and Social Sciences', program: 'BA in English', logo: engLogo },
  law: { label: 'Law', line: 'Department of Law', faculty: 'Faculty of Law', program: 'LLB', logo: lawLogo },
  soc: { label: 'Sociology', line: 'Department of Sociology', faculty: 'Faculty of Arts and Social Sciences', program: 'BSS in Sociology', logo: socLogo },
  jmc: { label: 'Journalism and Media Communication', line: 'Department of Journalism and Media Communication (JMC)', faculty: 'Faculty of Arts and Social Sciences', program: 'BSS in JMC', logo: jmcLogo },
} as const
type DeptKey = keyof typeof DEPTS

const TYPES: { key: CoverType; label: string; status: string }[] = [
  { key: 'lab', label: 'Lab Report', status: 'Lab Report Status' },
  { key: 'assignment', label: 'Assignment', status: 'Assignment Status' },
  { key: 'project', label: 'Project Report', status: 'Project Report Status' },
  { key: 'proposal', label: 'Project Proposal', status: 'Project Proposal Status' },
]

const today = () => new Date().toISOString().slice(0, 10)
const fmtDate = (v: string) => {
  if (!v) return ''
  const [y, m, d] = v.split('-')
  return `${d}/${m}/${y}`
}

const inputCls =
  'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-[15px] text-ink outline-none focus:border-brand-emerald'
const labelCls = 'mb-1 mt-3 block text-xs font-semibold text-muted'

export default function CoverPagePage() {
  const [type, setType] = useState<CoverType>('lab')
  const [dept, setDept] = useState<DeptKey>('cse')
  const [deptLine, setDeptLine] = useState<string>(DEPTS.cse.line)
  const [faculty, setFaculty] = useState<string>(DEPTS.cse.faculty)
  const [semester, setSemester] = useState('Spring')
  const [year, setYear] = useState('2027')
  const [program, setProgram] = useState<string>(DEPTS.cse.program)
  const [shift, setShift] = useState('Day')
  const [no, setNo] = useState('01')
  const [courseTitle, setCourseTitle] = useState('Algorithm Lab')
  const [courseCode, setCourseCode] = useState('CSE 208')
  const [section, setSection] = useState('250_D1')
  const [expName, setExpName] = useState('')
  const [projTitle, setProjTitle] = useState('')
  const [projSub, setProjSub] = useState('')
  const [projTag, setProjTag] = useState('')
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const raw = localStorage.getItem('greendate-coverpage-students')
      if (raw) return JSON.parse(raw) as Student[]
    } catch { /* ignore */ }
    return [{ name: '', id: '' }]
  })
  const [labDate, setLabDate] = useState(today())
  const [subDate, setSubDate] = useState(today())
  const [teacher, setTeacher] = useState('')
  const [showStatus, setShowStatus] = useState(true)
  const [showWatermark, setShowWatermark] = useState(true)
  const [busy, setBusy] = useState('')
  const [hint, setHint] = useState('Share/Print buttons attach the PDF automatically — you only choose WhatsApp or Gmail.')

  const pageRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useEffect(() => {
    try { localStorage.setItem('greendate-coverpage-students', JSON.stringify(students)) } catch { /* ignore */ }
  }, [students])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const update = () => setScale(Math.min(1, (stage.clientWidth - 24) / (210 * 3.7795)))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  const applyDept = (k: DeptKey) => {
    setDept(k)
    setDeptLine(DEPTS[k].line)
    setFaculty(DEPTS[k].faculty)
    setProgram(DEPTS[k].program)
  }

  const pdfName = `CoverPage-${type}${no ? `-${no}` : ''}.pdf`.replace(/\s+/g, '-')

  async function makePdfBlob(): Promise<Blob> {
    const el = pageRef.current
    if (!el) throw new Error('no page')
    const wrap = el.parentElement as HTMLElement
    const prev = wrap.style.transform
    wrap.style.transform = 'none'
    try {
      const html2pdf = (await import('html2pdf.js')).default as unknown as (
        ) => { set: (o: object) => { from: (e: HTMLElement) => { outputPdf: (t: string) => Promise<Blob> } } }
      return await html2pdf()
        .set({
          margin: 0,
          filename: pdfName,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(el)
        .outputPdf('blob')
    } finally {
      wrap.style.transform = prev
    }
  }

  async function downloadPdf() {
    const blob = await makePdfBlob()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = pdfName
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }

  async function sharePdf(text: string, title: string, fallback: () => void, okHint: string) {
    try {
      const blob = await makePdfBlob()
      const file = new File([blob], pdfName, { type: 'application/pdf' })
      if (navigator.canShare?.({ files: [file] })) {
        setHint(okHint)
        await navigator.share({ files: [file], title, text })
        return
      }
      await downloadPdf()
      setHint('This browser cannot attach automatically — PDF downloaded, attach it manually.')
      fallback()
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      try { await downloadPdf() } catch { /* ignore */ }
      setHint('Auto-attach blocked here — PDF downloaded, attach it manually.')
      fallback()
    }
  }

  const run = async (key: string, fn: () => Promise<void>) => {
    sfx.pop()
    setBusy(key)
    try { await fn() } finally { setBusy('') }
  }

  const compact = students.length > 1 || type === 'project' || type === 'proposal'
  const compact2 = students.length >= 4
  const deptFont = deptLine.length > 52 ? '14pt' : deptLine.length > 44 ? '15pt' : '16.5pt'

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="text-center">
          <FileText className="mx-auto h-12 w-12 text-brand-emerald" aria-hidden />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Cover<span className="text-brand-emerald">Page</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Lab, Assignment, Project — কভার পেজ বানাও, PDF ডাউনলোড করো, ক্যাম্পাস প্রিন্টে পাঠাও 🖨️
          </p>
        </div>

        <div className="mt-8 grid items-start gap-5 lg:grid-cols-[380px_1fr]">
          {/* ===== Form ===== */}
          <section className="rounded-[1.75rem] bg-card p-5 ring-1 ring-line">
            <h2 className="text-sm font-extrabold text-brand-emerald">1. Cover type</h2>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => { sfx.click(); setType(t.key) }}
                  className={`rounded-xl px-2 py-2.5 text-[13px] font-bold ring-1 transition active:scale-95 ${
                    type === t.key ? 'bg-brand-emerald text-white ring-brand-emerald' : 'bg-surface text-muted ring-line'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <h2 className="mt-6 text-sm font-extrabold text-brand-emerald">2. Department</h2>
            <label className={labelCls}>Department (university logo locked 🔒)</label>
            <select className={inputCls} value={dept} onChange={(e) => applyDept(e.target.value as DeptKey)}>
              {Object.entries(DEPTS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <label className={labelCls}>Department line</label>
            <input className={inputCls} value={deptLine} onChange={(e) => setDeptLine(e.target.value)} />
            <label className={labelCls}>Faculty line</label>
            <input className={inputCls} value={faculty} onChange={(e) => setFaculty(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Semester</label>
                <select className={inputCls} value={semester} onChange={(e) => setSemester(e.target.value)}>
                  <option>Spring</option><option>Summer</option><option>Fall</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Year</label>
                <input className={inputCls} value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" />
              </div>
              <div>
                <label className={labelCls}>Program</label>
                <input className={inputCls} value={program} onChange={(e) => setProgram(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Shift</label>
                <select className={inputCls} value={shift} onChange={(e) => setShift(e.target.value)}>
                  <option>Day</option><option>Evening</option>
                </select>
              </div>
            </div>

            <h2 className="mt-6 text-sm font-extrabold text-brand-emerald">3. Middle section</h2>
            {(type === 'lab' || type === 'assignment') && (
              <>
                <label className={labelCls}>{type === 'lab' ? 'Lab Report No' : 'Assignment No'}</label>
                <input className={inputCls} value={no} onChange={(e) => setNo(e.target.value)} placeholder="01" />
              </>
            )}
            {(type === 'project' || type === 'proposal') && (
              <>
                <label className={labelCls}>Project Title</label>
                <input className={inputCls} value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="AIR DEFENSE SYSTEM" />
                <label className={labelCls}>Subtitle</label>
                <input className={inputCls} value={projSub} onChange={(e) => setProjSub(e.target.value)} placeholder="With Telegram Alert Integration" />
                <label className={labelCls}>Tagline</label>
                <input className={inputCls} value={projTag} onChange={(e) => setProjTag(e.target.value)} placeholder="An Arduino-Based Ultrasonic Radar and Alert Prototype" />
              </>
            )}
            <label className={labelCls}>Course Title</label>
            <input className={inputCls} value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="Structured Programming Lab" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Course Code</label>
                <input className={inputCls} value={courseCode} onChange={(e) => setCourseCode(e.target.value)} placeholder="CSE 206" />
              </div>
              <div>
                <label className={labelCls}>Section</label>
                <input className={inputCls} value={section} onChange={(e) => setSection(e.target.value)} placeholder="250_D2" />
              </div>
            </div>
            {(type === 'lab' || type === 'assignment') && (
              <>
                <label className={labelCls}>{type === 'lab' ? 'Lab Experiment Name' : 'Assignment Topic'}</label>
                <input className={inputCls} value={expName} onChange={(e) => setExpName(e.target.value)} placeholder="Quick Sort Implementation using Linked List." />
              </>
            )}

            <h2 className="mt-6 text-sm font-extrabold text-brand-emerald">4. Student</h2>
            {students.map((s, i) => (
              <div key={i}>
                <label className={labelCls}>Student {i + 1} name</label>
                <input className={inputCls} value={s.name} placeholder="Md Rahmat Ullah"
                  onChange={(e) => setStudents(students.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <label className={labelCls}>Student {i + 1} ID</label>
                <input className={inputCls} value={s.id} placeholder="250002044" inputMode="numeric"
                  onChange={(e) => setStudents(students.map((x, j) => (j === i ? { ...x, id: e.target.value } : x)))} />
                {i > 0 && (
                  <button type="button" onClick={() => setStudents(students.filter((_, j) => j !== i))}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-rose-500 ring-1 ring-rose-500/40 active:scale-95">
                    <Trash2 className="h-3.5 w-3.5" /> Remove this student
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => { sfx.click(); setStudents([...students, { name: '', id: '' }]) }}
              className="mt-4 flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-brand-emerald/50 py-2.5 text-sm font-bold text-brand-emerald active:scale-95">
              <Plus className="h-4 w-4" /> Add more student
            </button>

            {type === 'lab' && (
              <>
                <label className={labelCls}>Lab date</label>
                <input type="date" className={inputCls} value={labDate} onChange={(e) => setLabDate(e.target.value)} />
              </>
            )}
            <label className={labelCls}>Submission date</label>
            <input type="date" className={inputCls} value={subDate} onChange={(e) => setSubDate(e.target.value)} />
            <label className={labelCls}>Course teacher's name</label>
            <input className={inputCls} value={teacher} onChange={(e) => setTeacher(e.target.value)} placeholder="Jarin Tasnim Tonvi" />

            <label className="mt-4 flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={showStatus} onChange={(e) => setShowStatus(e.target.checked)} />
              Show status box (Marks / Signature)
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={showWatermark} onChange={(e) => setShowWatermark(e.target.checked)} />
              Show watermark
            </label>

            <button type="button" disabled={!!busy} onClick={() => run('dl', downloadPdf)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-emerald py-3.5 font-extrabold text-white shadow-lg shadow-brand-emerald/25 transition active:scale-95 disabled:opacity-60">
              <Download className="h-5 w-5" /> {busy === 'dl' ? 'Making PDF…' : 'Download PDF'}
            </button>
            <button type="button" disabled={!!busy}
              onClick={() => run('share', () => sharePdf('My cover page PDF for print', 'Cover Page', () => {}, 'PDF attached ✅ Choose WhatsApp or Gmail.'))}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 py-3.5 font-extrabold text-white transition active:scale-95 disabled:opacity-60">
              <Share2 className="h-5 w-5" /> {busy === 'share' ? 'Making PDF…' : 'Share PDF — WhatsApp / Mail'}
            </button>
            <button type="button" disabled={!!busy}
              onClick={() => run('wa', () => sharePdf(
                'Ikramul Akher Bhuiyan, Please Print it...',
                'Cover Page for Print',
                () => window.open('https://wa.me/8801755561996?text=' + encodeURIComponent('Ikramul Akher Bhuiyan, Please Print it...'), '_blank'),
                'PDF attached ✅ Now choose WhatsApp → Ikramul Akher Bhuiyan → Send.',
              ))}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#075e54] py-3.5 font-extrabold text-white transition active:scale-95 disabled:opacity-60">
              <Printer className="h-5 w-5" /> {busy === 'wa' ? 'Making PDF…' : 'Print — Ikramul Akher Bhuiyan (WhatsApp)'}
            </button>
            <button type="button" disabled={!!busy}
              onClick={() => run('mail', () => sharePdf(
                'Assalamu Alaikum, please print the attached cover page. Send to: print@green.edu.bd',
                'Please Print — Cover Page',
                () => { window.location.href = 'mailto:print@green.edu.bd?subject=' + encodeURIComponent('Please Print — Cover Page') },
                'PDF attached ✅ Now choose Gmail → write print@green.edu.bd → Send.',
              ))}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-3.5 font-extrabold text-white transition active:scale-95 disabled:opacity-60">
              <Mail className="h-5 w-5" /> {busy === 'mail' ? 'Making PDF…' : 'Print — print@green.edu.bd'}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted">{hint}</p>
          </section>

          {/* ===== A4 preview ===== */}
          <section ref={stageRef} className="overflow-hidden rounded-[1.75rem] bg-card p-3 ring-1 ring-line">
            <div style={{ height: 297 * 3.7795 * scale }}>
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: '210mm' }}>
                <div ref={pageRef} className={`cover-page${compact ? ' cover-compact' : ''}${compact2 ? ' cover-compact2' : ''}`}>
                  {showWatermark && <img className="cover-watermark" src={gubLogo} alt="" />}
                  <div className="cover-content">
                    <div className="cover-logos">
                      <img className="cover-gub" src={gubLogo} alt="Green University of Bangladesh" />
                      <img className="cover-deptlogo" src={DEPTS[dept].logo} alt="" />
                    </div>
                    <div className="cover-uni">Green University of Bangladesh</div>
                    <div className="cover-deptname" style={{ fontSize: compact2 ? undefined : deptFont }}>{deptLine}</div>
                    <div className="cover-faculty">{faculty}</div>
                    <div className="cover-semester">Semester: ({semester}, Year:{year}), {program} ({shift})</div>

                    {(type === 'lab' || type === 'assignment') ? (
                      <div className="cover-labblock">
                        <div className="cover-labno">{type === 'lab' ? 'Lab Report No' : 'Assignment No'} : {no}</div>
                        <div className="cover-labline">Course Title: {courseTitle}</div>
                        <div className="cover-labrow"><span>Course Code: {courseCode}</span><span>Section: {section}</span></div>
                        <div className="cover-labexp">
                          <span>{type === 'lab' ? 'Lab Experiment Name:' : 'Assignment Topic:'}</span>
                          <span>{expName}</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="cover-titleblock">
                          <div className="cover-rule" />
                          <div className="cover-kicker">{type === 'project' ? 'PROJECT REPORT' : 'PROJECT PROPOSAL'}</div>
                          <div className="cover-ptitle">{projTitle}</div>
                          <div className="cover-psub">{projSub}</div>
                          <div className="cover-ptag">{projTag}</div>
                          <div className="cover-rule" />
                        </div>
                        <div className="cover-labblock" style={{ marginTop: '7mm' }}>
                          <div className="cover-labline">Course Title: {courseTitle}</div>
                          <div className="cover-labrow"><span>Course Code: {courseCode}</span><span>Section: {section}</span></div>
                        </div>
                      </>
                    )}

                    <div className="cover-student">
                      <h2>Student Details</h2>
                      <table>
                        <tbody>
                          <tr><td>Name</td><td>ID</td></tr>
                          {students.map((s, i) => (
                            <tr key={i}><td>{s.name}</td><td>{s.id}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="cover-meta">
                      {type === 'lab' && <div className="cover-mrow"><span>Lab Date</span><span>: {fmtDate(labDate)}</span></div>}
                      <div className="cover-mrow"><span>Submission Date</span><span>: {fmtDate(subDate)}</span></div>
                      <div className="cover-mrow"><span>Course Teacher's Name</span><span>: {teacher}</span></div>
                    </div>

                    {showStatus && (
                      <div className="cover-status">
                        <h3>{TYPES.find((t) => t.key === type)?.status}</h3>
                        <div className="cover-srow"><span><b>Marks:</b> ....................................</span><span><b>Signature:</b>........................</span></div>
                        <div className="cover-srow"><span><b>Comments:</b>....................................</span><span><b>Date:</b>........................</span></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <style>{COVER_CSS}</style>
    </div>
  )
}

const COVER_CSS = `
.cover-page{position:relative;width:210mm;height:297mm;padding:13mm 20mm 12mm;background:#fff;color:#111;overflow:hidden;font-family:"Times New Roman",Times,serif;flex:none}
.cover-watermark{position:absolute;top:48%;left:50%;transform:translate(-50%,-50%);width:150mm;opacity:.10}
.cover-content{position:relative;z-index:1;text-align:center}
.cover-logos{display:flex;justify-content:center;align-items:center;gap:14mm;height:30mm}
.cover-gub{width:62mm;max-height:30mm;object-fit:contain}
.cover-deptlogo{width:32mm;max-height:30mm;object-fit:contain}
.cover-uni{margin-top:4mm;font-size:21pt;font-weight:bold;color:#0a9b4d}
.cover-deptname{font-size:16.5pt;font-weight:bold;margin-top:2.5mm;white-space:nowrap}
.cover-faculty{font-size:16.5pt;font-weight:bold;margin-top:2.5mm;white-space:nowrap}
.cover-semester{font-size:14.5pt;font-weight:bold;margin-top:2.5mm}
.cover-labblock{margin-top:11mm;text-align:left;font-weight:bold}
.cover-labno{text-align:center;font-size:16pt}
.cover-labline{margin-top:3mm;font-size:15.5pt;text-align:center}
.cover-labrow{margin-top:3mm;font-size:15.5pt;display:flex;justify-content:center;gap:22mm}
.cover-labexp{margin-top:12mm;font-size:15pt;display:grid;grid-template-columns:62mm 1fr;line-height:1.45}
.cover-titleblock{margin-top:10mm}
.cover-rule{border-top:2.2px solid #1d3a4d}
.cover-kicker{margin-top:6mm;font-size:15pt;letter-spacing:6px;color:#1d3a4d}
.cover-ptitle{margin-top:4mm;font-size:29pt;font-weight:bold}
.cover-psub{margin-top:3mm;font-size:18pt;font-weight:bold}
.cover-ptag{margin-top:3mm;margin-bottom:6mm;font-size:14pt;font-style:italic}
.cover-student{margin-top:10mm}
.cover-student h2{font-size:15pt}
.cover-student table{width:100%;border-collapse:collapse;margin-top:2mm;font-size:14.5pt}
.cover-student td{border:1.4px solid #111;padding:3mm 4mm;font-weight:bold;width:50%}
.cover-meta{margin-top:9mm;text-align:left;font-size:14.5pt;font-weight:bold;line-height:1.9;padding-left:4mm}
.cover-mrow{display:grid;grid-template-columns:70mm 1fr;white-space:nowrap}
.cover-status{margin:10mm 12mm 0;border:1.6px solid #111;padding:5mm 8mm 6mm;text-align:left;font-size:14pt}
.cover-status h3{text-align:center;font-size:15pt;text-decoration:underline;margin-bottom:4mm}
.cover-srow{display:flex;justify-content:space-between;margin-top:3.5mm}
.cover-compact .cover-student{margin-top:5mm}
.cover-compact .cover-meta{margin-top:5mm;line-height:1.7}
.cover-compact .cover-status{margin-top:5mm}
.cover-compact .cover-titleblock{margin-top:6mm}
.cover-compact .cover-labblock{margin-top:6mm}
.cover-compact .cover-labexp{margin-top:7mm}
.cover-compact .cover-student td{padding:2.2mm 4mm}
.cover-compact2 .cover-logos{height:23mm}
.cover-compact2 .cover-uni{font-size:19pt;margin-top:2.5mm}
.cover-compact2 .cover-deptname,.cover-compact2 .cover-faculty{font-size:14.5pt;margin-top:1.8mm}
.cover-compact2 .cover-semester{font-size:13pt;margin-top:1.8mm}
.cover-compact2 .cover-labblock{margin-top:5mm}
.cover-compact2 .cover-labexp{margin-top:5mm;font-size:13.5pt}
.cover-compact2 .cover-titleblock{margin-top:4mm}
.cover-compact2 .cover-ptitle{font-size:24pt}
.cover-compact2 .cover-student{margin-top:4mm}
.cover-compact2 .cover-student table{font-size:13pt}
.cover-compact2 .cover-student td{padding:1.7mm 4mm}
.cover-compact2 .cover-meta{margin-top:4mm;font-size:13pt;line-height:1.55}
.cover-compact2 .cover-status{margin-top:4mm;padding:3.5mm 7mm 4mm;font-size:12pt}
.cover-compact2 .cover-status h3{font-size:13pt;margin-bottom:2.5mm}
.cover-compact2 .cover-srow{margin-top:2.5mm}
`
