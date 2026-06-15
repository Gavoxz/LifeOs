import { useState, useEffect, useRef, useCallback } from "react";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DESIGN TOKENS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const tokens = {
  colors: {
    bg: "#FAFAF8",
    surface: "#FFFFFF",
    surfaceAlt: "#F5F3EF",
    rose: "#C8839A",
    roseDark: "#A8627A",
    roseLight: "#F0D8E2",
    roseFaint: "#FBF2F6",
    gold: "#C9A96E",
    goldLight: "#F7EDD8",
    sage: "#7FA688",
    sageLight: "#D8EBDd",
    lavender: "#9B8EC4",
    lavLight: "#E8E4F5",
    text: "#1A1714",
    textSub: "#6B6560",
    textMute: "#A8A4A0",
    border: "#EAE7E2",
    borderStrong: "#D4CFC9",
  },
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DATABASE LAYER — Persistent Storage API
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const DB = {
  async get(key) {
    try {
      const result = await window.storage.get(key);
      return result ? JSON.parse(result.value) : null;
    } catch {
      return null;
    }
  },
  async set(key, value) {
    try {
      await window.storage.set(key, JSON.stringify(value));
    } catch (e) {
      console.warn("DB.set failed:", e);
    }
  },
  async del(key) {
    try { await window.storage.delete(key); } catch {}
  },
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// STATIC DATA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const VERSES = [
  { text: "Tudo o que fizer, faça-o de todo o coração, como para o Senhor.", ref: "Colossenses 3:23" },
  { text: "Não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus.", ref: "Isaías 41:10" },
  { text: "Posso tudo naquele que me fortalece.", ref: "Filipenses 4:13" },
  { text: "Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.", ref: "Salmos 37:5" },
  { text: "Porque sou eu que conheço os planos que tenho para vocês, planos de fazê-los prosperar.", ref: "Jeremias 29:11" },
  { text: "Confie no Senhor de todo o seu coração e não se apoie em seu próprio entendimento.", ref: "Provérbios 3:5" },
  { text: "A fé é a certeza daquilo que esperamos e a prova das coisas que não vemos.", ref: "Hebreus 11:1" },
];

const MESSAGES = [
  "Você está fazendo mais do que imagina. 🌸",
  "Cada passo pequeno é uma vitória real.",
  "Deus está cuidando de cada detalhe da sua vida.",
  "Você é mais forte do que pensa.",
  "Continue firme. Você vai chegar lá.",
  "Orgulho de você. Sério.",
  "Sua dedicação é inspiradora.",
  "Hoje você escolheu crescer. Isso importa.",
];

const WEEK_ROUTINE = {
  Segunda: [
    { time: "05:30", label: "Acordar", icon: "🌅", category: "pessoal" },
    { time: "06:20", label: "Saída para o trabalho", icon: "🚌", category: "trabalho" },
    { time: "07:50–14:00", label: "Trabalho", icon: "💼", category: "trabalho" },
    { time: "16:00–16:30", label: "Banho & lanche", icon: "🛁", category: "pessoal" },
    { time: "16:30–17:00", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "17:00–18:00", label: "Academia", icon: "🏋️", category: "saude" },
    { time: "18:00–18:30", label: "Preparação escola", icon: "🎒", category: "escola" },
    { time: "19:00–23:00", label: "Escola", icon: "📚", category: "escola" },
    { time: "23:30", label: "Dormir", icon: "🌙", category: "pessoal" },
  ],
  Terça: [
    { time: "06:30", label: "Acordar", icon: "🌅", category: "pessoal" },
    { time: "07:40–13:50", label: "Jovem Aprendiz", icon: "💼", category: "trabalho" },
    { time: "16:00–16:30", label: "Banho & lanche", icon: "🛁", category: "pessoal" },
    { time: "16:30–17:00", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "17:00–18:00", label: "Estudos Vestibular", icon: "📐", category: "estudos" },
    { time: "18:00–18:30", label: "Preparação escola", icon: "🎒", category: "escola" },
    { time: "19:00–23:00", label: "Escola", icon: "📚", category: "escola" },
    { time: "23:30", label: "Dormir", icon: "🌙", category: "pessoal" },
  ],
  Quarta: [
    { time: "05:30", label: "Acordar", icon: "🌅", category: "pessoal" },
    { time: "06:20", label: "Saída para o trabalho", icon: "🚌", category: "trabalho" },
    { time: "07:40–14:00", label: "Trabalho", icon: "💼", category: "trabalho" },
    { time: "16:00–16:30", label: "Banho & lanche", icon: "🛁", category: "pessoal" },
    { time: "16:30–17:00", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "17:00–18:00", label: "Academia", icon: "🏋️", category: "saude" },
    { time: "18:00–18:30", label: "Preparação escola", icon: "🎒", category: "escola" },
    { time: "19:00–23:00", label: "Escola", icon: "📚", category: "escola" },
    { time: "23:30", label: "Dormir", icon: "🌙", category: "pessoal" },
  ],
  Quinta: [
    { time: "05:30", label: "Acordar", icon: "🌅", category: "pessoal" },
    { time: "06:20", label: "Saída para o trabalho", icon: "🚌", category: "trabalho" },
    { time: "07:40–14:00", label: "Trabalho", icon: "💼", category: "trabalho" },
    { time: "16:00–16:30", label: "Banho & lanche", icon: "🛁", category: "pessoal" },
    { time: "16:30–17:00", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "17:00–18:00", label: "Estudos Vestibular", icon: "📐", category: "estudos" },
    { time: "18:00–18:30", label: "Preparação escola", icon: "🎒", category: "escola" },
    { time: "19:00–23:00", label: "Escola", icon: "📚", category: "escola" },
    { time: "23:30", label: "Dormir", icon: "🌙", category: "pessoal" },
  ],
  Sexta: [
    { time: "05:30", label: "Acordar", icon: "🌅", category: "pessoal" },
    { time: "06:20", label: "Saída para o trabalho", icon: "🚌", category: "trabalho" },
    { time: "07:40–14:00", label: "Trabalho", icon: "💼", category: "trabalho" },
    { time: "16:00–16:30", label: "Banho & lanche", icon: "🛁", category: "pessoal" },
    { time: "16:30–17:00", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "17:00–18:00", label: "Academia", icon: "🏋️", category: "saude" },
    { time: "18:00–19:30", label: "Autocuidado 💅", icon: "✨", category: "pessoal" },
    { time: "19:00–23:00", label: "Escola", icon: "📚", category: "escola" },
    { time: "23:30", label: "Dormir", icon: "🌙", category: "pessoal" },
  ],
  Sábado: [
    { time: "08:00–10:30", label: "Inglês", icon: "🇺🇸", category: "estudos" },
    { time: "10:30–11:00", label: "Arrumar quarto", icon: "🧹", category: "pessoal" },
    { time: "11:00–12:00", label: "Academia", icon: "🏋️", category: "saude" },
    { time: "14:00–15:00", label: "Estudos Vestibular", icon: "📐", category: "estudos" },
    { time: "15:00–15:30", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "15:30+", label: "Dia livre 🌸", icon: "☀️", category: "pessoal" },
  ],
  Domingo: [
    { time: "Manhã", label: "Igreja", icon: "⛪", category: "espiritual" },
    { time: "Tarde", label: "Descanso", icon: "😴", category: "pessoal" },
    { time: "17:00–18:00", label: "Planejamento semanal", icon: "📋", category: "planejamento" },
    { time: "18:00–18:30", label: "Devocional", icon: "📖", category: "espiritual" },
    { time: "Noite", label: "Descanso", icon: "🌙", category: "pessoal" },
  ],
};

const SUBJECT_COLORS = {
  "Matemática":  { bg: "#FEF3F2", accent: "#E53E3E", dot: "#FC8181" },
  "Português":   { bg: "#EBF8FF", accent: "#2B6CB0", dot: "#63B3ED" },
  "Biologia":    { bg: "#F0FFF4", accent: "#276749", dot: "#68D391" },
  "Química":     { bg: "#FFFFF0", accent: "#744210", dot: "#F6E05E" },
  "Física":      { bg: "#FAF5FF", accent: "#553C9A", dot: "#B794F4" },
  "História":    { bg: "#FFF5F5", accent: "#9B2335", dot: "#FC8181" },
  "Geografia":   { bg: "#F0FFF4", accent: "#22543D", dot: "#9AE6B4" },
  "Inglês":      { bg: "#EBF8FF", accent: "#2C5282", dot: "#90CDF4" },
  "Redação":     { bg: "#FED7E2", accent: "#97266D", dot: "#F687B3" },
};

const CAT_COLOR = {
  espiritual:   { bg: "#F7EDD8", text: "#92681D", dot: "#C9A96E" },
  trabalho:     { bg: "#E8E4F5", text: "#553C9A", dot: "#9B8EC4" },
  escola:       { bg: "#EBF8FF", text: "#2B6CB0", dot: "#63B3ED" },
  estudos:      { bg: "#F0FFF4", text: "#276749", dot: "#68D391" },
  saude:        { bg: "#FEE2E2", text: "#991B1B", dot: "#F87171" },
  pessoal:      { bg: "#F5F3EF", text: "#6B6560", dot: "#A8A4A0" },
  planejamento: { bg: "#FBF2F6", text: "#A8627A", dot: "#C8839A" },
};

const DEFAULT_HABITS = [
  { id: "devocional",   icon: "📖", label: "Devocional",   description: "Tempo com Deus" },
  { id: "academia",     icon: "🏋️", label: "Academia",     description: "Exercitar o corpo" },
  { id: "vestibular",   icon: "📐", label: "Vestibular",   description: "Estudar para o futuro" },
  { id: "sono",         icon: "🌙", label: "Dormir cedo",  description: "Descanso de qualidade" },
  { id: "quarto",       icon: "🧹", label: "Organizar",    description: "Espaço limpo" },
  { id: "planejamento", icon: "📋", label: "Planejar",     description: "Semana com intenção" },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// UTILS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const getDayName = () => ["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"][new Date().getDay()];
const getGreeting = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
const getDateStr  = () => new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
const todayKey    = () => new Date().toISOString().split("T")[0]; // YYYY-MM-DD
const weekKey     = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return `week-${d.toISOString().split("T")[0]}`; };

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// LOADING SPINNER
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Loader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4" style={{ background: tokens.colors.bg }}>
      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: tokens.colors.rose }}>
        <span style={{ color: "white", fontSize: 22, fontWeight: 800 }}>L</span>
      </div>
      <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: `${tokens.colors.rose}30`, borderTopColor: tokens.colors.rose }} />
      <p className="text-sm" style={{ color: tokens.colors.textMute }}>Carregando seus dados...</p>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SAVE INDICATOR
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function SaveBadge({ saving }) {
  return (
    <div
      className="flex items-center gap-1 transition-all"
      style={{ opacity: saving ? 1 : 0 }}
    >
      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: tokens.colors.sage }} />
      <span className="text-xs" style={{ color: tokens.colors.sage }}>salvando…</span>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ICONS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const Ico = {
  home:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  clock:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  check2:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
  book:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
  shield:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  cal:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCREEN 1 — DASHBOARD
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Dashboard({ habits, completedHabits, onToggleHabit, routineChecks, todayRoutine }) {
  const verse   = VERSES[new Date().getDay() % VERSES.length];
  const msgIdx  = useRef(Math.floor(Math.random() * MESSAGES.length)).current;
  const [showMsg, setShowMsg] = useState(false);

  useEffect(() => { const t = setTimeout(() => setShowMsg(true), 700); return () => clearTimeout(t); }, []);

  const done     = completedHabits.length;
  const total    = habits.length;
  const pct      = total > 0 ? Math.round((done / total) * 100) : 0;
  const doneRtn  = Object.values(routineChecks).filter(Boolean).length;
  const now      = new Date();
  const nowMin   = now.getHours() * 60 + now.getMinutes();
  const nextAct  = todayRoutine.find(it => {
    const parts = it.time.split("–")[0].split(":").map(Number);
    return parts.length >= 2 && (parts[0] * 60 + parts[1]) > nowMin;
  });

  return (
    <div className="px-5 py-6 space-y-5">
      {/* Header */}
      <div className="space-y-0.5">
        <p className="text-sm font-medium tracking-wide" style={{ color: tokens.colors.rose }}>{getGreeting()}, Livia ✦</p>
        <h1 className="text-2xl font-semibold" style={{ color: tokens.colors.text, letterSpacing: "-0.02em" }}>Como está hoje?</h1>
        <p className="text-sm capitalize" style={{ color: tokens.colors.textMute }}>{getDateStr()}</p>
      </div>

      {/* Verse */}
      <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#C8839A 0%,#9B8EC4 100%)" }}>
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10" style={{ background: "white", transform: "translate(25%,-25%)" }} />
        <p className="text-xs font-semibold tracking-widest uppercase text-white/70 mb-2">Versículo do Dia</p>
        <p className="text-sm text-white font-medium leading-relaxed italic">"{verse.text}"</p>
        <p className="text-xs text-white/60 mt-2 font-medium">{verse.ref}</p>
      </div>

      {/* Progress ring */}
      <div className="rounded-2xl p-4" style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}` }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs font-semibold tracking-wide" style={{ color: tokens.colors.textMute }}>PROGRESSO DO DIA</p>
            <p className="text-xl font-bold mt-0.5" style={{ color: tokens.colors.text }}>{pct}%</p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="26" fill="none" stroke={tokens.colors.border} strokeWidth="5"/>
              <circle cx="32" cy="32" r="26" fill="none" stroke={tokens.colors.rose} strokeWidth="5"
                strokeDasharray={`${2*Math.PI*26}`}
                strokeDashoffset={`${2*Math.PI*26*(1-pct/100)}`}
                strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }}/>
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color: tokens.colors.rose }}>{done}/{total}</span>
          </div>
        </div>
        <div className="w-full rounded-full h-2" style={{ background: tokens.colors.surfaceAlt }}>
          <div className="h-2 rounded-full transition-all duration-1000"
            style={{ width: `${pct}%`, background: `linear-gradient(90deg,${tokens.colors.rose},${tokens.colors.lavender})` }}/>
        </div>
        <div className="flex justify-between mt-2">
          <p className="text-xs" style={{ color: tokens.colors.textMute }}>{doneRtn}/{todayRoutine.length} atividades</p>
          <p className="text-xs font-medium" style={{ color: tokens.colors.rose }}>{done} hábitos ✓</p>
        </div>
      </div>

      {/* Next activity */}
      {nextAct && (
        <div className="rounded-2xl p-4 flex items-center gap-4" style={{ background: tokens.colors.goldLight, border: "1px solid #E8D5A8" }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: "rgba(201,169,110,0.2)" }}>{nextAct.icon}</div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold tracking-wide" style={{ color: tokens.colors.gold }}>PRÓXIMA ATIVIDADE</p>
            <p className="text-sm font-semibold truncate" style={{ color: "#744210" }}>{nextAct.label}</p>
            <p className="text-xs" style={{ color: "#92681D" }}>{nextAct.time}</p>
          </div>
        </div>
      )}

      {/* Motivational */}
      {showMsg && (
        <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: tokens.colors.roseFaint, border: `1px solid ${tokens.colors.roseLight}` }}>
          <span className="text-2xl">🌸</span>
          <p className="text-sm font-medium" style={{ color: tokens.colors.roseDark }}>{MESSAGES[msgIdx]}</p>
        </div>
      )}

      {/* Habits quick grid */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm font-semibold" style={{ color: tokens.colors.text }}>Hábitos de Hoje</p>
          <p className="text-xs" style={{ color: tokens.colors.textMute }}>{done} de {total}</p>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {habits.map(h => {
            const isDone = completedHabits.includes(h.id);
            return (
              <button key={h.id} onClick={() => onToggleHabit(h.id)}
                className="rounded-xl p-3 text-center transition-all active:scale-95"
                style={{ background: isDone ? `${tokens.colors.rose}15` : tokens.colors.surface, border: `1.5px solid ${isDone ? tokens.colors.rose : tokens.colors.border}` }}>
                <div className="text-xl mb-1">{h.icon}</div>
                <p className="text-xs font-medium leading-tight" style={{ color: isDone ? tokens.colors.rose : tokens.colors.textSub }}>{h.label}</p>
                {isDone && <div className="mt-1" style={{ color: tokens.colors.rose, fontSize: 12 }}>✓</div>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Week mini */}
      <div className="rounded-2xl p-4" style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}` }}>
        <p className="text-xs font-semibold tracking-wide mb-3" style={{ color: tokens.colors.textMute }}>SEMANA EM VISTA</p>
        <div className="grid grid-cols-7 gap-1">
          {["D","S","T","Q","Q","S","S"].map((d, i) => {
            const todayIdx = new Date().getDay();
            const isPast = i < todayIdx, isToday = i === todayIdx;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <p className="text-xs" style={{ color: tokens.colors.textMute }}>{d}</p>
                <div className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: isToday ? tokens.colors.rose : isPast ? `${tokens.colors.rose}25` : tokens.colors.surfaceAlt }}>
                  {isPast  && <span style={{ color: tokens.colors.rose, fontSize: 10 }}>✓</span>}
                  {isToday && <span style={{ color: "white", fontSize: 10, fontWeight: 700 }}>●</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCREEN 2 — ROTINA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Routine({ todayRoutine, routineChecks, onToggleRoutine }) {
  const day  = getDayName();
  const done = Object.values(routineChecks).filter(Boolean).length;

  return (
    <div className="px-5 py-6">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: tokens.colors.rose }}>Minha Rotina</p>
        <h2 className="text-2xl font-semibold" style={{ color: tokens.colors.text, letterSpacing: "-0.02em" }}>{day}</h2>
        <p className="text-sm mt-0.5" style={{ color: tokens.colors.textMute }}>{done} de {todayRoutine.length} concluídas</p>
      </div>
      <div className="relative">
        <div className="absolute left-[18px] top-4 bottom-4 w-px" style={{ background: tokens.colors.border }}/>
        <div className="space-y-3">
          {todayRoutine.map((item, idx) => {
            const key  = `${day}-${idx}`;
            const isDone = routineChecks[key] || false;
            const cat  = CAT_COLOR[item.category] || CAT_COLOR.pessoal;
            return (
              <div key={key} className="flex items-start gap-4 relative">
                <button onClick={() => onToggleRoutine(key)}
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90 z-10 relative"
                  style={{ background: isDone ? tokens.colors.rose : tokens.colors.surface, border: `2px solid ${isDone ? tokens.colors.rose : tokens.colors.border}` }}>
                  {isDone ? <span style={{ color: "white", fontSize: 14 }}>✓</span> : <span style={{ fontSize: 14 }}>{item.icon}</span>}
                </button>
                <div className="flex-1 rounded-2xl p-3.5 transition-all"
                  style={{ background: isDone ? `${tokens.colors.rose}08` : tokens.colors.surface, border: `1px solid ${isDone ? `${tokens.colors.rose}30` : tokens.colors.border}` }}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold" style={{ color: isDone ? tokens.colors.textMute : tokens.colors.text, textDecoration: isDone ? "line-through" : "none" }}>{item.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: tokens.colors.textMute }}>{item.time}</p>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: cat.bg, color: cat.text }}>{item.category}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCREEN 3 — HÁBITOS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Habits({ habits, completedHabits, onToggleHabit, streaks }) {
  const bestStreak = habits.length > 0 ? Math.max(...habits.map(h => streaks[h.id] || 0)) : 0;
  const rate       = habits.length > 0 ? Math.round(completedHabits.length / habits.length * 100) : 0;

  return (
    <div className="px-5 py-6">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: tokens.colors.rose }}>Hábitos</p>
        <h2 className="text-2xl font-semibold" style={{ color: tokens.colors.text, letterSpacing: "-0.02em" }}>Constância</h2>
        <p className="text-sm mt-0.5" style={{ color: tokens.colors.textMute }}>Cada dia que você faz, importa.</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Hoje",         value: `${completedHabits.length}/${habits.length}`, sub: "hábitos" },
          { label: "Melhor streak", value: `${bestStreak}`,                              sub: "dias"    },
          { label: "Taxa",          value: `${rate}%`,                                   sub: "conclusão"},
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-3 text-center" style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}` }}>
            <p className="text-xs" style={{ color: tokens.colors.textMute }}>{s.label}</p>
            <p className="text-xl font-bold" style={{ color: tokens.colors.rose }}>{s.value}</p>
            <p className="text-xs" style={{ color: tokens.colors.textMute }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {habits.map(h => {
          const isDone  = completedHabits.includes(h.id);
          const streak  = streaks[h.id] || 0;
          return (
            <div key={h.id} className="rounded-2xl p-4"
              style={{ background: tokens.colors.surface, border: `1.5px solid ${isDone ? tokens.colors.rose : tokens.colors.border}` }}>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: isDone ? `${tokens.colors.rose}15` : tokens.colors.surfaceAlt }}>{h.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold" style={{ color: tokens.colors.text }}>{h.label}</p>
                    {streak >= 3 && (
                      <span className="text-xs font-medium px-1.5 py-0.5 rounded-full" style={{ background: "#FEF3C7", color: "#D97706" }}>🔥 {streak}</span>
                    )}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: tokens.colors.textMute }}>{h.description}</p>
                  <div className="flex gap-1 mt-2">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div key={i} className="w-4 h-4 rounded-sm"
                        style={{ background: i < (streak % 7) ? tokens.colors.rose : tokens.colors.surfaceAlt, opacity: i < (streak % 7) ? 1 : 0.4 }}/>
                    ))}
                  </div>
                </div>
                <button onClick={() => onToggleHabit(h.id)}
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90"
                  style={{ background: isDone ? tokens.colors.rose : "transparent", border: `2px solid ${isDone ? tokens.colors.rose : tokens.colors.borderStrong}` }}>
                  {isDone && <span style={{ color: "white", fontSize: 14 }}>✓</span>}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCREEN 4 — ESTUDOS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Studies({ studyData, onSaveStudy }) {
  const [activeSubject, setActiveSubject] = useState(null);
  const [timer, setTimer]     = useState(0);
  const [running, setRunning] = useState(false);
  const intRef = useRef(null);

  useEffect(() => {
    if (running) intRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    else clearInterval(intRef.current);
    return () => clearInterval(intRef.current);
  }, [running]);

  const saveTimer = () => {
    if (activeSubject && timer > 0) {
      const addedMins = Math.floor(timer / 60);
      const prev = studyData[activeSubject] || { hoursStudied: 0, weekGoal: 2 };
      onSaveStudy(activeSubject, { ...prev, hoursStudied: prev.hoursStudied + addedMins / 60 });
    }
    setRunning(false); setTimer(0); setActiveSubject(null);
  };

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  const subjects = Object.entries(SUBJECT_COLORS).map(([name, colors]) => ({
    name, colors,
    hoursStudied: studyData[name]?.hoursStudied || 0,
    weekGoal:     studyData[name]?.weekGoal     || 2,
  }));
  const totalHours = subjects.reduce((s, x) => s + x.hoursStudied, 0);

  return (
    <div className="px-5 py-6">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: tokens.colors.rose }}>Estudos</p>
        <h2 className="text-2xl font-semibold" style={{ color: tokens.colors.text, letterSpacing: "-0.02em" }}>Vestibular</h2>
        <p className="text-sm mt-0.5" style={{ color: tokens.colors.textMute }}>{totalHours.toFixed(1)}h estudadas esta semana</p>
      </div>

      {/* Timer */}
      <div className="rounded-2xl p-5 mb-6 text-center"
        style={{ background: "linear-gradient(135deg,#C8839A15,#9B8EC415)", border: `1px solid ${tokens.colors.border}` }}>
        {activeSubject && <p className="text-xs font-semibold tracking-wide mb-2" style={{ color: tokens.colors.rose }}>Estudando: {activeSubject}</p>}
        <p className="text-5xl font-bold tabular-nums" style={{ color: tokens.colors.text, letterSpacing: "-0.03em" }}>{fmt(timer)}</p>
        <div className="flex gap-3 mt-4 justify-center">
          {!running
            ? <button onClick={() => activeSubject && setRunning(true)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold active:scale-95"
                style={{ background: activeSubject ? tokens.colors.rose : tokens.colors.border, color: activeSubject ? "white" : tokens.colors.textMute }}>
                {timer === 0 ? "Iniciar" : "Continuar"}
              </button>
            : <button onClick={() => setRunning(false)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: tokens.colors.surfaceAlt, color: tokens.colors.textSub }}>Pausar</button>
          }
          {timer > 0 && (
            <button onClick={saveTimer} className="px-6 py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: tokens.colors.sageLight, color: tokens.colors.sage }}>Salvar ✓</button>
          )}
        </div>
        {!activeSubject && <p className="text-xs mt-3" style={{ color: tokens.colors.textMute }}>Selecione uma matéria para iniciar</p>}
      </div>

      <div className="space-y-3">
        {subjects.map(s => {
          const pct    = Math.min((s.hoursStudied / s.weekGoal) * 100, 100);
          const isAct  = activeSubject === s.name;
          return (
            <button key={s.name} onClick={() => setActiveSubject(isAct ? null : s.name)}
              className="w-full rounded-2xl p-4 text-left active:scale-98 transition-all"
              style={{ background: isAct ? s.colors.bg : tokens.colors.surface, border: `1.5px solid ${isAct ? s.colors.dot : tokens.colors.border}` }}>
              <div className="flex justify-between items-start mb-2">
                <p className="text-sm font-semibold" style={{ color: tokens.colors.text }}>{s.name}</p>
                <p className="text-xs font-medium" style={{ color: s.colors.accent }}>{s.hoursStudied.toFixed(1)}h / {s.weekGoal}h</p>
              </div>
              <div className="w-full rounded-full h-1.5" style={{ background: tokens.colors.border }}>
                <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: s.colors.dot }}/>
              </div>
              <p className="text-xs mt-1.5" style={{ color: tokens.colors.textMute }}>{pct.toFixed(0)}% da meta semanal{isAct ? " · selecionada ✓" : ""}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCREEN 5 — VIDA ESPIRITUAL
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Spiritual({ spiritual, onAddSpiritualEntry }) {
  const [tab, setTab]   = useState("devocional");
  const [text, setText] = useState("");
  const [vRef, setVRef] = useState("");

  const TABS = [
    { id: "devocional", label: "Devocionais", icon: "📖" },
    { id: "versiculos", label: "Versículos",  icon: "✝️" },
    { id: "oracao",     label: "Oração",       icon: "🙏" },
    { id: "gratidao",   label: "Gratidão",     icon: "💛" },
  ];

  const submit = () => {
    if (!text.trim()) return;
    const entry = { text, date: new Date().toLocaleDateString("pt-BR"), id: Date.now(), ...(tab === "versiculos" ? { ref: vRef } : {}) };
    onAddSpiritualEntry(tab, entry);
    setText(""); setVRef("");
  };

  const entries = spiritual[tab] || [];

  return (
    <div className="px-5 py-6">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: tokens.colors.gold }}>Vida Espiritual</p>
        <h2 className="text-2xl font-semibold" style={{ color: tokens.colors.text, letterSpacing: "-0.02em" }}>Espaço Sagrado</h2>
        <p className="text-sm mt-0.5" style={{ color: tokens.colors.textMute }}>Cultive sua fé com intenção.</p>
      </div>

      {/* Devocional week tracker */}
      <div className="rounded-2xl p-4 mb-5 flex items-center gap-4"
        style={{ background: "linear-gradient(135deg,#F7EDD8,#FBF2F6)", border: "1px solid #E8D5A8" }}>
        <div className="text-3xl">🕊️</div>
        <div>
          <p className="text-xs font-semibold" style={{ color: tokens.colors.gold }}>DEVOCIONAIS ESTA SEMANA</p>
          <div className="flex gap-1.5 mt-1">
            {["D","S","T","Q","Q","S","S"].map((d, i) => {
              const done    = (spiritual.devocionalDays || []).includes(i);
              const isToday = i === new Date().getDay();
              return (
                <div key={i} className="flex flex-col items-center">
                  <p style={{ color: tokens.colors.textMute, fontSize: 9 }} className="mb-0.5">{d}</p>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ background: done ? tokens.colors.gold : isToday ? "#F7EDD8" : tokens.colors.surfaceAlt, border: `1.5px solid ${isToday ? tokens.colors.gold : "transparent"}` }}>
                    {done && <span style={{ color: "white", fontSize: 10 }}>✓</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: tab === t.id ? tokens.colors.gold : tokens.colors.surface, color: tab === t.id ? "white" : tokens.colors.textSub, border: `1px solid ${tab === t.id ? tokens.colors.gold : tokens.colors.border}` }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Input */}
      {tab === "versiculos" ? (
        <div className="mb-4 space-y-2">
          <input type="text" placeholder="Texto do versículo..." value={text} onChange={e => setText(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm outline-none"
            style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}`, color: tokens.colors.text }}/>
          <div className="flex gap-2">
            <input type="text" placeholder="Referência (ex: João 3:16)" value={vRef} onChange={e => setVRef(e.target.value)}
              className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
              style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}`, color: tokens.colors.text }}/>
            <button onClick={submit} className="px-4 py-3 rounded-xl text-sm font-semibold" style={{ background: tokens.colors.gold, color: "white" }}>+</button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 mb-4">
          <textarea rows={2} value={text} onChange={e => setText(e.target.value)}
            placeholder={tab === "devocional" ? "Escreva sua reflexão de hoje..." : tab === "oracao" ? "Um pedido de oração..." : "Pelo que você é grata hoje?"}
            className="flex-1 rounded-xl px-4 py-3 text-sm outline-none resize-none"
            style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}`, color: tokens.colors.text }}/>
          <button onClick={submit} className="px-4 rounded-xl text-sm font-semibold self-stretch" style={{ background: tokens.colors.gold, color: "white" }}>+</button>
        </div>
      )}

      {/* Entries */}
      <div className="space-y-3">
        {entries.length === 0
          ? <div className="text-center py-8"><p className="text-3xl mb-2">🌿</p><p className="text-sm" style={{ color: tokens.colors.textMute }}>Nenhum registro ainda.</p></div>
          : entries.map(e => (
            <div key={e.id} className="rounded-2xl p-4" style={{ background: tokens.colors.goldLight, border: "1px solid #E8D5A8" }}>
              {e.ref && <p className="text-xs font-semibold mb-1" style={{ color: tokens.colors.gold }}>{e.ref}</p>}
              <p className="text-sm" style={{ color: "#5C4A1E", fontStyle: e.ref ? "italic" : "normal" }}>{e.text}</p>
              <p className="text-xs mt-2" style={{ color: tokens.colors.textMute }}>{e.date}</p>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCREEN 6 — SEMANA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function WeekPlan({ weekPlan, onAddItem, onToggleItem }) {
  const [section, setSection] = useState("prioridades");
  const [input, setInput]     = useState("");

  const SECS = [
    { id: "prioridades",  label: "Prioridades",  icon: "⭐", placeholder: "O que é mais importante esta semana?" },
    { id: "metas",        label: "Metas",         icon: "🎯", placeholder: "Que meta quero alcançar?"            },
    { id: "aprendizados", label: "Aprendizados",  icon: "💡", placeholder: "O que aprendi semana passada?"       },
    { id: "reflexoes",    label: "Reflexões",     icon: "🪞", placeholder: "Como me sinto sobre a semana..."     },
  ];

  const add = () => {
    if (!input.trim()) return;
    onAddItem(section, { text: input, date: new Date().toLocaleDateString("pt-BR"), id: Date.now(), done: false });
    setInput("");
  };

  const items = weekPlan[section] || [];
  const sec   = SECS.find(s => s.id === section);

  const wStart = new Date(); wStart.setDate(wStart.getDate() - wStart.getDay());
  const wEnd   = new Date(wStart); wEnd.setDate(wEnd.getDate() + 6);
  const wLabel = `${wStart.toLocaleDateString("pt-BR",{day:"numeric",month:"short"})} – ${wEnd.toLocaleDateString("pt-BR",{day:"numeric",month:"short"})}`;

  return (
    <div className="px-5 py-6">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: tokens.colors.lavender }}>Planejamento</p>
        <h2 className="text-2xl font-semibold" style={{ color: tokens.colors.text, letterSpacing: "-0.02em" }}>Semana</h2>
        <p className="text-sm mt-0.5" style={{ color: tokens.colors.textMute }}>{wLabel}</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-5">
        {SECS.map(s => (
          <button key={s.id} onClick={() => setSection(s.id)}
            className="rounded-2xl p-3.5 text-left transition-all"
            style={{ background: section === s.id ? `${tokens.colors.lavender}15` : tokens.colors.surface, border: `1.5px solid ${section === s.id ? tokens.colors.lavender : tokens.colors.border}` }}>
            <p className="text-xl mb-1">{s.icon}</p>
            <p className="text-xs font-semibold" style={{ color: section === s.id ? tokens.colors.lavender : tokens.colors.text }}>{s.label}</p>
            <p className="text-xs mt-0.5" style={{ color: tokens.colors.textMute }}>{(weekPlan[s.id] || []).length} items</p>
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-4">
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder={sec?.placeholder}
          onKeyDown={e => e.key === "Enter" && add()}
          className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
          style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}`, color: tokens.colors.text }}/>
        <button onClick={add} className="px-4 py-3 rounded-xl text-sm font-semibold" style={{ background: tokens.colors.lavender, color: "white" }}>+</button>
      </div>

      <div className="space-y-2">
        {items.length === 0
          ? <div className="text-center py-8"><p className="text-3xl mb-2">{sec?.icon}</p><p className="text-sm" style={{ color: tokens.colors.textMute }}>Vazio por enquanto.</p></div>
          : items.map(item => (
            <button key={item.id} onClick={() => onToggleItem(section, item.id)}
              className="w-full rounded-xl p-3.5 flex items-center gap-3 text-left transition-all"
              style={{ background: item.done ? `${tokens.colors.lavender}10` : tokens.colors.surface, border: `1px solid ${item.done ? `${tokens.colors.lavender}40` : tokens.colors.border}` }}>
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: item.done ? tokens.colors.lavender : "transparent", border: `2px solid ${item.done ? tokens.colors.lavender : tokens.colors.borderStrong}` }}>
                {item.done && <span style={{ color: "white", fontSize: 10 }}>✓</span>}
              </div>
              <p className="text-sm flex-1" style={{ color: item.done ? tokens.colors.textMute : tokens.colors.text, textDecoration: item.done ? "line-through" : "none" }}>{item.text}</p>
            </button>
          ))
        }
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ROOT APP
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function LifeOS() {
  const [ready,   setReady]   = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [screen,  setScreen]  = useState("dashboard");

  // DB state
  const [completedHabits, setCompletedHabits] = useState([]);
  const [streaks,          setStreaks]         = useState({});
  const [routineChecks,    setRoutineChecks]   = useState({});
  const [studyData,        setStudyData]       = useState({});
  const [spiritual,        setSpiritualData]   = useState({});
  const [weekPlan,         setWeekPlan]        = useState({});

  const tk = todayKey();
  const wk = weekKey();

  // ── LOAD ALL DATA ON MOUNT ──
  useEffect(() => {
    (async () => {
      const [h, s, r, sd, sp, wp] = await Promise.all([
        DB.get(`habits-done-${tk}`),
        DB.get("habit-streaks"),
        DB.get(`routine-${tk}`),
        DB.get(`study-${wk}`),
        DB.get("spiritual"),
        DB.get(`weekplan-${wk}`),
      ]);
      if (h)  setCompletedHabits(h);
      if (s)  setStreaks(s);
      if (r)  setRoutineChecks(r);
      if (sd) setStudyData(sd);
      if (sp) setSpiritualData(sp);
      if (wp) setWeekPlan(wp);
      setReady(true);
    })();
  }, []);

  // ── SAVE HELPER ──
  const save = useCallback(async (key, value) => {
    setSaving(true);
    await DB.set(key, value);
    setTimeout(() => setSaving(false), 800);
  }, []);

  // ── HABIT TOGGLE ──
  const onToggleHabit = useCallback(async (id) => {
    setCompletedHabits(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      save(`habits-done-${tk}`, next);
      if (!prev.includes(id)) {
        setStreaks(s => {
          const ns = { ...s, [id]: (s[id] || 0) + 1 };
          save("habit-streaks", ns);
          return ns;
        });
      }
      return next;
    });
  }, [tk, save]);

  // ── ROUTINE TOGGLE ──
  const onToggleRoutine = useCallback(async (key) => {
    setRoutineChecks(prev => {
      const next = { ...prev, [key]: !prev[key] };
      save(`routine-${tk}`, next);
      return next;
    });
  }, [tk, save]);

  // ── STUDY SAVE ──
  const onSaveStudy = useCallback(async (subject, data) => {
    setStudyData(prev => {
      const next = { ...prev, [subject]: data };
      save(`study-${wk}`, next);
      return next;
    });
  }, [wk, save]);

  // ── SPIRITUAL ADD ──
  const onAddSpiritualEntry = useCallback(async (tab, entry) => {
    setSpiritualData(prev => {
      const next = { ...prev, [tab]: [entry, ...(prev[tab] || [])] };
      save("spiritual", next);
      return next;
    });
  }, [save]);

  // ── WEEKPLAN ADD ──
  const onAddWeekItem = useCallback(async (section, item) => {
    setWeekPlan(prev => {
      const next = { ...prev, [section]: [...(prev[section] || []), item] };
      save(`weekplan-${wk}`, next);
      return next;
    });
  }, [wk, save]);

  // ── WEEKPLAN TOGGLE ──
  const onToggleWeekItem = useCallback(async (section, id) => {
    setWeekPlan(prev => {
      const next = { ...prev, [section]: (prev[section] || []).map(i => i.id === id ? { ...i, done: !i.done } : i) };
      save(`weekplan-${wk}`, next);
      return next;
    });
  }, [wk, save]);

  const todayRoutine = WEEK_ROUTINE[getDayName()] || [];

  const NAV = [
    { id: "dashboard", icon: Ico.home,   label: "Início"  },
    { id: "routine",   icon: Ico.clock,  label: "Rotina"  },
    { id: "habits",    icon: Ico.check2, label: "Hábitos" },
    { id: "studies",   icon: Ico.book,   label: "Estudos" },
    { id: "spiritual", icon: Ico.shield, label: "Fé"      },
    { id: "week",      icon: Ico.cal,    label: "Semana"  },
  ];

  if (!ready) return <Loader/>;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto relative"
      style={{ background: tokens.colors.bg, fontFamily: "-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',sans-serif" }}>

      {/* Top bar */}
      <div className="sticky top-0 z-30 px-5 pt-3 pb-2 flex items-center justify-between"
        style={{ background: `${tokens.colors.bg}F0`, backdropFilter: "blur(20px)", borderBottom: `1px solid ${tokens.colors.border}` }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: tokens.colors.rose }}>
            <span style={{ color: "white", fontSize: 11, fontWeight: 800 }}>L</span>
          </div>
          <span className="text-sm font-semibold" style={{ color: tokens.colors.text }}>LifeOS</span>
        </div>
        <div className="flex items-center gap-2">
          <SaveBadge saving={saving}/>
          <span className="text-xs" style={{ color: tokens.colors.textMute }}>
            {new Date().toLocaleTimeString("pt-BR",{ hour:"2-digit", minute:"2-digit" })}
          </span>
        </div>
      </div>

      {/* Screen */}
      <div className="flex-1 overflow-y-auto pb-24">
        {screen === "dashboard" && (
          <Dashboard habits={DEFAULT_HABITS} completedHabits={completedHabits}
            onToggleHabit={onToggleHabit} routineChecks={routineChecks} todayRoutine={todayRoutine}/>
        )}
        {screen === "routine" && (
          <Routine todayRoutine={todayRoutine} routineChecks={routineChecks} onToggleRoutine={onToggleRoutine}/>
        )}
        {screen === "habits" && (
          <Habits habits={DEFAULT_HABITS} completedHabits={completedHabits} onToggleHabit={onToggleHabit} streaks={streaks}/>
        )}
        {screen === "studies" && (
          <Studies studyData={studyData} onSaveStudy={onSaveStudy}/>
        )}
        {screen === "spiritual" && (
          <Spiritual spiritual={spiritual} onAddSpiritualEntry={onAddSpiritualEntry}/>
        )}
        {screen === "week" && (
          <WeekPlan weekPlan={weekPlan} onAddItem={onAddWeekItem} onToggleItem={onToggleWeekItem}/>
        )}
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30"
        style={{ background: `${tokens.colors.surface}F5`, backdropFilter: "blur(30px)", borderTop: `1px solid ${tokens.colors.border}` }}>
        <div className="flex items-center justify-around px-2 py-2">
          {NAV.map(item => {
            const active = screen === item.id;
            return (
              <button key={item.id} onClick={() => setScreen(item.id)}
                className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all active:scale-95"
                style={{ color: active ? tokens.colors.rose : tokens.colors.textMute, background: active ? `${tokens.colors.rose}12` : "transparent", minWidth: 48 }}>
                {item.icon}
                <span style={{ fontSize: 10 }} className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
