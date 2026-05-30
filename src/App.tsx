import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  BarChart3,
  Bed,
  Bell,
  BookOpen,
  Calendar,
  Coffee,
  GraduationCap,
  Home,
  LogOut,
  Mail,
  Moon,
  Plus,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Thermometer,
  TrendingUp,
  User,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

type SectionId = 'home' | 'tracker' | 'statistics' | 'recommendations' | 'profile'
type Mood = 'Segar' | 'Oke' | 'Mengantuk' | 'Lelah'

type SleepSession = {
  date: string
  day: string
  bedtime: string
  wakeTime: string
  durationMinutes: number
  score: number
  mood: Mood
}

const sections: Array<{
  id: SectionId
  label: string
  icon: typeof Home
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tracker', label: 'Tracker', icon: Moon },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles },
  { id: 'profile', label: 'Profile', icon: User },
]

const initialSessions: SleepSession[] = [
  {
    date: 'Kamis, 29 Mei',
    day: 'Kam',
    bedtime: '22:30',
    wakeTime: '06:15',
    durationMinutes: 465,
    score: 82,
    mood: 'Segar',
  },
  {
    date: 'Rabu, 28 Mei',
    day: 'Rab',
    bedtime: '23:10',
    wakeTime: '06:40',
    durationMinutes: 450,
    score: 78,
    mood: 'Oke',
  },
  {
    date: 'Selasa, 27 Mei',
    day: 'Sel',
    bedtime: '00:05',
    wakeTime: '07:00',
    durationMinutes: 415,
    score: 71,
    mood: 'Mengantuk',
  },
  {
    date: 'Senin, 26 Mei',
    day: 'Sen',
    bedtime: '22:50',
    wakeTime: '06:30',
    durationMinutes: 460,
    score: 80,
    mood: 'Segar',
  },
  {
    date: 'Minggu, 25 Mei',
    day: 'Min',
    bedtime: '23:20',
    wakeTime: '06:35',
    durationMinutes: 435,
    score: 76,
    mood: 'Oke',
  },
  {
    date: 'Sabtu, 24 Mei',
    day: 'Sab',
    bedtime: '00:15',
    wakeTime: '07:45',
    durationMinutes: 450,
    score: 74,
    mood: 'Lelah',
  },
  {
    date: 'Jumat, 23 Mei',
    day: 'Jum',
    bedtime: '22:45',
    wakeTime: '06:20',
    durationMinutes: 455,
    score: 81,
    mood: 'Segar',
  },
]

const moods: Mood[] = ['Segar', 'Oke', 'Mengantuk', 'Lelah']

const recommendations = [
  {
    category: 'Lingkungan',
    title: 'Jaga suhu kamar 18-20 C',
    body: 'Suhu yang sejuk membantu tubuh masuk ke fase deep sleep lebih cepat.',
    icon: Thermometer,
  },
  {
    category: 'Pola makan',
    title: 'Hindari kafein setelah jam 14:00',
    body: 'Kafein bertahan hingga 8 jam di tubuh dan dapat menunda waktu tidur.',
    icon: Coffee,
  },
  {
    category: 'Kebiasaan',
    title: 'Mode malam 1 jam sebelum tidur',
    body: 'Kurangi cahaya biru agar produksi melatonin tetap stabil.',
    icon: Smartphone,
  },
  {
    category: 'Relaksasi',
    title: 'Coba rutinitas membaca 15 menit',
    body: 'Aktivitas tenang sebelum tidur menurunkan detak jantung dan stres.',
    icon: BookOpen,
  },
]

function durationFromTimes(bedtime: string, wakeTime: string) {
  const [bedHour, bedMinute] = bedtime.split(':').map(Number)
  const [wakeHour, wakeMinute] = wakeTime.split(':').map(Number)
  const bedTotal = bedHour * 60 + bedMinute
  let wakeTotal = wakeHour * 60 + wakeMinute

  if (wakeTotal <= bedTotal) {
    wakeTotal += 24 * 60
  }

  return wakeTotal - bedTotal
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${hours}j ${rest}m`
}

function shortDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${hours}h ${rest}m`
}

function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('home')
  const [sessions, setSessions] = useState(initialSessions)
  const [bedtime, setBedtime] = useState('22:30')
  const [wakeTime, setWakeTime] = useState('06:15')
  const [mood, setMood] = useState<Mood>('Segar')
  const [reminderEnabled, setReminderEnabled] = useState(true)
  const [nightModeEnabled, setNightModeEnabled] = useState(true)
  const [calendarEnabled, setCalendarEnabled] = useState(false)

  useEffect(() => {
    const updateActiveSection = () => {
      const probeY = window.scrollY + 160
      const current = sections.reduce<SectionId>((active, section) => {
        const element = document.getElementById(section.id)
        return element && element.offsetTop <= probeY ? section.id : active
      }, 'home')

      setActiveSection(current)
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)

    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [])

  const latestSession = sessions[0]
  const averageMinutes = useMemo(
    () =>
      Math.round(
        sessions.reduce((total, session) => total + session.durationMinutes, 0) /
          sessions.length,
      ),
    [sessions],
  )

  const chartData = useMemo(
    () =>
      [...sessions]
        .reverse()
        .map((session) => ({
          day: session.day,
          hours: Number((session.durationMinutes / 60).toFixed(2)),
          score: session.score,
        })),
    [sessions],
  )

  const handleNavClick = (id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const handleSaveSession = () => {
    const durationMinutes = durationFromTimes(bedtime, wakeTime)
    const today = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date())

    const score = Math.max(
      60,
      Math.min(96, Math.round(72 + (durationMinutes - 390) / 9)),
    )

    setSessions((current) => [
      {
        date: today.charAt(0).toUpperCase() + today.slice(1),
        day: 'Baru',
        bedtime,
        wakeTime,
        durationMinutes,
        score,
        mood,
      },
      ...current.slice(0, 6),
    ])
  }

  return (
    <div className="app-shell">
      <Header activeSection={activeSection} onNavClick={handleNavClick} />

      <main>
        <section id="home" className="page-section hero-section">
          <SectionIntro
            eyebrow="SleepTrack"
            title="Selamat pagi, Rin"
            description="Berikut ringkasan tidurmu malam ini. Tetap jaga rutinitas yang baik."
          />

          <div className="home-grid">
            <SleepScoreCard score={latestSession.score} />

            <MetricCard
              title="Statistik Mingguan"
              eyebrow="Weekly Statistics"
              icon={BarChart3}
              value={formatDuration(averageMinutes)}
              delta="+24m"
              footer={
                <ProgressBar
                  label="Konsistensi"
                  value={74}
                  tone="purple"
                />
              }
            />

            <SummaryCard session={latestSession} />

            <button
              className="quick-action-card"
              type="button"
              onClick={() => handleNavClick('tracker')}
            >
              <span>Quick Action</span>
              <strong>Catat Tidurmu</strong>
              <small>Tambahkan sesi tidur baru untuk menjaga rutinitas yang sehat.</small>
              <span className="quick-action-icon">
                <Plus size={26} />
              </span>
            </button>

            <article className="recommendation-preview">
              <div className="preview-icon">
                <Sparkles size={22} />
              </div>
              <div>
                <span>AI Recommendations</span>
                <h3>Saran untuk malam ini</h3>
                <p>
                  Kamu terbangun di tengah malam 2x. Coba turunkan suhu kamar ke
                  18-20 C untuk tidur yang lebih nyenyak.
                </p>
              </div>
              <button type="button" onClick={() => handleNavClick('recommendations')}>
                Lihat saran
              </button>
            </article>
          </div>
        </section>

        <section id="tracker" className="page-section tracker-section">
          <SectionIntro
            eyebrow="Tracker"
            title="Catat sesi tidur"
            description="Isi waktu tidur untuk malam ini dan lihat riwayat terakhirmu."
          />

          <div className="tracker-grid">
            <article className="card tracker-form">
              <div className="card-title-row">
                <div>
                  <h3>Sesi tidur baru</h3>
                  <p>Isi waktu tidur untuk malam ini</p>
                </div>
                <span className="soft-icon">
                  <Moon size={20} />
                </span>
              </div>

              <label className="time-field">
                <span>
                  <Bed size={20} />
                  Waktu tidur
                </span>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(event) => setBedtime(event.target.value)}
                />
              </label>

              <label className="time-field warm">
                <span>
                  <Sun size={20} />
                  Waktu bangun
                </span>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(event) => setWakeTime(event.target.value)}
                />
              </label>

              <div className="mood-group" aria-label="Perasaan saat bangun">
                <span>Bagaimana perasaanmu saat bangun?</span>
                <div>
                  {moods.map((item) => (
                    <button
                      key={item}
                      className={item === mood ? 'selected' : ''}
                      type="button"
                      onClick={() => setMood(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <button className="primary-action" type="button" onClick={handleSaveSession}>
                <Plus size={18} />
                Simpan sesi tidur
              </button>
            </article>

            <article className="card sleep-history">
              <div className="card-title-row">
                <div>
                  <h3>Riwayat tidur</h3>
                  <p>4 sesi terakhir</p>
                </div>
                <span className="soft-icon">
                  <Calendar size={20} />
                </span>
              </div>

              <div className="history-list">
                {sessions.slice(0, 4).map((session) => (
                  <div className="history-row" key={`${session.date}-${session.bedtime}`}>
                    <div>
                      <strong>{session.date}</strong>
                      <span>
                        {session.bedtime} {'->'} {session.wakeTime}
                      </span>
                    </div>
                    <span>{shortDuration(session.durationMinutes)}</span>
                    <b>{session.score}</b>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section id="statistics" className="page-section stats-section">
          <SectionIntro
            eyebrow="Statistics"
            title="Tren tidur mingguan"
            description="Pantau pola tidurmu untuk membuat perubahan yang lebih bijak."
          />

          <div className="stats-overview">
            <MetricTile
              title="Rata-rata durasi"
              value={formatDuration(averageMinutes)}
              delta="+24m"
              icon={Activity}
            />
            <MetricTile title="Konsistensi" value="74%" delta="+6%" icon={TrendingUp} />
            <MetricTile title="Hari tercatat" value={`${sessions.length}`} delta="minggu ini" icon={Calendar} />
          </div>

          <div className="stats-detail-grid">
            <article className="card chart-card">
              <div className="card-title-row">
                <div>
                  <h3>Durasi tidur 7 hari</h3>
                  <p>Setiap kolom mewakili total jam tidur per malam</p>
                </div>
                <span className="soft-icon">
                  <BarChart3 size={20} />
                </span>
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 8, bottom: 0, left: -24 }}>
                    <CartesianGrid vertical={false} stroke="#eef1fb" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <YAxis hide domain={[0, 10]} />
                    <Tooltip
                      cursor={{ fill: 'rgba(83, 107, 255, 0.08)' }}
                      formatter={(value) => [`${value} jam`, 'Durasi']}
                    />
                    <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#5874ff" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="card stages-card">
              <h3>Tahap tidur</h3>
              <p>Rata-rata minggu ini</p>
              <ProgressBar label="Deep sleep" value={28} tone="blue" />
              <ProgressBar label="Light sleep" value={52} tone="purple" />
              <ProgressBar label="REM" value={16} tone="orange" />
              <ProgressBar label="Awake" value={4} tone="muted" />
            </article>
          </div>

          <article className="card status-card">
            <h3>Indikator status tidur</h3>
            <p>Bagaimana kami menilai setiap malammu</p>
            <div className="status-pills">
              <span className="pill green">Tidur Baik</span>
              <span className="pill yellow">Perlu Diperbaiki</span>
              <span className="pill red">Kurang Tidur</span>
              <span className="pill blue">Konsisten</span>
              <span className="pill purple">Sedang</span>
              <span className="pill neutral">Tidak Ada Data</span>
            </div>
          </article>
        </section>

        <section id="recommendations" className="page-section recommendations-section">
          <SectionIntro
            eyebrow="AI Recommendations"
            title="Saran personal untukmu"
            description="Berdasarkan pola tidurmu minggu ini."
          />

          <article className="insight-banner">
            <span>Insight utama</span>
            <h3>Kamu terbangun rata-rata 2x semalam minggu ini.</h3>
            <p>
              Coba turunkan suhu ruangan dan hindari layar 1 jam sebelum tidur
              untuk mengurangi gangguan di tengah malam.
            </p>
          </article>

          <div className="recommendation-grid">
            {recommendations.map((item) => {
              const Icon = item.icon
              return (
                <article className="card recommendation-card" key={item.title}>
                  <span className="soft-icon">
                    <Icon size={20} />
                  </span>
                  <div>
                    <span>{item.category}</span>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section id="profile" className="page-section profile-section">
          <SectionIntro
            eyebrow="Profile"
            title="Profilmu"
            description="Atur preferensi tidur dan target pribadimu."
          />

          <div className="profile-grid">
            <article className="card profile-card">
              <div className="avatar">
                <User size={42} />
              </div>
              <h3>Rin Hasegawa</h3>
              <p>Mahasiswa - Semester 5</p>
              <div className="profile-field">
                <Mail size={18} />
                rin.h@univ.ac.id
              </div>
              <div className="profile-field">
                <GraduationCap size={18} />
                Teknik Informatika
              </div>
              <button type="button" className="secondary-action">
                <Settings size={18} />
                Edit profil
              </button>
            </article>

            <div className="profile-stack">
              <article className="card target-card">
                <h3>Target tidur</h3>
                <p>Disesuaikan dengan kebutuhan harianmu</p>
                <div className="target-grid">
                  <div>
                    <span>Target tidur</span>
                    <strong>8 jam / malam</strong>
                  </div>
                  <div>
                    <span>Waktu tidur ideal</span>
                    <strong>22:30</strong>
                  </div>
                  <div>
                    <span>Bangun ideal</span>
                    <strong>06:30</strong>
                  </div>
                </div>
              </article>

              <article className="card preference-card">
                <h3>Preferensi</h3>
                <PreferenceRow
                  icon={Bell}
                  title="Pengingat tidur"
                  description="21:45 setiap malam"
                  enabled={reminderEnabled}
                  onToggle={() => setReminderEnabled((value) => !value)}
                />
                <PreferenceRow
                  icon={Moon}
                  title="Mode malam otomatis"
                  description="Aktif setelah matahari terbenam"
                  enabled={nightModeEnabled}
                  onToggle={() => setNightModeEnabled((value) => !value)}
                />
                <PreferenceRow
                  icon={Calendar}
                  title="Sinkron kalender kuliah"
                  description="Sesuaikan tidur dengan jadwal"
                  enabled={calendarEnabled}
                  onToggle={() => setCalendarEnabled((value) => !value)}
                />
                <button type="button" className="logout-action">
                  <LogOut size={17} />
                  Keluar
                </button>
              </article>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

function Header({
  activeSection,
  onNavClick,
}: {
  activeSection: SectionId
  onNavClick: (id: SectionId) => void
}) {
  return (
    <header className="topbar">
      <button className="brand" type="button" onClick={() => onNavClick('home')}>
        <span>
          <Moon size={18} />
        </span>
        SleepTrack
      </button>

      <nav aria-label="Primary navigation">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={activeSection === id ? 'active' : ''}
            type="button"
            onClick={() => onNavClick(id)}
            title={label}
          >
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </header>
  )
}

function SectionIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="section-intro">
      <span>{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}

function SleepScoreCard({ score }: { score: number }) {
  return (
    <article className="card sleep-score-card">
      <div className="card-title-row">
        <div>
          <span>Sleep Score</span>
          <h3>Skor Tidur</h3>
        </div>
        <b>Excellent</b>
      </div>

      <div className="score-ring" style={{ '--score': `${score}%` } as React.CSSProperties}>
        <div>
          <strong>{score}</strong>
          <span>/ 100</span>
        </div>
      </div>

      <p>Kualitas tidurmu meningkat 8% dari kemarin</p>
    </article>
  )
}

function MetricCard({
  title,
  eyebrow,
  icon: Icon,
  value,
  delta,
  footer,
}: {
  title: string
  eyebrow: string
  icon: typeof Home
  value: string
  delta: string
  footer: React.ReactNode
}) {
  return (
    <article className="card metric-card">
      <div className="card-title-row">
        <div>
          <span>{eyebrow}</span>
          <h3>{title}</h3>
        </div>
        <span className="soft-icon">
          <Icon size={20} />
        </span>
      </div>
      <div className="metric-value">
        <strong>{value}</strong>
        <span>{delta}</span>
      </div>
      {footer}
    </article>
  )
}

function SummaryCard({ session }: { session: SleepSession }) {
  return (
    <article className="card summary-card">
      <div className="card-title-row">
        <div>
          <span>Last Night Summary</span>
          <h3>Ringkasan Tadi Malam</h3>
        </div>
        <b>{session.mood}</b>
      </div>
      <SummaryRow icon={Bed} label="Bedtime" value={session.bedtime} />
      <SummaryRow icon={Sun} label="Wake up" value={session.wakeTime} />
      <div className="duration-row">
        <span>Durasi total</span>
        <strong>{formatDuration(session.durationMinutes)}</strong>
      </div>
    </article>
  )
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Home
  label: string
  value: string
}) {
  return (
    <div className="summary-row">
      <span className="soft-icon">
        <Icon size={20} />
      </span>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}

function ProgressBar({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'blue' | 'purple' | 'orange' | 'muted'
}) {
  return (
    <div className="progress-row">
      <div>
        <span>{label}</span>
        <b>{value}%</b>
      </div>
      <div className={`progress-track ${tone}`}>
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function MetricTile({
  title,
  value,
  delta,
  icon: Icon,
}: {
  title: string
  value: string
  delta: string
  icon: typeof Home
}) {
  return (
    <article className="card metric-tile">
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{delta}</small>
      </div>
      <span className="soft-icon">
        <Icon size={20} />
      </span>
    </article>
  )
}

function PreferenceRow({
  icon: Icon,
  title,
  description,
  enabled,
  onToggle,
}: {
  icon: typeof Home
  title: string
  description: string
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <div className="preference-row">
      <span className="soft-icon">
        <Icon size={19} />
      </span>
      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <button
        type="button"
        className={`toggle ${enabled ? 'enabled' : ''}`}
        onClick={onToggle}
        aria-pressed={enabled}
        title={enabled ? 'Matikan' : 'Aktifkan'}
      >
        <span />
      </button>
    </div>
  )
}

export default App
