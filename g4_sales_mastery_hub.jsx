import { useState, useEffect, useRef, useMemo, Fragment } from "react";

// ═══════════════════════════════════════════════════════════════
// G4 SALES MASTERY HUB — O Sistema Completo do SDR de Elite
// 5 Seções · 15+ Metodologias Integradas · Conteúdo Real Extraído
// ═══════════════════════════════════════════════════════════════

let COLORS = {
  bg: "#0f1f35", bgCard: "#1a2d47", bgHover: "#243a56", border: "#2a3f5c",
  gold: "#c4a265", goldHover: "#d4b275", goldDim: "rgba(196,162,101,0.15)",
  cream: "#f0ebe3", textSec: "#a0a8b4", dim: "#6b7280",
  success: "#4ade80", warning: "#fbbf24", error: "#ef4444", info: "#60a5fa",
};

const COLORS_DARK = { ...COLORS };
const COLORS_LIGHT = {
  bg: "#f5f0e8", bgCard: "#ffffff", bgHover: "#ede7db", border: "#d4cfc5",
  gold: "#9a7b3f", goldHover: "#846a35", goldDim: "rgba(154,123,63,0.12)",
  cream: "#1a1a2e", textSec: "#5a5a6e", dim: "#6b6b7e",
  success: "#16a34a", warning: "#d97706", error: "#dc2626", info: "#2563eb",
};

// TAB ORDER: Estrutura (9 fases) → Técnicas (arsenal) → Pitch (discursos) →
// Referências (biblioteca) → Framework G4 (método SPICED/TRIADE) →
// Modo Call (aplicação live) → Cases (exemplos).
// Atalhos 1-7 mapeiam para esta mesma ordem (ver sectionKeys no componente App).
const SECTIONS = [
  { id: "estrutura", label: "Estrutura", icon: "🗺️" },
  { id: "tecnicas", label: "Técnicas", icon: "⚔️" },
  { id: "pitch", label: "Pitch", icon: "🎤" },
  { id: "referencias", label: "Referências", icon: "📚" },
  { id: "framework", label: "Framework G4", icon: "🧬" },
  { id: "modocall", label: "Modo Call", icon: "📞" },
  { id: "cases", label: "Cases", icon: "📋" },
];

// ═══ REUSABLE COMPONENTS ═══

function EditableBlock({ id, defaultContent, children, className = "" }) {
  const key = `g4hub_edit_${id}`;
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(() => {
    try { const s = localStorage.getItem(key); return s || defaultContent; } catch { return defaultContent; }
  });
  const isModified = content !== defaultContent;
  const save = () => { setEditing(false); try { localStorage.setItem(key, content); } catch {} };
  const reset = () => { setContent(defaultContent); setEditing(false); try { localStorage.removeItem(key); } catch {} };
  if (editing) return (
    <div className={className}>
      <textarea value={content} onChange={e => setContent(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) save(); }}
        style={{ width: "100%", minHeight: 120, background: COLORS.bgCard, color: COLORS.cream, border: `1px solid ${COLORS.gold}`, borderRadius: 8, padding: 12, fontSize: 14, fontFamily: "'Inter',sans-serif", resize: "vertical" }} />
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button onClick={save} style={{ ...btnStyle, background: COLORS.gold, color: COLORS.bg }}>Salvar (Ctrl+Enter)</button>
        <button onClick={() => setEditing(false)} style={{ ...btnStyle, background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}` }}>Cancelar</button>
        {isModified && <button onClick={reset} style={{ ...btnStyle, background: "transparent", color: COLORS.error, border: `1px solid ${COLORS.error}` }}>Resetar</button>}
      </div>
    </div>
  );
  return (
    <div className={className} onClick={() => setEditing(true)} style={{ cursor: "pointer", position: "relative" }}>
      {isModified && <span style={{ position: "absolute", top: 4, right: 4, fontSize: 10, color: COLORS.gold, background: COLORS.goldDim, padding: "2px 6px", borderRadius: 4 }}>editado</span>}
      {children ? children(content) : <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.7, color: COLORS.cream }}>{content}</div>}
    </div>
  );
}

function ExpandableCard({ title, badge, badgeColor, children, defaultOpen = false, accent = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const onOpen = () => { setOpen(!open); if (!open && window.__g4TrackCard) window.__g4TrackCard(title); };
  return (
    <FadeInView>
    <div style={{ background: COLORS.bgCard, border: `1px solid ${accent ? COLORS.gold : COLORS.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 12, transition: "all 0.3s" }}>
      <div onClick={onOpen} style={{ padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: open ? `1px solid ${COLORS.border}` : "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 15, fontWeight: 700, color: accent ? COLORS.gold : COLORS.cream }}>{title}</span>
          {badge && <MethodBadge label={badge} color={badgeColor} />}
        </div>
        <span style={{ color: COLORS.gold, fontSize: 18, transition: "transform 0.3s", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
      </div>
      {open && <div style={{ padding: "16px 18px" }}>{children}</div>}
    </div>
    </FadeInView>
  );
}

function MethodBadge({ label, color = COLORS.gold }) {
  return <span onClick={(e) => { e.stopPropagation(); if (window.__g4SearchOpen) window.__g4SearchOpen(label); }}
    style={{ display: "inline-block", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 6, background: `${color}20`, color, border: `1px solid ${color}40`, letterSpacing: 0.5, textTransform: "uppercase", whiteSpace: "nowrap", cursor: "pointer", transition: "all 0.15s" }}
    onMouseEnter={e => { e.currentTarget.style.background = `${color}40`; e.currentTarget.style.transform = "scale(1.05)"; }}
    onMouseLeave={e => { e.currentTarget.style.background = `${color}20`; e.currentTarget.style.transform = "scale(1)"; }}>{label}</span>;
}

function TimelineStep({ num, title, time, tone, active, methodologies = [], children }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: COLORS.bgCard, border: `1px solid ${active ? COLORS.gold : COLORS.border}`, borderRadius: 12, padding: "16px 18px", position: "relative", overflow: "hidden", cursor: "pointer" }} onClick={() => setOpen(!open)}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: active ? `linear-gradient(90deg,${COLORS.gold},${COLORS.goldHover})` : COLORS.border }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 14, fontWeight: 700, color: active ? COLORS.gold : COLORS.cream }}>{num}. {title}</span>
          <div style={{ fontSize: 11, color: COLORS.textSec, marginTop: 2 }}>{time}</div>
        </div>
        <span style={{ color: COLORS.gold, fontSize: 16, transition: "transform 0.3s", transform: open ? "rotate(180deg)" : "rotate(0deg)", flexShrink: 0 }}>▾</span>
      </div>
      {tone && <div style={{ fontSize: 11, color: COLORS.gold, marginBottom: 8, opacity: 0.8 }}>🎙️ {tone}</div>}
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: open ? 12 : 0 }}>
        {methodologies.map((m, i) => <MethodBadge key={i} label={m.label} color={m.color} />)}
      </div>
      {open && <div style={{ marginTop: 12, borderTop: `1px solid ${COLORS.border}`, paddingTop: 12 }}>{children}</div>}
    </div>
  );
}

function PillarCard({ name, priority, description, score, onScoreChange }) {
  const barColor = score >= 8 ? COLORS.success : score >= 5 ? COLORS.warning : COLORS.error;
  return (
    <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 14, fontWeight: 700, color: COLORS.cream, flex: 1, minWidth: 0 }}>{name}</span>
        {priority && <MethodBadge label={`#${priority}`} color={priority === 1 ? COLORS.error : COLORS.gold} />}
      </div>
      <p style={{ fontSize: 13, color: COLORS.textSec, marginBottom: 10, lineHeight: 1.6 }}>{description}</p>
      {onScoreChange && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input type="range" min={0} max={10} value={score || 0} onChange={e => onScoreChange(parseInt(e.target.value))}
            style={{ flex: 1, accentColor: COLORS.gold }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: barColor, minWidth: 30, textAlign: "center" }}>{score || 0}</span>
        </div>
      )}
      <div style={{ height: 4, background: `${COLORS.border}`, borderRadius: 2, marginTop: 6, overflow: "hidden" }}>
        <div style={{ width: `${(score || 0) * 10}%`, height: "100%", background: barColor, borderRadius: 2, transition: "width 0.3s" }} />
      </div>
    </div>
  );
}

function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 24, fontWeight: 700, color: COLORS.gold, marginBottom: 6 }}>{children}</h2>
      {sub && <p style={{ fontSize: 14, color: COLORS.textSec, lineHeight: 1.6 }}>{sub}</p>}
      <div style={{ width: 60, height: 2, background: `linear-gradient(90deg,${COLORS.gold},transparent)`, marginTop: 10, borderRadius: 2 }} />
    </div>
  );
}

function InfoBlock({ title, children, icon, accent }) {
  return (
    <div style={{ background: accent ? `${COLORS.gold}08` : COLORS.bgCard, border: `1px solid ${accent ? COLORS.gold + "40" : COLORS.border}`, borderRadius: 12, padding: "16px 18px", marginBottom: 12 }}>
      {title && <div style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 14, fontWeight: 700, color: accent ? COLORS.gold : COLORS.cream, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>{icon && <span>{icon}</span>}{title}</div>}
      <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>{children}</div>
    </div>
  );
}

function QuoteBlock({ text, source }) {
  return (
    <div style={{ borderLeft: `3px solid ${COLORS.gold}`, paddingLeft: 16, margin: "16px 0", fontStyle: "italic" }}>
      <p style={{ fontSize: 14, color: COLORS.cream, lineHeight: 1.7 }}>"{text}"</p>
      {source && <p style={{ fontSize: 12, color: COLORS.gold, marginTop: 6 }}>— {source}</p>}
    </div>
  );
}

function ChecklistItem({ label, checked, onChange }) {
  return (
    <label style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 0", cursor: "pointer", borderBottom: `1px solid ${COLORS.border}20` }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ accentColor: COLORS.gold, marginTop: 3, minWidth: 16, minHeight: 16 }} />
      <span style={{ fontSize: 13, color: checked ? COLORS.success : COLORS.cream, lineHeight: 1.5, textDecoration: checked ? "line-through" : "none", opacity: checked ? 0.7 : 1 }}>{label}</span>
    </label>
  );
}

function ObjectionCard({ objection, decoded, responses, technique }) {
  return (
    <ExpandableCard title={`"${objection}"`} badge={technique}>
      <div style={{ marginBottom: 12 }}>
        <span style={{ fontSize: 11, color: COLORS.gold, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>O que significa:</span>
        <p style={{ fontSize: 13, color: COLORS.textSec, marginTop: 4, lineHeight: 1.6 }}>{decoded}</p>
      </div>
      <div>
        <span style={{ fontSize: 11, color: COLORS.gold, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Respostas:</span>
        {responses.map((r, i) => (
          <div key={i} style={{ background: `${COLORS.gold}08`, borderRadius: 8, padding: "10px 14px", marginTop: 8, fontSize: 13, color: COLORS.cream, lineHeight: 1.6, borderLeft: `2px solid ${COLORS.gold}` }}>
            <strong style={{ color: COLORS.gold }}>Opção {i + 1}:</strong> {r}
          </div>
        ))}
      </div>
    </ExpandableCard>
  );
}

function FadeInView({ children, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.08 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(18px)", transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms` }}>
      {children}
    </div>
  );
}

const btnStyle = { padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "none", transition: "all 0.2s" };
const gridStyle = (cols = 2) => ({ display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: 12 });
const mobileGridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12 };

// ═══════════════════════════════════════════════════════════════
// SECTION METADATA — Maps each sub-section to filter dimensions
// ═══════════════════════════════════════════════════════════════

const SECTION_META = {
  // ESTRUTURA
  "1.1": { title: "Timeline Visual da Call", tab: "timeline", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff"], moment: "todos", level: "essencial" },
  "1.2": { title: "Critérios de Qualificação", tab: "qualificacao", methodologies: ["BANT"], moment: "abertura", level: "essencial" },
  "1.3": { title: "Regras Inegociáveis", tab: "regras", methodologies: [], moment: "todos", level: "essencial" },
  "1.4": { title: "Matriz de ICP", tab: "qualificacao", methodologies: ["BANT"], moment: "pre-call", level: "essencial" },
  "1.5": { title: "Pós-Call — Processo Obrigatório", tab: "pos-call", methodologies: ["Kahneman", "Cialdini"], moment: "pos-call", level: "essencial" },
  // TÉCNICAS
  "2.1": { title: "SPIN Selling Aplicado ao G4", tab: "exploracao", methodologies: ["SPIN"], moment: "exploracao", level: "essencial" },
  "2.2": { title: "Técnica dos 3 Porquês", tab: "exploracao", methodologies: ["SPIN"], moment: "exploracao", level: "essencial" },
  "2.3": { title: "Contorno de Objeções", tab: "fechamento", methodologies: ["Voss", "Cialdini", "Belfort"], moment: "fechamento", level: "essencial" },
  "2.4": { title: "Retórica de Aristóteles na Call", tab: "persuasao", methodologies: ["Aristóteles"], moment: "todos", level: "intermediario" },
  "2.5": { title: "Rapport e Espelhamento", tab: "comunicacao", methodologies: ["Voss", "PNL"], moment: "abertura", level: "essencial" },
  "2.6": { title: "Comunicação de Alta Performance", tab: "comunicacao", methodologies: ["PNL", "Voss"], moment: "todos", level: "avancado" },
  "2.7": { title: "Gatilhos Mentais (Cialdini)", tab: "persuasao", methodologies: ["Cialdini"], moment: "implicacao", level: "essencial" },
  "2.8": { title: "Perguntas Abertas vs. Fechadas", tab: "exploracao", methodologies: ["SPIN", "Socrático"], moment: "exploracao", level: "essencial" },
  "2.9": { title: "PNL Aplicada à Call", tab: "comunicacao", methodologies: ["PNL"], moment: "todos", level: "intermediario" },
  "2.10": { title: "Método Socrático na Venda", tab: "exploracao", methodologies: ["Socrático"], moment: "exploracao", level: "intermediario" },
  "2.11": { title: "Challenger Sale", tab: "frameworks", methodologies: ["Challenger"], moment: "todos", level: "avancado" },
  "2.12": { title: "Accusation Audit e CNV", tab: "comunicacao", methodologies: ["Voss"], moment: "abertura", level: "intermediario" },
  "2.13": { title: "Análise DISC", tab: "comunicacao", methodologies: ["DISC", "Theo Orosco"], moment: "pre-call", level: "intermediario" },
  "2.14": { title: "Jornada do Herói de Objeções", tab: "fechamento", methodologies: ["Theo Orosco", "StoryBrand"], moment: "fechamento", level: "avancado" },
  "2.15": { title: "Saídas Binárias — Guard-Rail", tab: "fechamento", methodologies: ["Theo Orosco"], moment: "fechamento", level: "intermediario" },
  "2.16": { title: "Os 5S das Vendas", tab: "frameworks", methodologies: ["Theo Orosco"], moment: "todos", level: "essencial" },
  "2.17": { title: "Venda Contextual com IA", tab: "frameworks", methodologies: ["Theo Orosco"], moment: "pre-call", level: "avancado" },
  "2.18": { title: "SPICED — Framework Completo", tab: "frameworks", methodologies: ["SPICED"], moment: "todos", level: "essencial" },
  "2.18b": { title: "5 Engrenagens de Implicação", tab: "exploracao", methodologies: ["SPICED"], moment: "implicacao", level: "essencial" },
  "2.19": { title: "Reescalonamento de Problema", tab: "persuasao", methodologies: ["Kahneman"], moment: "implicacao", level: "intermediario" },
  "2.20": { title: "Straight Line System", tab: "frameworks", methodologies: ["Belfort"], moment: "todos", level: "avancado" },
  // REFERÊNCIAS
  "3.1": { title: "Biblioteca de Metodologias", tab: "biblioteca", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff", "Carnegie", "Challenger", "PNL", "StoryBrand", "Aristóteles", "Socrático", "Kahneman", "Theo Orosco"], moment: "todos", level: "essencial" },
  "3.2": { title: "Princípios Universais", tab: "principios", methodologies: ["SPIN", "StoryBrand", "Kahneman", "Socrático"], moment: "todos", level: "essencial" },
  "3.3": { title: "Pilares de Avaliação", tab: "avaliacao", methodologies: ["SPIN", "SPICED", "Voss", "Belfort"], moment: "todos", level: "essencial" },
  "3.4": { title: "Psicologia Avançada", tab: "psicologia", methodologies: ["Kahneman", "Cialdini", "Theo Orosco"], moment: "todos", level: "avancado" },
  "3.5": { title: "Comunicação/Linguagem", tab: "principios", methodologies: ["PNL", "Voss", "Belfort", "DISC"], moment: "todos", level: "intermediario" },
  // PITCH
  "4.1": { title: "Elevator Pitch", tab: "scripts", methodologies: ["Klaff", "Belfort", "Cialdini"], moment: "abertura", level: "essencial" },
  "4.2": { title: "Scripts Transição", tab: "scripts", methodologies: ["SPIN", "SPICED", "Voss"], moment: "todos", level: "essencial" },
  "4.3": { title: "Templates Fechamento", tab: "scripts", methodologies: ["Voss", "StoryBrand", "Cialdini"], moment: "fechamento", level: "essencial" },
  "4.4": { title: "Frases Contorno", tab: "frases", methodologies: ["Voss", "Cialdini", "Belfort"], moment: "fechamento", level: "essencial" },
  "4.5": { title: "Checklist Pré-Call", tab: "provas", methodologies: ["SPICED"], moment: "pre-call", level: "essencial" },
  "4.6": { title: "Abertura Elogio", tab: "scripts", methodologies: ["Carnegie", "Cialdini"], moment: "abertura", level: "intermediario" },
  "4.7": { title: "5 Passos Agendamento", tab: "scripts", methodologies: ["Theo Orosco", "Voss"], moment: "fechamento", level: "essencial" },
  "4.8": { title: "Hard Close vs Follow-Up", tab: "scripts", methodologies: ["Theo Orosco", "Voss"], moment: "fechamento", level: "intermediario" },
  "4.9": { title: "BANT", tab: "provas", methodologies: ["BANT"], moment: "abertura", level: "essencial" },
  // FRAMEWORK
  "5.1": { title: "Visão Geral", tab: "triade", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff", "Carnegie", "Challenger", "PNL", "StoryBrand", "Aristóteles"], moment: "todos", level: "essencial" },
  "5.2": { title: "Mapa Fusão", tab: "fusao", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff", "Carnegie", "StoryBrand", "Aristóteles", "Kahneman"], moment: "todos", level: "intermediario" },
  "5.3": { title: "Deep Dive Fases", tab: "triade", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff", "Carnegie", "StoryBrand", "Aristóteles", "Kahneman"], moment: "todos", level: "essencial" },
  "5.5": { title: "Leis Framework", tab: "triade", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "StoryBrand", "Kahneman", "Socrático"], moment: "todos", level: "essencial" },
  "5.5b": { title: "Trusted Advisor", tab: "cenarios", methodologies: ["Theo Orosco"], moment: "todos", level: "intermediario" },
  "5.5c": { title: "4 Cenários", tab: "cenarios", methodologies: ["Theo Orosco"], moment: "todos", level: "intermediario" },
  "5.5d": { title: "Receita Previsível", tab: "metricas", methodologies: ["Theo Orosco"], moment: "todos", level: "avancado" },
  "5.6": { title: "Scorecard", tab: "metricas", methodologies: ["SPIN", "SPICED", "Voss", "Belfort"], moment: "todos", level: "essencial" },
  "5.7": { title: "Quick Reference", tab: "triade", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "StoryBrand"], moment: "todos", level: "essencial" },
  "5.8": { title: "SPICED — Framework Oficial G4", tab: "spiced", methodologies: ["SPICED"], moment: "todos", level: "essencial" },
  "5.9": { title: "3 Perguntas Indispensáveis", tab: "spiced", methodologies: ["SPIN", "SPICED", "Socrático"], moment: "todos", level: "essencial" },
  "5.10": { title: "Pergunta Conectora", tab: "spiced", methodologies: ["Carnegie", "Voss"], moment: "abertura", level: "essencial" },
  "5.11": { title: "Dor Genérica vs Específica", tab: "spiced", methodologies: ["SPIN", "SPICED", "Challenger"], moment: "implicacao", level: "essencial" },
  "5.12": { title: "6 Pilares Mentais do SDR", tab: "pilares", methodologies: ["Klaff", "Cialdini", "Kahneman", "Socrático"], moment: "todos", level: "essencial" },
  "5.13": { title: "Números Oficiais G4", tab: "metricas", methodologies: [], moment: "todos", level: "essencial" },
  "5.14": { title: "PF vs PJ — Adaptação de Pitch", tab: "spiced", methodologies: ["DISC", "Theo Orosco"], moment: "todos", level: "intermediario" },
  "5.15": { title: "Biblioteca Metodológica 20+", tab: "biblioteca", methodologies: ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff", "Carnegie", "Challenger", "PNL", "StoryBrand", "Aristóteles", "Socrático", "Kahneman", "Theo Orosco"], moment: "todos", level: "essencial" },
  "4.10": { title: "Pitches Padrão G4", tab: "pitches-padrao", methodologies: ["Klaff", "Cialdini", "Belfort"], moment: "todos", level: "essencial" },
  "4.11": { title: "Objeções Avançadas", tab: "objecoes", methodologies: ["Voss", "Belfort", "Cialdini"], moment: "fechamento", level: "essencial" },
  // MODO CALL
  "6.1": { title: "Simulador de Call", tab: "simulador", methodologies: ["SPIN", "SPICED", "Voss", "Belfort"], moment: "todos", level: "essencial" },
  "6.2": { title: "Quick Ref Objeções", tab: "quick-ref", methodologies: ["Voss", "Belfort"], moment: "fechamento", level: "essencial" },
  "6.3": { title: "Notas da Call", tab: "notas", methodologies: [], moment: "todos", level: "essencial" },
};

const SECTION_TABS = {
  estrutura: [
    { id: "todos", label: "Todos" },
    { id: "timeline", label: "Timeline" },
    { id: "qualificacao", label: "Qualificação" },
    { id: "regras", label: "Regras" },
    { id: "pos-call", label: "Pós-Call" },
  ],
  tecnicas: [
    { id: "todos", label: "Todos" },
    { id: "exploracao", label: "Exploração" },
    { id: "persuasao", label: "Persuasão" },
    { id: "comunicacao", label: "Comunicação" },
    { id: "frameworks", label: "Frameworks" },
    { id: "fechamento", label: "Fechamento" },
  ],
  referencias: [
    { id: "todos", label: "Todos" },
    { id: "biblioteca", label: "Biblioteca" },
    { id: "principios", label: "Princípios" },
    { id: "avaliacao", label: "Avaliação" },
    { id: "psicologia", label: "Psicologia" },
  ],
  pitch: [
    { id: "todos", label: "Todos" },
    { id: "scripts", label: "Scripts" },
    { id: "objecoes", label: "Objeções" },
    { id: "frases", label: "Frases" },
    { id: "provas", label: "Provas" },
    { id: "pitches-padrao", label: "Pitches G4" },
  ],
  framework: [
    { id: "todos", label: "Todos" },
    { id: "triade", label: "TRIADE" },
    { id: "spiced", label: "SPICED" },
    { id: "pilares", label: "6 Pilares" },
    { id: "biblioteca", label: "Biblioteca 20+" },
    { id: "fusao", label: "Fusão" },
    { id: "metricas", label: "Métricas" },
    { id: "cenarios", label: "Cenários" },
  ],
  modocall: [
    { id: "todos", label: "Todos" },
    { id: "simulador", label: "Simulador" },
    { id: "quick-ref", label: "Quick Ref" },
    { id: "notas", label: "Notas" },
  ],
};

const ALL_METHODOLOGIES = ["SPIN", "SPICED", "Voss", "Cialdini", "Belfort", "Klaff", "Carnegie", "Challenger", "PNL", "StoryBrand", "Aristóteles", "Socrático", "DISC", "Kahneman", "Theo Orosco", "BANT"];
const ALL_MOMENTS = ["pre-call", "abertura", "exploracao", "implicacao", "fechamento", "pos-call", "todos"];
const ALL_LEVELS = ["essencial", "intermediario", "avancado"];
const MOMENT_LABELS = { "pre-call": "Pré-Call", "abertura": "Abertura", "exploracao": "Exploração", "implicacao": "Implicação", "fechamento": "Fechamento", "pos-call": "Pós-Call", "todos": "Todos" };
const LEVEL_LABELS = { "essencial": "\uD83D\uDFE2 Essencial", "intermediario": "\uD83D\uDFE1 Intermediário", "avancado": "\uD83D\uDD34 Avançado" };

// ═══ FILTER, TABS, SIDEBAR, BREADCRUMB COMPONENTS ═══

function FilterBar({ sectionId, filters, setFilters }) {
  const sectionItems = Object.entries(SECTION_META).filter(([k]) => {
    const prefix = { estrutura: "1.", tecnicas: "2.", referencias: "3.", pitch: "4.", framework: "5.", modocall: "6." }[sectionId] || "";
    return k.startsWith(prefix);
  });
  const totalCount = sectionItems.length;
  const visibleCount = sectionItems.filter(([, meta]) => {
    if (filters.methodologies.length > 0 && !filters.methodologies.some(m => meta.methodologies.includes(m))) return false;
    if (filters.moment.length > 0 && !filters.moment.some(m => m === meta.moment || meta.moment === "todos")) return false;
    if (filters.level.length > 0 && !filters.level.includes(meta.level)) return false;
    return true;
  }).length;
  const hasFilters = filters.methodologies.length > 0 || filters.moment.length > 0 || filters.level.length > 0;

  const toggleFilter = (dim, val) => {
    setFilters(prev => {
      const arr = prev[dim];
      return { ...prev, [dim]: arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val] };
    });
  };

  const clearAll = () => setFilters({ methodologies: [], moment: [], level: [] });

  const pillStyle = (active, color = COLORS.gold) => ({
    display: "inline-block", fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 20,
    background: active ? `${color}30` : "transparent", color: active ? color : COLORS.textSec,
    border: `1px solid ${active ? color + "60" : COLORS.border}`, cursor: "pointer",
    transition: "all 0.2s", whiteSpace: "nowrap", userSelect: "none",
  });

  return (
    <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "12px 16px", marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: COLORS.textSec, fontWeight: 600 }}>
          {hasFilters ? `${visibleCount} de ${totalCount} técnicas` : `${totalCount} técnicas`}
        </span>
        {hasFilters && (
          <button onClick={clearAll} style={{ ...btnStyle, fontSize: 10, padding: "3px 10px", background: "transparent", color: COLORS.error, border: `1px solid ${COLORS.error}40` }}>Limpar filtros</button>
        )}
      </div>
      {/* Methodology row — only show methodologies present in this section */}
      <div style={{ marginBottom: 6 }}>
        <span style={{ fontSize: 9, color: COLORS.dim, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginRight: 8 }}>Metodologia</span>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
          {ALL_METHODOLOGIES.filter(m => sectionItems.some(([, meta]) => meta.methodologies.includes(m))).map(m => (
            <span key={m} onClick={() => toggleFilter("methodologies", m)} style={pillStyle(filters.methodologies.includes(m), COLORS.gold)}>{m}</span>
          ))}
        </div>
      </div>
      {/* Moment row */}
      <div style={{ marginBottom: 6 }}>
        <span style={{ fontSize: 9, color: COLORS.dim, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginRight: 8 }}>Momento da Call</span>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
          {ALL_MOMENTS.filter(m => m !== "todos").map(m => (
            <span key={m} onClick={() => toggleFilter("moment", m)} style={pillStyle(filters.moment.includes(m), COLORS.info)}>{MOMENT_LABELS[m]}</span>
          ))}
        </div>
      </div>
      {/* Level row */}
      <div>
        <span style={{ fontSize: 9, color: COLORS.dim, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginRight: 8 }}>Nível</span>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
          {ALL_LEVELS.map(l => {
            const levelColor = l === "essencial" ? COLORS.success : l === "intermediario" ? COLORS.warning : COLORS.error;
            return <span key={l} onClick={() => toggleFilter("level", l)} style={pillStyle(filters.level.includes(l), levelColor)}>{LEVEL_LABELS[l]}</span>;
          })}
        </div>
      </div>
    </div>
  );
}

function SubTabs({ tabs, activeTab, setActiveTab }) {
  return (
    <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 16, overflowX: "auto", WebkitOverflowScrolling: "touch", paddingBottom: 4 }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => setActiveTab(t.id)}
          style={{
            ...btnStyle, padding: "6px 14px", fontSize: 12,
            background: activeTab === t.id ? COLORS.goldDim : "transparent",
            color: activeTab === t.id ? COLORS.gold : COLORS.textSec,
            border: `1px solid ${activeTab === t.id ? COLORS.gold + "40" : COLORS.border}`,
            fontWeight: activeTab === t.id ? 700 : 500,
            whiteSpace: "nowrap",
          }}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

function SectionSidebar({ sectionId, activeTab, filters }) {
  const [collapsed, setCollapsed] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const prefix = { estrutura: "1.", tecnicas: "2.", referencias: "3.", pitch: "4.", framework: "5.", modocall: "6." }[sectionId] || "";
  const items = Object.entries(SECTION_META).filter(([k]) => k.startsWith(prefix));

  const isVisible = (meta) => {
    if (activeTab !== "todos" && meta.tab !== activeTab) return false;
    if (filters.methodologies.length > 0 && !filters.methodologies.some(m => meta.methodologies.includes(m))) return false;
    if (filters.moment.length > 0 && !filters.moment.some(m => m === meta.moment || meta.moment === "todos")) return false;
    if (filters.level.length > 0 && !filters.level.includes(meta.level)) return false;
    return true;
  };

  if (isMobile) {
    return (
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => setCollapsed(!collapsed)}
          style={{ ...btnStyle, width: "100%", background: COLORS.bgCard, color: COLORS.textSec, border: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px" }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>Navegação rápida</span>
          <span style={{ color: COLORS.gold, transition: "transform 0.3s", transform: collapsed ? "rotate(0)" : "rotate(180deg)" }}>▾</span>
        </button>
        {!collapsed && (
          <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderTop: "none", borderRadius: "0 0 12px 12px", padding: "8px 12px", maxHeight: 300, overflowY: "auto" }}>
            {items.filter(([, meta]) => isVisible(meta)).map(([id, meta]) => (
              <a key={id} href={`#subsec-${id}`} onClick={() => setCollapsed(true)}
                style={{ display: "block", fontSize: 11, color: COLORS.textSec, padding: "6px 0", borderBottom: `1px solid ${COLORS.border}20`, textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = COLORS.gold}
                onMouseLeave={e => e.currentTarget.style.color = COLORS.textSec}>
                {id} {meta.title}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ width: 200, minWidth: 200, position: "sticky", top: 72, maxHeight: "calc(100vh - 88px)", overflowY: "auto", paddingLeft: 16, borderLeft: `1px solid ${COLORS.border}30` }}>
      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: COLORS.dim, marginBottom: 10 }}>Nesta seção</div>
      {items.filter(([, meta]) => isVisible(meta)).map(([id, meta]) => {
        const levelColor = meta.level === "essencial" ? COLORS.success : meta.level === "intermediario" ? COLORS.warning : COLORS.error;
        return (
          <a key={id} href={`#subsec-${id}`}
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: COLORS.textSec, padding: "5px 0", textDecoration: "none", transition: "color 0.2s", borderBottom: `1px solid ${COLORS.border}15` }}
            onMouseEnter={e => e.currentTarget.style.color = COLORS.gold}
            onMouseLeave={e => e.currentTarget.style.color = COLORS.textSec}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: levelColor, flexShrink: 0 }} />
            <span style={{ lineHeight: 1.3 }}>{id} {meta.title}</span>
          </a>
        );
      })}
    </div>
  );
}

function Breadcrumb({ section, tab, sectionLabel }) {
  const tabObj = SECTION_TABS[section]?.find(t => t.id === tab);
  return (
    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ color: COLORS.gold, fontWeight: 600 }}>{sectionLabel}</span>
      {tab && tab !== "todos" && tabObj && (
        <>
          <span style={{ color: COLORS.dim }}>›</span>
          <span>{tabObj.label}</span>
        </>
      )}
    </div>
  );
}

function SubSection({ id, meta, activeTab, filters, children }) {
  if (!meta) return <div id={`subsec-${id}`}>{children}</div>;
  // Tab filtering
  if (activeTab !== "todos" && meta.tab !== activeTab) return null;
  // Filter logic (AND between dimensions)
  if (filters.methodologies.length > 0 && !filters.methodologies.some(m => meta.methodologies.includes(m))) return null;
  if (filters.moment.length > 0 && !filters.moment.some(m => m === meta.moment || meta.moment === "todos")) return null;
  if (filters.level.length > 0 && !filters.level.includes(meta.level)) return null;

  const levelColor = meta.level === "essencial" ? COLORS.success : meta.level === "intermediario" ? COLORS.warning : COLORS.error;

  return (
    <div id={`subsec-${id}`} style={{ scrollMarginTop: 80 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 8, padding: "2px 6px", borderRadius: 4, background: `${levelColor}20`, color: levelColor, fontWeight: 700, textTransform: "uppercase" }}>
          {LEVEL_LABELS[meta.level]}
        </span>
        {meta.methodologies.slice(0, 3).map((m, i) => (
          <span key={i} style={{ fontSize: 8, padding: "2px 6px", borderRadius: 4, background: `${COLORS.gold}15`, color: COLORS.gold, fontWeight: 600 }}>{m}</span>
        ))}
        {meta.methodologies.length > 3 && (
          <span style={{ fontSize: 8, color: COLORS.dim }}>+{meta.methodologies.length - 3}</span>
        )}
      </div>
      {children}
    </div>
  );
}

function useSectionFilters() {
  const [activeTab, setActiveTab] = useState("todos");
  const [filters, setFilters] = useState({ methodologies: [], moment: [], level: [] });
  const [showFilters, setShowFilters] = useState(false);
  return { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters };
}

// ═══════════════════════════════════════════════════════════════
// SECTION 1: ESTRUTURA DE CALL
// ═══════════════════════════════════════════════════════════════

function SectionEstrutura() {
  const { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters } = useSectionFilters();
  const [qualChecks, setQualChecks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_qualchecks") || "{}"); } catch { return {}; }
  });
  const toggleQual = (k) => {
    const next = { ...qualChecks, [k]: !qualChecks[k] };
    setQualChecks(next);
    try { localStorage.setItem("g4hub_qualchecks", JSON.stringify(next)); } catch {}
  };
  const resetQual = () => { setQualChecks({}); try { localStorage.removeItem("g4hub_qualchecks"); } catch {} };

  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle sub="O mapa completo de uma call de pré-venda do G4, do segundo 0 ao fechamento. Cada fase clicável revela objetivo, duração, perguntas-chave, erros fatais e transição.">Estrutura de Call</SectionTitle>
      <Breadcrumb section="estrutura" tab={activeTab} sectionLabel="Estrutura" />
      <button onClick={() => setShowFilters(!showFilters)} style={{ ...btnStyle, fontSize: 11, padding: "5px 12px", background: showFilters ? COLORS.goldDim : "transparent", color: showFilters ? COLORS.gold : COLORS.textSec, border: `1px solid ${showFilters ? COLORS.gold + "40" : COLORS.border}`, marginBottom: 12 }}>
        {showFilters ? "Ocultar filtros" : "Filtrar conteúdo"}
      </button>
      {showFilters && <FilterBar sectionId="estrutura" filters={filters} setFilters={setFilters} />}
      <SubTabs tabs={SECTION_TABS.estrutura} activeTab={activeTab} setActiveTab={setActiveTab} />

      <SubSection id="1.1" meta={SECTION_META["1.1"]} activeTab={activeTab} filters={filters}>
      {/* 1.1 Timeline Visual */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16 }}>1.1 Timeline Visual da Call</h3>
      <div style={{ background: `${COLORS.gold}08`, borderRadius: 12, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: COLORS.gold, lineHeight: 1.6 }}>
        Duração ideal: <strong>5–7 min</strong> | Máximo: <strong>11 min</strong> | Reunião em até <strong>3 dias</strong> | Proporção: <strong>Lead fala 70%, SDR 30%</strong>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 12, marginBottom: 32 }}>
        <TimelineStep num={0} title="Pré-Call" time="3–5 min antes" tone="Pesquise. Quem não se prepara, improvisa mal." active methodologies={[{ label: "SPICED", color: COLORS.info }, { label: "Preparação", color: COLORS.success }, { label: "Preparação Mental", color: "#a78bfa" }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Entrar na call com informação cirúrgica. Pesquise faturamento, setor, notícias recentes, LinkedIn do lead, e traga 2 empresas alunas do mesmo segmento/região.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.gold }}>Preparação Mental (6 Pilares — Playbook V5):</strong></p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 6, marginTop: 6 }}>
              {[
                { pilar: "Frame do Prêmio", desc: "Você é o filtro, não o vendedor. Médico recebendo paciente. O lead precisa se qualificar pra VOCÊ." },
                { pilar: "Foco no Problema", desc: "Nunca apresente solução. A call inteira é sobre o PROBLEMA do lead. Curiosidade mata vendas." },
                { pilar: "Aversão à Perda", desc: "Enquadre TUDO como perda: vazamento, estrago, dinheiro na mesa. Nunca como ganho futuro." },
                { pilar: "Guia Socrático", desc: "Nunca diga ao lead o que fazer. Faça perguntas até ELE dizer 'preciso de ajuda'." },
                { pilar: "Unidade", desc: "'Nós empresários' — identidade compartilhada. Cialdini: Unidade gera confiança instantânea." },
                { pilar: "Desapego", desc: "Não precisa dessa venda. Abundância > escassez. Desespero se transmite pela voz em milissegundos." },
              ].map((p, i) => (
                <div key={i} style={{ background: `${COLORS.gold}06`, borderRadius: 6, padding: "6px 8px", fontSize: 11 }}>
                  <strong style={{ color: COLORS.gold }}>{p.pilar}:</strong> <span style={{ color: COLORS.textSec }}>{p.desc}</span>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Dores por perfil:</strong></p>
            <ul style={{ paddingLeft: 16, marginTop: 4 }}>
              <li>CEO/Fundador → escala, cultura, estratégia, preso no operacional, decisões sozinho</li>
              <li>FDD (Filho do Dono) → falta de autonomia, sucessão, credibilidade com o time</li>
              <li>Diretor/VP → metas não batidas, pressão do board, falta de processo</li>
              <li>Gerente c/ decisão → time desmotivado, ferramentas inadequadas, falta de método</li>
            </ul>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Pesquisa com IA (2 min):</strong></p>
            <ul style={{ paddingLeft: 16, marginTop: 4 }}>
              <li>Análise DISC via LinkedIn + Instagram (perfil comportamental)</li>
              <li>Hipótese de dor baseada no setor e porte</li>
              <li>Elogio sincero preparado (algo específico da empresa/pessoa)</li>
              <li>2 empresas alunas do mesmo segmento/região para prova social</li>
            </ul>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.info }}>Alinhamento de Expectativa (SPICED):</strong> Prepare mentalmente a frase: "Vou te fazer umas perguntas pra entender se faz sentido te conectar com um especialista. Meu papel é ser um filtro." Isso define o frame antes mesmo de ligar.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Erro fatal:</strong> Ligar sem pesquisar = perguntas genéricas = lead desengaja. Ligar sem preparação mental = voz insegura = Frame quebrado nos primeiros 4 segundos (Belfort).</p>
          </div>
        </TimelineStep>

        <TimelineStep num={1} title="Abertura" time="15–30 seg" tone="Energia alta · Inflexão pra baixo no 'G4' · 4s (Belfort)" methodologies={[{ label: "ETHOS", color: "#a78bfa" }, { label: "Klaff", color: COLORS.info }, { label: "Cialdini", color: COLORS.warning }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Ganhar o direito de continuar a conversa. Estabelecer credibilidade (Ethos), identidade compartilhada (Unidade — "nós empresários") e Frame do Prêmio (você é o filtro, não o vendedor).</p>
            <QuoteBlock text="[Nome], aqui é o Samuel do G4 Business. Sei que pra empresários como nós, tempo é o ativo mais escasso, então serei direto. Vi que você buscou o G4, e meu papel é ser um filtro — entender se faz sentido pro seu momento. Muitas vezes não se aplica. Podemos conversar 5 minutos?" source="Pitch de Abertura — Playbook V6" />
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Abertura Opção 2 (Roteiro AE — tom consultivo):</strong></p>
            <div style={{ background: `${COLORS.info}08`, borderRadius: 8, padding: 10, marginTop: 4 }}>
              <p style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>"[Nome], tudo bem? Aqui é o [SDR] do G4 Business. Vi que você demonstrou interesse no G4 e meu papel aqui é entender um pouco do cenário da sua empresa pra ver se faz sentido a gente agendar uma conversa mais aprofundada com um dos nossos especialistas. Posso te fazer umas perguntas rápidas?"</p>
            </div>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Variação No-Oriented (Voss):</strong> "Agora é um momento ruim pra conversar?" — paradoxalmente, permite "não" e gera mais abertura.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Pergunta Conectora (SPICED):</strong> Após a abertura, use uma pergunta que conecta o lead ao motivo da busca: "O que te chamou atenção no G4? Foi algum vídeo, indicação, ou um desafio específico?" — revela o gatilho emocional original.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.warning }}>Regra dos 4 Segundos (Belfort):</strong> Nos primeiros 4 segundos, o lead decide subconscientemente: (1) Entusiasmado, (2) Expert no assunto, (3) Afiado como uma lâmina. Se faltar qualquer um, a mente dele desliga.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Erro fatal:</strong> Explicar o G4 em detalhes. Cada segundo explicando é curiosidade morrendo. UMA frase, redireciona. "Jamais se esqueça que o tomador de decisão é a PF (pessoa física) e não a PJ."</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.success }}>Transição:</strong> "Ótimo. Então me ajuda a montar o quebra-cabeça..."</p>
          </div>
        </TimelineStep>

        <TimelineStep num={2} title="Situação" time="1–1:30 min" tone="Tom conversa · Curiosidade genuína · Nome dele 2-3x" methodologies={[{ label: "LOGOS", color: "#60a5fa" }, { label: "SPIN-S", color: COLORS.success }, { label: "SPICED-S", color: COLORS.info }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Coletar os 8 critérios obrigatórios de forma natural, entender contexto e motivação. Kahneman: perguntas factuais ativam Sistema 2, baixam guarda emocional.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Perguntas-chave:</strong></p>
            <ul style={{ paddingLeft: 16, marginTop: 4 }}>
              <li>"O que te motivou a procurar o G4 AGORA?" (Kairos — Aristóteles)</li>
              <li>"Tem sócio? Ele sabe que você tá aqui?" (Fechar porta 1)</li>
              <li>"Como funciona teu modelo de negócio e vendas?"</li>
              <li>"O crescimento tá previsível ou instável?" (Pergunta Coringa G4)</li>
              <li>"Qual seu objetivo com a empresa pra 2026?"</li>
            </ul>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Erro fatal:</strong> Fazer perguntas vazias. Se a resposta não vai te ajudar a vender, não faça.</p>
          </div>
        </TimelineStep>

        <TimelineStep num={3} title="Desafio / 3 Porquês" time="1:30–2:30 min" tone="Tom FM DJ · Grave, pausado · Espelhamento + SILÊNCIO" active methodologies={[{ label: "SPIN-P", color: COLORS.success }, { label: "3 Porquês", color: COLORS.warning }, { label: "Voss", color: "#a78bfa" }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Descer da dor superficial à causa raiz usando os 3 Porquês. Sem causa raiz, a implicação será genérica e fraca.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.gold }}>Fluxo dos 3 Porquês:</strong></p>
            <div style={{ background: `${COLORS.gold}08`, borderRadius: 8, padding: 12, marginTop: 8 }}>
              <p><strong>1º Porquê:</strong> "Essa estagnação que você comentou, é no faturamento também?"</p>
              <p style={{ marginTop: 4 }}><strong>2º Porquê:</strong> "Onde gasta mais tempo? Se tem líder, por que É VOCÊ que apaga incêndio?"</p>
              <p style={{ marginTop: 4 }}><strong>3º Porquê:</strong> "O que te impediu de resolver até hoje? O que já tentou?"</p>
            </div>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Erro fatal:</strong> Pular direto para implicação na dor superficial. "Preso no operacional" é sintoma. "Sem processo porque vive apagando incêndio" é causa raiz.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.success }}>Sinal de conclusão:</strong> Lead demonstra vulnerabilidade, mudança de tom, pausa longa, suspiro. Você consegue formular a causa raiz em uma frase e ele confirma.</p>
          </div>
        </TimelineStep>

        <TimelineStep num={4} title="Implicação ⭐" time="1:30–3:00 min" tone="TOM LENTO · PAUSAS LONGAS · Financeira SEMPRE + 1-2 extras" active methodologies={[{ label: "SPIN-I", color: COLORS.error }, { label: "PATHOS", color: "#f472b6" }, { label: "Kahneman", color: COLORS.warning }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Fazer o lead SENTIR o peso real do problema. Kahneman: perdas são sentidas com 2,5x mais intensidade que ganhos equivalentes. Enquadre TUDO como perda.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.gold }}>Frase de entrada:</strong> "Entendi. E o problema de [causa raiz] não costuma vir sozinho — deixa eu te fazer umas perguntas pra ver o tamanho do estrago..."</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>10 Categorias de Implicação:</strong></p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 8, marginTop: 8 }}>
              {[
                { icon: "💰", name: "Financeira (SEMPRE)", ex: "Quanto orçamento fica na mesa por mês?" },
                { icon: "👥", name: "Pessoas", ex: "Se o melhor vendedor sai hoje, o que acontece?" },
                { icon: "⚙️", name: "Operacional", ex: "Do jeito que roda hoje, consegue escalar?" },
                { icon: "📈", name: "Aquisição", ex: "Quantos % do faturamento vem de indicação?" },
                { icon: "⏳", name: "Temporal", ex: "Se continuar sem crescer nos próximos 10 meses?" },
                { icon: "🎯", name: "Estratégica", ex: "Quem pensa no importante pro futuro?" },
                { icon: "🏁", name: "Mercado", ex: "Seus concorrentes tão fazendo o quê enquanto isso?" },
                { icon: "💀", name: "Perpetuidade", ex: "Daqui 5 anos, empresa mais forte ou mais frágil?" },
                { icon: "❤️", name: "Pessoal", ex: "Começou pra ter liberdade ou pra trabalhar mais?" },
                { icon: "🔥", name: "Reframe", ex: "Tá construindo empresa ou emprego sofisticado?" },
              ].map((c, i) => (
                <div key={i} style={{ background: `${COLORS.gold}06`, borderRadius: 8, padding: "8px 10px", fontSize: 12 }}>
                  <div style={{ fontWeight: 700, color: COLORS.cream }}>{c.icon} {c.name}</div>
                  <div style={{ color: COLORS.textSec, marginTop: 2, fontStyle: "italic" }}>"{c.ex}"</div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 12 }}><strong style={{ color: COLORS.info }}>Fluxo de Implicação em 90 segundos (Playbook V5):</strong></p>
            <div style={{ background: `${COLORS.info}08`, borderRadius: 8, padding: 10, marginTop: 4 }}>
              <p style={{ fontSize: 12, color: COLORS.cream }}>1. "Quantos clientes/vendas perdem por mês por causa disso?" → <strong>5</strong></p>
              <p style={{ fontSize: 12, color: COLORS.cream }}>2. "Qual valor médio?" → <strong>R$15K</strong></p>
              <p style={{ fontSize: 12, color: COLORS.cream }}>3. "12 meses = R$180K. É isso mesmo?" → <strong>ÂNCORA</strong> [SILÊNCIO 5s]</p>
              <p style={{ fontSize: 12, color: COLORS.cream }}>4. "Time tá como?" → <strong>Desmotivado</strong></p>
              <p style={{ fontSize: 12, color: COLORS.cream }}>5. "Concorrentes?" → <strong>Ganhando mercado</strong></p>
            </div>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.warning }}>Mapa de Decisão — Quando parar de investigar (V5):</strong> Pare quando a causa raiz se encaixa em DINHEIRO, CLIENTES ou CRESCIMENTO. Se a dor não toca nenhum desses 3, desça mais um nível.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: "#a78bfa" }}>7 Tipos de Implicação (V2 — Expandido):</strong> Além das 5 engrenagens base, o Playbook V2 separa Mercado/Concorrência e Perpetuidade/Legado como categorias independentes, totalizando 7 dimensões de impacto para calls mais sofisticadas.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.gold }}>6 Regras de Ouro da Implicação (V2):</strong></p>
            <ul style={{ paddingLeft: 16, marginTop: 4 }}>
              <li>Financeira SEMPRE primeiro — é a âncora para tudo</li>
              <li>Máximo 2-3 engrenagens por call — profundidade > quantidade</li>
              <li>Use palavras SENSORIAIS: "ranger", "travar", "apertar", "escorrer" — nunca "desafio" ou "dificuldade"</li>
              <li>SILÊNCIO de 3-5 segundos após cada número — deixe o Sistema 1 processar</li>
              <li>Inseguro diz "Você tem problemas?" / Confiante diz "Vamos ver o tamanho do estrago..."</li>
              <li>Tom de voz: o mais LENTO da call inteira. Cada palavra com peso. Gravidade absoluta.</li>
            </ul>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Regra absoluta:</strong> SILÊNCIO de 3-5 segundos após cada implicação. Se você fala, interrompe o processamento emocional.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.gold }}>Confrontação SPICED final:</strong> "Se nada mudar, quais serão os efeitos colaterais pro seu negócio? Você está disposto a sofrer esse efeito?"</p>
          </div>
        </TimelineStep>

        <TimelineStep num={5} title="Urgência" time="30–60 seg" tone="Assertivo · Palavras EXATAS dele · Rótulo = recap + PERGUNTA" methodologies={[{ label: "PATHOS", color: "#f472b6" }, { label: "Voss", color: "#a78bfa" }, { label: "SPICED-C", color: COLORS.info }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Fazer sentir que o MOMENTO de agir é AGORA. Diferente da implicação que mostra o TAMANHO.</p>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.gold }}>3 Blocos:</strong></p>
            <div style={{ background: `${COLORS.gold}08`, borderRadius: 8, padding: 12, marginTop: 8 }}>
              <p><strong>1. Rótulo + "Está Certo" (Voss):</strong> Resuma TUDO com as PALAVRAS DELE. "É isso mesmo?" → Ownership total.</p>
              <p style={{ marginTop: 6 }}><strong>2. Critical Event (SPICED):</strong> "Tem algo nos próximos meses que torna resolver isso mais urgente agora?" Se não: calcule perda acumulada.</p>
              <p style={{ marginTop: 6 }}><strong>3. Maiêutica Final:</strong> "Diante de tudo isso, o que você acredita que precisa acontecer agora?" → ELE verbaliza. Decisão dele.</p>
            </div>
          </div>
        </TimelineStep>

        <TimelineStep num={6} title="Necessidade de Solução" time="15–30 seg" tone="Tom POSITIVO · Luz no túnel · Alegre" methodologies={[{ label: "SPIN-N", color: COLORS.success }, { label: "StoryBrand", color: COLORS.warning }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Virada emocional. Implicação = triste, Necessidade = ALEGRE. O lead precisa vislumbrar a saída.</p>
            <QuoteBlock text="Se em 30 minutos alguém que já ajudou dezenas de empresas nessa mesma situação te mostrasse caminho claro pra resolver — valeria seu tempo?" source="Playbook V6 — Need-Payoff" />
            <p><strong style={{ color: COLORS.cream }}>Quando diz "sim, valeria"</strong> → decisão foi DELE. Voss: pessoa só age se sente dona da decisão.</p>
          </div>
        </TimelineStep>

        <TimelineStep num={7} title="Fechamento" time="45–60 seg" tone="Certeza absoluta · Nunca 'quer agendar?' — pergunte QUANDO" methodologies={[{ label: "ETHOS+LOGOS", color: "#a78bfa" }, { label: "Cialdini", color: COLORS.warning }, { label: "Belfort", color: COLORS.error }]}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> Agendar como conclusão lógica e inevitável + blindar comparecimento com 3 micro-compromissos.</p>
            <div style={{ background: `${COLORS.gold}08`, borderRadius: 8, padding: 12, marginTop: 8 }}>
              <p><strong>Escolha Calibrada:</strong> "Tenho dois horários: [dia] às [hora] ou [dia] às [hora]. Qual fica melhor?" → NÃO perguntou SE. Perguntou QUANDO.</p>
              <p style={{ marginTop: 6 }}><strong>MC1 — Convite:</strong> "Convite saindo agora. Aceita na hora pra fixar na agenda?"</p>
              <p style={{ marginTop: 6 }}><strong>MC2 — Pergunta:</strong> "Pensa numa pergunta pro especialista sobre [causa raiz]."</p>
              <p style={{ marginTop: 6 }}><strong>MC3 — Reforço:</strong> "Especialista entra no horário e espera 15 min. R$[valor]/mês na mesa — esses 30 min podem mudar a direção do seu ano."</p>
            </div>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Pós-Agendamento (V5) — Blindagem Anti No-Show:</strong></p>
            <ul style={{ paddingLeft: 16, marginTop: 4 }}>
              <li><strong>E-mail imediato:</strong> Assunto = "Plano de ação para recuperar R$[valor]/mês — [Empresa]". NÃO "Confirmação de reunião".</li>
              <li><strong>Lembrete 24h antes:</strong> "Amanhã vamos montar o plano pra estancar o vazamento de R$[valor]/mês. O especialista já está preparado."</li>
              <li><strong>Se sócio ausente:</strong> "Vale enviar o convite pro [sócio] também? Assim vocês dois já saem com o plano."</li>
            </ul>
            <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Quem fala primeiro após oferecer horário, PERDE.</strong> Silêncio total.</p>
          </div>
        </TimelineStep>
      </div>

      </SubSection>

      <SubSection id="1.2" meta={SECTION_META["1.2"]} activeTab={activeTab} filters={filters}>
      {/* 1.2 Critérios de Qualificação */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 32 }}>1.2 Critérios de Qualificação</h3>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontSize: 13, color: COLORS.textSec }}>{Object.values(qualChecks).filter(Boolean).length}/8 coletados</span>
        <button onClick={resetQual} style={{ ...btnStyle, fontSize: 11, padding: "4px 10px", background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}` }}>Resetar</button>
      </div>
      <div style={mobileGridStyle}>
        {[
          { id: "fat", label: "Faturamento do ano passado", hint: "\"Faturamento fechou em [X] no ano passado, certo?\" — confirme com naturalidade" },
          { id: "func", label: "Número de funcionários total", hint: "\"Quantas pessoas no time hoje?\" — colete durante a conversa sobre estrutura" },
          { id: "lid", label: "Número de pessoas que lidera", hint: "\"Dessas pessoas, quantas diretamente com você?\" — entende autonomia" },
          { id: "des", label: "Maior desafio atual", hint: "\"O que mais trava o crescimento de vocês?\" — pergunta coringa" },
          { id: "prod", label: "Produto/serviço da empresa", hint: "\"Como funciona teu modelo de negócio?\" — colete naturalmente" },
          { id: "emp", label: "Nome da empresa", hint: "Confirmar: \"Você é da [empresa], certo?\" — mostra que pesquisou" },
          { id: "cargo", label: "Cargo do lead", hint: "\"Qual seu papel na operação?\" — essencial para qualificar" },
          { id: "g4", label: "Já conhecia/teve contato com G4", hint: "\"Já conhece alguém que passou pelo G4?\" — se sim, usar como rapport" },
        ].map(c => (
          <div key={c.id} style={{ background: COLORS.bgCard, border: `1px solid ${qualChecks[c.id] ? COLORS.success + "60" : COLORS.border}`, borderRadius: 10, padding: "12px 14px", cursor: "pointer" }} onClick={() => toggleQual(c.id)}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 18, color: qualChecks[c.id] ? COLORS.success : COLORS.dim }}>{qualChecks[c.id] ? "✅" : "⬜"}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: qualChecks[c.id] ? COLORS.success : COLORS.cream }}>{c.label}</span>
            </div>
            <p style={{ fontSize: 11, color: COLORS.textSec, marginTop: 6, lineHeight: 1.5, fontStyle: "italic" }}>{c.hint}</p>
          </div>
        ))}
      </div>

      </SubSection>

      <SubSection id="1.3" meta={SECTION_META["1.3"]} activeTab={activeTab} filters={filters}>
      {/* 1.3 Regras Inegociáveis */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 32 }}>1.3 Regras Inegociáveis</h3>
      <div style={mobileGridStyle}>
        {[
          { icon: "📅", rule: "Janela de agendamento: máximo 3 dias", detail: "Hoje, amanhã ou depois de amanhã. Nunca mais longe." },
          { icon: "⏰", rule: "Especialista espera no máximo 15 min", detail: "Mencione como prova de seriedade e escassez." },
          { icon: "🚗", rule: "Lead não pode estar dirigindo", detail: "Confirme antes de fechar. Reunião exige atenção total." },
          { icon: "👔", rule: "Cargos qualificados: Diretor+", detail: "Diretor, VP, C-Level, Sócio, CEO, Fundador." },
          { icon: "💰", rule: "Faturamento mínimo: R$250 mil/ano", detail: "Abaixo disso: encerramento elegante." },
          { icon: "⚡", rule: "Urgência de contato", detail: "Quanto mais rápido ligar após lead entrar no pipe, mais quente." },
          { icon: "⏱️", rule: "Duração: 5-7 min (média), máx 11 min", detail: "Se passou de 11 min, algo saiu do trilho." },
          { icon: "🛡️", rule: "Lead não desliga — contorne até 3-4 nãos", detail: "Objeção não é rejeição. É pedido de mais informação." },
          { icon: "🔴", rule: "Call SEMPRE gravada", detail: "Importante para avaliação e melhoria contínua." },
        ].map((r, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 14px", display: "flex", gap: 10 }}>
            <span style={{ fontSize: 20 }}>{r.icon}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.cream }}>{r.rule}</div>
              <div style={{ fontSize: 12, color: COLORS.textSec, marginTop: 4 }}>{r.detail}</div>
            </div>
          </div>
        ))}
      </div>

      </SubSection>

      <SubSection id="1.4" meta={SECTION_META["1.4"]} activeTab={activeTab} filters={filters}>
      {/* 1.4 Matriz ICP — A a L (G4 oficial) */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>1.4 Matriz de ICP — Perfis A a L (12 perfis)</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        No G4, o perfil do lead é definido pelo cruzamento entre <strong style={{ color: COLORS.cream }}>cargo</strong> e <strong style={{ color: COLORS.cream }}>faturamento da empresa</strong>. A segmentação vai de <strong style={{ color: COLORS.gold }}>A</strong> (premium — sócios de empresas &gt; R$10M) até <strong style={{ color: COLORS.error }}>K/L</strong> (baixo fit). Cada perfil pede uma abordagem diferente.
      </p>

      {/* Crosstab oficial G4 */}
      <div style={{ overflowX: "auto", marginBottom: 16 }}>
        <table style={{ width: "100%", minWidth: 640, borderCollapse: "collapse", fontSize: 11 }}>
          <thead>
            <tr>
              <th style={{ padding: "8px 10px", textAlign: "left", color: COLORS.gold, background: COLORS.bgCard, borderRadius: "6px 0 0 0", fontSize: 10 }}>Faturamento ↓ / Cargo →</th>
              {["Sócio/Fundador", "Presidente/CEO", "Diretor", "VP / C-Level", "Gerente"].map((c, i) => (
                <th key={i} style={{ padding: "8px 6px", textAlign: "center", color: COLORS.gold, background: COLORS.bgCard, fontSize: 10, borderLeft: `1px solid ${COLORS.border}` }}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { fat: "Acima de R$ 500 milhões", cells: ["A", "B", "E", "F", "J"] },
              { fat: "R$ 50M – R$ 500M", cells: ["A", "B", "E", "F", "J"] },
              { fat: "R$ 10M – R$ 50M", cells: ["A", "B", "E", "F", "J"] },
              { fat: "R$ 5M – R$ 10M", cells: ["C", "D", "G", "H", "J"] },
              { fat: "R$ 1M – R$ 5M", cells: ["C", "D", "G", "H", "J"] },
              { fat: "R$ 500 mil – R$ 1M", cells: ["I", "I", "J", "J", "J"] },
              { fat: "Até R$ 500 mil", cells: ["K", "K", "K", "K", "L"] },
            ].map((row, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "8px 10px", color: COLORS.cream, fontWeight: 600, background: `${COLORS.bgCard}80`, fontSize: 10 }}>{row.fat}</td>
                {row.cells.map((cell, j) => {
                  const colors = { A: COLORS.success, B: "#fbbf24", C: "#fb923c", D: COLORS.error, E: "#fb923c", F: "#a78bfa", G: COLORS.info, H: COLORS.error, I: COLORS.info, J: "#60a5fa", K: COLORS.dim, L: COLORS.dim };
                  const c = colors[cell] || COLORS.dim;
                  return (
                    <td key={j} style={{ padding: 6, textAlign: "center", borderLeft: `1px solid ${COLORS.border}`, background: `${c}15` }}>
                      <span style={{ display: "inline-block", width: 26, height: 26, lineHeight: "26px", borderRadius: "50%", background: c, color: COLORS.bg, fontWeight: 700, fontSize: 12 }}>{cell}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detalhamento dos 12 perfis (A-L) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 10, marginBottom: 16 }}>
        {[
          { letra: "A", emoji: "🟢", titulo: "Premium", subt: "Nosso principal lead — maior potencial de receita", quem: "Sócios/Fundadores de empresas com faturamento > R$ 10M/ano", carac: "Empresários consolidados que conseguem se ausentar pontualmente da operação. Não enfrentam desafios que comprometem a sobrevivência da empresa.", acao: "Prioridade máxima — agendar imediatamente. Direcionar para Scale ou GE.", cor: COLORS.success, prio: "MÁXIMA" },
          { letra: "B", emoji: "🟡", titulo: "Alto Potencial", subt: "Altíssimo potencial de receita", quem: "Presidentes/CEOs de empresas com faturamento > R$ 10M/ano", carac: "Frequentemente são proprietários da empresa, mas se cadastraram como executivos em vez de sócios/fundadores.", acao: "Prioridade máxima — investigar se é também sócio. Direcionar Scale ou GE.", cor: "#fbbf24", prio: "MÁXIMA" },
          { letra: "C", emoji: "🟠", titulo: "Estratégico", subt: "Perfil estratégico com estrutura inicial", quem: "Sócios/Fundadores de empresas com faturamento entre R$ 1M e R$ 10M", carac: "Empresários ainda presos no operacional, enfrentando pressão por resultados rápidos. Perfil com MAIOR FACILIDADE de implicação devido à urgência de melhorias.", acao: "Alta prioridade — implicação fácil. Direcionar Traction.", cor: "#fb923c", prio: "ALTA" },
          { letra: "D", emoji: "🔴", titulo: "Decisor Estruturante", subt: "Decisor importante em fase de estruturação", quem: "Presidentes e CEOs de empresas com faturamento entre R$ 1M e R$ 10M", carac: "Decisor com poder mas em fase de estruturação da gestão. Verificar se é sócio ou executivo contratado.", acao: "Alta prioridade — direcionar Traction. Se equipe formada, GE.", cor: COLORS.error, prio: "ALTA" },
          { letra: "E", emoji: "🟧", titulo: "Diretoria Influente", subt: "Diretores com influência em empresas relevantes", quem: "Diretores de empresas com faturamento > R$ 10M", carac: "Tem influência mas não é decisor final. Excelente porta de entrada — pode trazer o sócio para a reunião.", acao: "Média-alta — qualificar autonomia e tentar incluir sócio na reunião.", cor: "#fb923c", prio: "MÉDIA-ALTA" },
          { letra: "F", emoji: "🟣", titulo: "C-Level Direcionamento", subt: "C-Levels que necessitam direcionamento", quem: "VPs e C-Levels de empresas com faturamento > R$ 10M", carac: "Posição executiva alta, mas precisa direcionamento. Avaliar autonomia de decisão e proximidade com o board.", acao: "Média-alta — qualificar decisão. Se autônomo, Scale; se não, incluir sócio.", cor: "#a78bfa", prio: "MÉDIA-ALTA" },
          { letra: "G", emoji: "🔵", titulo: "Gestão em Expansão", subt: "Gestores em crescimento com autonomia limitada", quem: "Diretores de empresas com faturamento entre R$ 1M e R$ 10M", carac: "Empresa em expansão mas autonomia do diretor é limitada. Decisão final fica com sócio.", acao: "Média — incluir sócio na reunião é OBRIGATÓRIO. Direcionar Traction.", cor: COLORS.info, prio: "MÉDIA" },
          { letra: "H", emoji: "🔴", titulo: "C-Level Inicial", subt: "C-Levels de empresas em estágio inicial", quem: "VPs ou C-Levels de empresas com faturamento entre R$ 1M e R$ 10M", carac: "Cargo grande em empresa pequena — geralmente sócio cadastrado como executivo ou parente.", acao: "Média — confirmar se é sócio. Se for, tratar como C/D. Direcionar Traction.", cor: COLORS.error, prio: "MÉDIA" },
          { letra: "I", emoji: "🔵", titulo: "Fundadores Pequenas Empresas", subt: "Fundadores e CEOs de empresas pequenas", quem: "Sócios/fundadores de empresas com faturamento entre R$ 500 mil e R$ 1M", carac: "Empresa pequena mas com potencial de crescimento. Dor latente forte, ticket curto.", acao: "Média-baixa — avaliar potencial de crescimento em 12 meses. Possível Traction.", cor: COLORS.info, prio: "MÉDIA-BAIXA" },
          { letra: "J", emoji: "🟦", titulo: "Gestão Operacional", subt: "Gerentes e Diretores operacionais", quem: "Gerentes de empresas com faturamento entre R$ 500 mil e R$ 500M", carac: "Cargo operacional sem poder de decisão de compra. Não é decisor — não compra programas G4.", acao: "Baixa — pedir indicação do sócio/CEO. Encerrar elegantemente se não houver caminho.", cor: "#60a5fa", prio: "BAIXA" },
          { letra: "K", emoji: "⚫", titulo: "Baixo Fit", subt: "Leads com baixo fit comercial", quem: "Sócios/fundadores de empresas com faturamento até R$ 500 mil", carac: "Empresa muito pequena para o ticket dos programas G4. Sem fit comercial atual.", acao: "Desclassificado — encerrar com elegância. Sugerir conteúdos gratuitos.", cor: COLORS.dim, prio: "DESCLASSIFICADO" },
          { letra: "L", emoji: "⚪", titulo: "Sem PJ / PF Desenvolvimento", subt: "Profissionais PF buscando desenvolvimento pessoal ou carreira", quem: "Estudantes, funcionários, autônomos ou profissionais sem empresa aberta (CNPJ) que consomem conteúdo G4", carac: "Não é o ICP primário dos programas empresariais. Pode ter alto engajamento com conteúdo mas sem fit para ticket B2B.", acao: "Desclassificar para programas empresariais — direcionar para conteúdos gratuitos G4 (YouTube, podcasts, eventos abertos) ou formação de carreira. Não queimar a relação. (Nota: G4 Club é programa pago premium para CEOs AAA — não é conteúdo gratuito.)", cor: "#9ca3af", prio: "PF / SEM FIT B2B" },
        ].map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 12, padding: 14, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
                <span style={{ display: "inline-block", width: 32, height: 32, lineHeight: "32px", textAlign: "center", borderRadius: "50%", background: p.cor, color: COLORS.bg, fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{p.letra}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: p.cor, fontSize: 13 }}>Perfil {p.letra} — {p.titulo}</div>
                  <div style={{ fontSize: 10, color: COLORS.textSec }}>{p.subt}</div>
                </div>
              </div>
              <span style={{ fontSize: 9, background: `${p.cor}20`, color: p.cor, padding: "2px 6px", borderRadius: 4, fontWeight: 700, whiteSpace: "nowrap" }}>{p.prio}</span>
            </div>
            <p style={{ fontSize: 11, color: COLORS.cream, marginTop: 6, marginBottom: 4, lineHeight: 1.5 }}><strong style={{ color: p.cor }}>Quem são:</strong> {p.quem}</p>
            <p style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 6, lineHeight: 1.5 }}><strong style={{ color: COLORS.cream }}>Características:</strong> {p.carac}</p>
            <div style={{ background: `${p.cor}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}><strong style={{ color: p.cor }}>Ação:</strong> {p.acao}</div>
          </div>
        ))}
      </div>

      <InfoBlock title="Direcionamento por Programa G4" icon="🧭">
        <p style={{ marginBottom: 8 }}>Use o diagnóstico para direcionar ao programa correto:</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 6 }}>
          {[
            { prog: "G4 Traction", perfil: "R$1M–R$10M, produto validado, preso no operacional", ticket: "R$21.900", foco: "Nivelamento: processos, finanças, liderança. 3 dias + 12 meses acompanhamento." },
            { prog: "G4 GE", perfil: "> R$10M, receita significativa, busca estratégia 5 anos", ticket: "~R$43.000", foco: "Estratégia, governança, board consultivo. 4 dias imersão + 90 dias online." },
            { prog: "G4 Scale", perfil: "> R$5M, time formado, decisões de alto impacto", ticket: "R$68.900/ano", foco: "Programa anual: Scale Meeting trimestral, mentorias, Open Company, comunidade." },
            { prog: "G4 Club", perfil: "Empresários maduros de alto impacto", ticket: "Anuidade premium", foco: "Comunidade exclusiva: advisors, networking, experiências, legado." },
          ].map((p, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10, fontSize: 11 }}>
              <div style={{ fontWeight: 700, color: COLORS.gold, marginBottom: 4 }}>{p.prog} — {p.ticket}</div>
              <p style={{ color: COLORS.cream, marginBottom: 2 }}>Perfil: {p.perfil}</p>
              <p style={{ color: COLORS.textSec }}>{p.foco}</p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 8, fontSize: 11, color: COLORS.warning }}>Regra: Traction implementa processos. GE forma o decisor. Scale aplica com pares. Club conecta para legado. NÃO apresente oferta antes do diagnóstico (TG).</p>
      </InfoBlock>

      </SubSection>

      <SubSection id="1.5" meta={SECTION_META["1.5"]} activeTab={activeTab} filters={filters}>
      {/* 1.5 Pós-Call — O que fazer depois */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 32 }}>1.5 Pós-Call — Processo Obrigatório</h3>
      <InfoBlock title="A call não termina quando desliga. O pós-call define o comparecimento." icon="📋" accent>
        <p>A taxa de no-show cai drasticamente com pós-call bem feito. <strong>80% dos no-shows acontecem por falta de reforço de valor após a call.</strong></p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 10 }}>
        {[
          { step: "1. E-mail de confirmação", tempo: "Imediatamente após", desc: "Assunto: \"Plano de ação para recuperar R$[valor]/mês — [Empresa]\". NÃO use \"Confirmação de reunião\". O assunto reforça o VALOR, não a logística.", dica: "Inclua: data/hora, link, causa raiz identificada, valor na mesa", cor: COLORS.info },
          { step: "2. Lembrete 24h antes", tempo: "24 horas antes da reunião", desc: "NÃO diga \"lembrando da reunião de amanhã\". Diga: \"Amanhã vamos montar o plano pra estancar o vazamento de R$[valor]/mês. O especialista já está preparado.\"", dica: "Foco no VALOR, não na logística. Reancora no número da implicação.", cor: COLORS.warning },
          { step: "3. Tarefa de preparação", tempo: "Durante a call de agendamento", desc: "\"Pense numa pergunta-chave sobre [causa raiz] pro especialista.\" Quem prepara algo = investiu mentalmente = não falta.", dica: "Efeito Dotação (Kahneman): investimento prévio aumenta comprometimento", cor: COLORS.success },
          { step: "4. CRM atualizado", tempo: "Até 5 min após a call", desc: "Registre: causa raiz, implicação financeira, DISC, objeções surgidas, nível de engajamento (1-10), notas para o closer.", dica: "Closer usa essas notas para personalizar a reunião. Info incompleta = reunião genérica", cor: COLORS.gold },
          { step: "5. Cadência de Follow-Up", tempo: "Dias 1-6 após", desc: "Padrão '2-1/2/2-1': Dia 1 — 2 tentativas (ligação + WhatsApp). Dia 2 — 1 tentativa (e-mail valor). Dia 3 — pausa (reflexão de pipe). Dia 4 — 2 tentativas. Dia 5 — 2 tentativas. Dia 6 — 1 tentativa final (break-up).", dica: "Cadência do SDR Eficiente: blocos de tempo protegidos. Manhã = calls. Tarde = follow-up + pesquisa.", cor: "#a78bfa" },
        ].map((s, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${s.cor}40`, borderRadius: 12, padding: 14, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontWeight: 700, color: s.cor, fontSize: 13 }}>{s.step}</span>
              <MethodBadge label={s.tempo} color={s.cor} />
            </div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{s.desc}</p>
            <div style={{ background: `${s.cor}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>{s.dica}</div>
          </div>
        ))}
      </div>
      </SubSection>
      </div>
      <SectionSidebar sectionId="estrutura" activeTab={activeTab} filters={filters} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION 2: TÉCNICAS
// ═══════════════════════════════════════════════════════════════

function SectionTecnicas() {
  const { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters } = useSectionFilters();
  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle sub="O arsenal completo de técnicas de vendas, organizado por momento de uso na call. Cada técnica com definição, aplicação prática e exemplos contextualizados.">Técnicas</SectionTitle>
      <Breadcrumb section="tecnicas" tab={activeTab} sectionLabel="Técnicas" />
      <button onClick={() => setShowFilters(!showFilters)} style={{ ...btnStyle, fontSize: 11, padding: "5px 12px", background: showFilters ? COLORS.goldDim : "transparent", color: showFilters ? COLORS.gold : COLORS.textSec, border: `1px solid ${showFilters ? COLORS.gold + "40" : COLORS.border}`, marginBottom: 12 }}>
        {showFilters ? "Ocultar filtros" : "Filtrar conteúdo"}
      </button>
      {showFilters && <FilterBar sectionId="tecnicas" filters={filters} setFilters={setFilters} />}
      <SubTabs tabs={SECTION_TABS.tecnicas} activeTab={activeTab} setActiveTab={setActiveTab} />

      <SubSection id="2.1" meta={SECTION_META["2.1"]} activeTab={activeTab} filters={filters}>
      {/* 2.1 SPIN Selling */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16 }}>2.1 SPIN Selling Aplicado ao G4</h3>
      {[
        { letter: "S", name: "Situação", color: COLORS.info, desc: "Descobrir o contexto atual da empresa. Perguntas factuais que ativam o Sistema 2 (Kahneman) e baixam a guarda emocional.",
          questions: ["\"O que te motivou a procurar o G4 AGORA?\" — Kairos (timing)", "\"Como funciona teu modelo de negócio e vendas?\"", "\"Faturamento fechou em [X] no ano passado, certo?\" — confirma dados", "\"O crescimento tá previsível ou instável?\" — Pergunta Coringa G4", "\"Tem sócio? Ele sabe que você tá aqui?\" — Fechar porta"],
          errors: ["Fazer checklist robótico — coleta deve ser natural, conversacional", "Gastar mais de 1:30 min nessa fase — é contexto, não entrevista"],
          transition: "\"Legal, entendi o cenário... agora me conta, o que tem impedido vocês de chegarem nesse objetivo?\"" },
        { letter: "P", name: "Problema", color: COLORS.warning, desc: "Identificar a dor que o lead reconhece. Conectar com a técnica dos 3 Porquês para descer até a causa raiz.",
          questions: ["\"Hoje, o que mais trava o crescimento de vocês?\"", "\"Onde você sente que está perdendo dinheiro sem perceber?\"", "\"O que você já tentou resolver e não funcionou?\"", "\"Qual parte do comercial mais te incomoda?\"", "\"Se nada mudar nos próximos 12 meses, o que acontece?\""],
          errors: ["Ficar na dor superficial — \"falta de processo\" não é causa raiz", "Interromper o lead quando ele está descendo nas camadas de dor"],
          transition: "Use o espelhamento (Voss): repita as palavras exatas do lead + silêncio de 3 segundos." },
        { letter: "I", name: "Implicação ⭐", color: COLORS.error, desc: "A fase mais importante. Fazer o lead SENTIR o peso real do problema. Perda é 2,5x mais intensa que ganho (Kahneman).",
          questions: ["\"Quanto isso tá custando por mês? Em reais?\" — FINANCEIRA (sempre)", "\"Se o melhor vendedor sai hoje, o que acontece com o faturamento?\" — PESSOAS", "\"Enquanto vocês lidam com [causa raiz], o que seus concorrentes tão fazendo?\" — MERCADO", "\"Tá construindo empresa que funciona ou emprego sofisticado?\" — PERPETUIDADE", "\"Começou essa empresa pra ter liberdade ou pra trabalhar mais que qualquer funcionário?\" — PESSOAL"],
          errors: ["Implicar na dor superficial — só implique DEPOIS dos 3 Porquês", "Preencher o silêncio — 3-5 segundos após cada implicação", "Implicar cedo demais (queima lead) ou tarde demais (perde janela)", "Usar apenas implicações fechadas (sim/não) — combine com abertas"],
          transition: "\"Diante de tudo isso, o que você acredita que precisa acontecer agora?\" — Maiêutica Socrática" },
        { letter: "N", name: "Necessidade de Solução", color: COLORS.success, desc: "Fazer o lead visualizar a solução e dizer SIM por conta própria. Tom muda: implicação = triste, necessidade = ALEGRE.",
          questions: ["\"Se em 30 min alguém te mostrasse caminho claro, valeria seu tempo?\"", "\"Se tivesse plano pros próximos 90 dias, mudaria o jogo?\"", "\"Se existisse jeito de parar esse ciclo em semanas, investiria 30 min?\""],
          errors: ["Explicar o G4 em detalhes — mistério gera presença", "Não fazer a virada de tom — continuar no tom pesado da implicação"],
          transition: "Quando diz \"sim\" → \"Tenho dois horários com especialista...\" — Fechamento com Escolha Calibrada." },
      ].map(s => (
        <ExpandableCard key={s.letter} title={`${s.letter} — ${s.name}`} badge={`SPIN-${s.letter}`} badgeColor={s.color} accent={s.letter === "I"}>
          <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7, marginBottom: 12 }}>{s.desc}</p>
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 11, color: COLORS.gold, fontWeight: 600, textTransform: "uppercase" }}>Perguntas contextualizadas:</span>
            {s.questions.map((q, i) => (
              <div key={i} style={{ background: `${COLORS.gold}06`, borderRadius: 8, padding: "8px 12px", marginTop: 6, fontSize: 13, color: COLORS.cream, lineHeight: 1.6 }}>{q}</div>
            ))}
          </div>
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 11, color: COLORS.error, fontWeight: 600, textTransform: "uppercase" }}>Erros comuns:</span>
            {s.errors.map((e, i) => (
              <div key={i} style={{ fontSize: 12, color: COLORS.textSec, marginTop: 4, paddingLeft: 12, borderLeft: `2px solid ${COLORS.error}40` }}>{e}</div>
            ))}
          </div>
          <div style={{ background: `${COLORS.success}10`, borderRadius: 8, padding: "8px 12px", fontSize: 12, color: COLORS.success }}>
            <strong>Transição:</strong> {s.transition}
          </div>
        </ExpandableCard>
      ))}

      </SubSection>
      <SubSection id="2.2" meta={SECTION_META["2.2"]} activeTab={activeTab} filters={filters}>
      {/* 2.2 Técnica dos 3 Porquês */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.2 Técnica dos 3 Porquês</h3>
      <InfoBlock title="Regra fundamental" icon="⚠️" accent>
        <p>Os "porquês" NÃO são literalmente "por quê?". Podem ser "como", "o que acontece quando", "o que te impediu de". O objetivo é descer da dor superficial → causa intermediária → causa raiz. <strong>Só implique DEPOIS de identificar a causa raiz.</strong></p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { seg: "Construção Civil", s: "Preso no operacional", m: "Equipe não decide sem mim → não tem processo definido", r: "Sempre apagando incêndio, nunca sobrou tempo pra montar processos" },
          { seg: "Varejo", s: "Vendas caíram", m: "Time comercial sem meta clara → sem processo de vendas", r: "Dono faz tudo sozinho, nunca treinou equipe pra vender sem ele" },
          { seg: "Tecnologia/SaaS", s: "Não escala", m: "Churn alto → onboarding ruim", r: "Produto cresceu rápido mas CS foi negligenciado, não tem processo de sucesso do cliente" },
          { seg: "Serviços/Agência", s: "Margem apertada", m: "Projetos extrapolam prazo → equipe junior", r: "Sócio faz tudo, não formou líderes, sem cultura de ownership" },
        ].map((ex, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
            <MethodBadge label={ex.seg} color={COLORS.info} />
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ background: COLORS.warning + "30", color: COLORS.warning, borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>1</span>
                <span style={{ fontSize: 12, color: COLORS.cream }}><strong>Superficial:</strong> {ex.s}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ background: COLORS.gold + "30", color: COLORS.gold, borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>2</span>
                <span style={{ fontSize: 12, color: COLORS.cream }}><strong>Intermediária:</strong> {ex.m}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ background: COLORS.error + "30", color: COLORS.error, borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>3</span>
                <span style={{ fontSize: 12, color: COLORS.cream }}><strong>Raiz:</strong> {ex.r}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.3" meta={SECTION_META["2.3"]} activeTab={activeTab} filters={filters}>
      {/* 2.3 Contorno de Objeções */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.3 Contorno de Objeções</h3>
      <InfoBlock title="Stack de 6 Camadas (Blount + Voss + Tracy + Belfort + Ziglar)" icon="🛡️" accent>
        <p><strong>1. Ledge</strong> (Blount) → compra tempo: "Faz total sentido..." | <strong>2. Label</strong> (Voss) → nomeia emoção: "Parece que há preocupação com..." | <strong>3. Feel-Felt-Found</strong> (Tracy) → valida + normaliza + reframe: "Entendo como se sente. Outros CEOs sentiram o mesmo. O que descobriram foi que..." | <strong>4. Loop</strong> (Belfort) → identifica qual "Ten" está baixo, reconstrua valor nesse Ten | <strong>5. Retorsio</strong> → devolva como pergunta | <strong>6. If I Could, Would You?</strong> (Ziglar) → "Se eu pudesse demonstrar que empresas do seu porte viram resultado em 30 dias, isso endereçaria sua preocupação?"</p>
        <p style={{ marginTop: 8 }}><strong>Regra de ouro:</strong> Nunca diga "mas". Diga "e". "Entendo que tá sem tempo, E é justamente por isso..."</p>
        <p style={{ marginTop: 4 }}><strong>Escalada:</strong> Use as camadas em ordem. Maioria resolve na 1-3. Se chegar na 5-6, a objeção é profunda — volte para implicação.</p>
      </InfoBlock>

      <ObjectionCard objection="Não tenho tempo" decoded="Não percebeu valor suficiente para investir tempo. Ou está ocupado de verdade." technique="Ledge + Escolha Binária"
        responses={["\"Total, e é justamente por isso. Você me disse que [causa raiz]. Essa reunião existe pra resolver isso. 30 min. Amanhã de manhã ou à tarde?\"", "\"Se esses 30 min pudessem te devolver 10h/semana, valeria?\"", "\"Entendo perfeitamente. Justamente porque tempo é escasso, vamos direto ao ponto. Posso só uma pergunta rápida?\""]} />
      <ObjectionCard objection="Me manda no WhatsApp" decoded="Quer sair da call sem conflito. Não sentiu urgência o suficiente." technique="CNV + Âncora Financeira"
        responses={["\"Claro, te mando. Antes: o que exatamente gostaria de analisar?\" → Após resposta: \"[Causa raiz] não se resolve lendo material. 30 min com especialista vale mais.\"", "\"Entendo. Só que R$[valor]/mês não se resolve por mensagem. O diagnóstico é personalizado. 30 min que economizam meses.\"", "\"Empresários que converso também pediram WhatsApp. Descobriram que precisava de diagnóstico.\""]} />
      <ObjectionCard objection="Vou pensar / Ver agenda" decoded="Não tem urgência. Ou tem medo de se comprometer. Precisa de mais implicação." technique="Aversão à Perda + Compromisso"
        responses={["\"Faz sentido. Só que cada semana sem resolver são mais R$[custo]. Melhor garantir o horário e se não der, remarca?\"", "\"Respeito. Quando diz 'vou pensar', o que exatamente precisa avaliar? Talvez eu ajude agora.\"", "\"Perfeito. Enquanto você pensa, [causa raiz] continua custando R$[valor]/mês. Trava o horário, sem compromisso — remarca se precisar.\""]} />
      <ObjectionCard objection="Quanto custa?" decoded="Interesse real, mas tentando avaliar antes de investir tempo." technique="Mistério G4 + Frame Prêmio"
        responses={["\"Seria como médico passar remédio antes do diagnóstico. Primeiro entende o cenário, depois apresenta. Só avança se valer.\"", "\"Nessa ligação não falo de investimento. Quem passa valores é o especialista. Você só avança se fizer sentido.\"", "\"R$[valor]/mês vazando. Diagnóstico gratuito. Risco zero.\""]} />
      <ObjectionCard objection="Não tenho interesse" decoded="Não conectou com a dor dele. Ou não é o momento certo." technique="Diagnóstico Binário"
        responses={["\"Justo. Geralmente é por um de dois motivos: não é prioridade, ou eu não conectei ao seu cenário. Qual dos dois?\"", "\"Entendo. Aquele desafio de [causa raiz] — já tem plano pra resolver? Se não, esse diagnóstico é exatamente isso.\"", "\"Respeito totalmente. Me tira uma curiosidade: o que te fez buscar o G4 em primeiro lugar?\""]} />
      <ObjectionCard objection="Já tenho consultoria" decoded="Quer dizer que já investe em crescimento. Oportunidade de comparação." technique="Pergunta Calibrada (Voss)"
        responses={["\"Leva crescimento a sério. Como tá sendo — qual resultado concreto já viu?\"", "\"Se insatisfação: 'O que faltou? O diagnóstico começa exatamente aí.'\"", "\"Segunda opinião — como parecer de outro médico. 30 min.\""]} />
      <ObjectionCard objection="Preciso falar com sócio" decoded="Se não fechou porta na situação, agora precisa contornar." technique="Incluir o Sócio + Escolha"
        responses={["\"O sócio também sente esse desafio de [causa raiz]? Ideal vocês dois. Conseguem [dia] às [hora]?\"", "\"Se não puder: 'Agenda você, sócio entra no próximo passo se fizer sentido.'\"", "\"Perfeito. Enquanto vocês conversam, [causa raiz] continua custando R$[valor]/mês.\""]} />
      <ObjectionCard objection="Me manda por e-mail" decoded="Quer analisar no tempo dele. Possivelmente introvertido." technique="Contraste de Valor"
        responses={["\"Consigo, mas e-mail não diagnostica. 30 min com especialista > qualquer PDF.\"", "\"Se não sentir que valeu, pelo menos saiu com clareza. Risco zero.\"", "\"Claro. Mas antes: o que exatamente você busca resolver? Assim direciono o conteúdo certo.\""]} />
      <ObjectionCard objection="Não é o momento" decoded="Fuga da dor. O momento certo já passou." technique="Analogia do Presente de Natal"
        responses={["\"Então o momento certo foi há 3 meses. Posso te mostrar o que empresas parecidas já corrigiram?\"", "\"Presente de Natal: por que comprar em janeiro se posso em dezembro? Porque em dezembro o preço dobra e o estoque acaba.\"", "\"E quando seria o momento? [Causa raiz] não espera — a cada mês mais R$[valor].\""]} />
      <ObjectionCard objection="Desliga na cara" decoded="Não é objeção — é falta de ethos na abertura ou lead desqualificado." technique="Prevenção"
        responses={["Não há contorno. Esse é um problema de ABERTURA, não de objeção.", "Revise: sua energia nos primeiros 4 segundos foi afiada + entusiasta + expert (Belfort)?", "Se acontece com frequência: sua abertura precisa de mais Frame do Prêmio e menos tom de vendedor."]} />

      <ExpandableCard title="Playbook de Objeções do AE (Roteiro G4)" badge="OBJEÇÕES AVANÇADAS" badgeColor={COLORS.gold} accent>
        <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Objeções específicas do processo de venda G4 — extraídas do Roteiro de Call AE:</p>
          {[
            { obj: "Decisão compartilhada (preciso falar com sócio/esposa)", contorno: "Validar se é objeção real ou cortina de fumaça. Pergunte: 'O que VOCÊ acha? Se dependesse só de você, avançaria?' Se sim, inclua o decisor na próxima etapa. Se não, volte para implicação — a dor não foi forte o suficiente.", tecnica: "Isolamento (Blount) + Maiêutica" },
            { obj: "Receio do programa (será que funciona?)", contorno: "Use prova social específica do segmento: 'A [empresa similar] estava exatamente nessa situação. Em 6 meses, [resultado concreto].' Depois: 'O diagnóstico é gratuito. Risco zero. Se não fizer sentido, você sai com clareza.'", tecnica: "Prova Social (Cialdini) + Risco Zero" },
            { obj: "Vou analisar / Preciso de tempo", contorno: "Reconheça + quantifique o custo da espera: 'Respeito. Só que cada semana são mais R$[valor] na mesa. Vamos garantir o horário — se mudar de ideia, remarca sem problema.' NUNCA termine sem próximo passo concreto.", tecnica: "Aversão à Perda (Kahneman) + Compromisso (Cialdini)" },
            { obj: "Não é prioridade agora", contorno: "Confronte com as próprias palavras dele: 'Você mencionou que [causa raiz] tá custando R$[valor]/mês. Quando isso vira prioridade?' Deixe ELE perceber a contradição. Se genuinamente não é o momento, trave follow-up com data.", tecnica: "Retorsio (Schopenhauer) + Elenchus Socrático" },
          ].map((o, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12, marginBottom: 8, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontWeight: 700, color: COLORS.error, fontSize: 13 }}>"{o.obj}"</span>
                <MethodBadge label={o.tecnica} color={COLORS.gold} />
              </div>
              <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.6 }}>{o.contorno}</p>
            </div>
          ))}
          <p style={{ marginTop: 8, color: COLORS.warning }}><strong>Regra do Roteiro AE:</strong> 4 tipos de objeção cobrem 80%+ dos casos. Domine esses 4 e você resolve a maioria das calls.</p>
        </div>
      </ExpandableCard>

      <ExpandableCard title="4 Categorias de Objeção (Jeb Blount)" badge="FRAMEWORK" badgeColor={COLORS.info}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 8 }}>
          {[
            { cat: "Objeções de Prospecção", desc: "Respostas reflexas nos primeiros segundos. 3-5 frases cobrem 80%+.", framework: "Ledge → Disrupt → Ask", cor: COLORS.info },
            { cat: "Red Herrings", desc: "Distrações que não são objeções reais. Lead muda de assunto.", framework: "PAIS: Pause → Acknowledge → Ignore → Save", cor: COLORS.warning },
            { cat: "Micro-Compromissos", desc: "Resistência a dar o próximo passo pequeno.", framework: "Value → Explain → Ask (loop)", cor: COLORS.success },
            { cat: "Objeções de Compra", desc: "As mais sérias. Lead questiona valor, timing ou fit.", framework: "5-Step: Relate → Isolate → Clarify → Minimize → Ask", cor: COLORS.error },
          ].map((c, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${c.cor}40`, borderRadius: 10, padding: 12 }}>
              <div style={{ fontWeight: 700, color: c.cor, fontSize: 13, marginBottom: 4 }}>{c.cat}</div>
              <p style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 4 }}>{c.desc}</p>
              <div style={{ background: `${c.cor}10`, borderRadius: 6, padding: 6, fontSize: 11, color: COLORS.cream }}>{c.framework}</div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 8, fontSize: 12, color: COLORS.gold }}><strong>Princípio central (Blount):</strong> "A pessoa com maior controle emocional vence a conversa." O Ledge te dá o 'Magic Quarter Second' pra recuperar o frame.</p>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.4" meta={SECTION_META["2.4"]} activeTab={activeTab} filters={filters}>
      {/* 2.4 Retórica de Aristóteles */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.4 Retórica de Aristóteles na Call</h3>
      <div style={mobileGridStyle}>
        {[
          { pilar: "ETHOS", sub: "Credibilidade", fase: "Abertura (0-30s)", color: "#a78bfa",
            desc: "Nos primeiros 4 segundos, o lead decide se você merece ser ouvido. Belfort provou que afiado + entusiasta + expert é a combinação que sobrevive a esse filtro.",
            frases: ["\"Meu papel é ser um filtro\" — posicionamento de autoridade", "\"Muitas vezes não se aplica\" — escassez reversa, G4 é seletivo", "Inflexão para BAIXO no final — transmite certeza, não dúvida", "Tom calmo com autoridade, 20% mais devagar que o normal"] },
          { pilar: "PATHOS", sub: "Emoção", fase: "Implicação + Diagnóstico (3-5 min)", color: "#f472b6",
            desc: "Fazer o lead SENTIR, não só OUVIR. O lead não decide racionalmente que precisa agir — ele sente. Aversão à perda (Kahneman) é o motor.",
            frases: ["\"Quanto isso TÁ CUSTANDO?\" — ênfase em palavras de perda", "\"Tá construindo empresa ou emprego sofisticado?\" — reframe devastador", "Tom Late-Night FM DJ — grave, pausado, cada palavra conta", "SILÊNCIO de 3-5 seg após implicação — onde a urgência nasce"] },
          { pilar: "LOGOS", sub: "Lógica", fase: "Fechamento (6-7 min)", color: "#60a5fa",
            desc: "Argumentação lógica para justificar urgência e valor da reunião. Números concretos, cálculos, prova social factual.",
            frases: ["\"R$200K/mês × 6 meses = R$1,2M que ficaram pra trás\" — cálculo", "\"30 min que economizam meses de tentativa e erro\" — ROI", "\"Especialista que já ajudou empresas do seu segmento\" — prova social", "Escolha Calibrada: \"Quinta 10h ou sexta 14h?\" — lógica binária"] },
        ].map(p => (
          <div key={p.pilar} style={{ background: COLORS.bgCard, border: `1px solid ${p.color}40`, borderRadius: 12, padding: 16, borderTop: `3px solid ${p.color}`, minWidth: 0, overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 16, fontWeight: 700, color: p.color }}>{p.pilar}</span>
              <MethodBadge label={p.fase} color={p.color} />
            </div>
            <p style={{ fontSize: 11, color: COLORS.gold, fontWeight: 600, marginBottom: 8 }}>{p.sub}</p>
            <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 12 }}>{p.desc}</p>
            {p.frases.map((f, i) => (
              <div key={i} style={{ fontSize: 12, color: COLORS.cream, padding: "6px 10px", background: `${p.color}10`, borderRadius: 6, marginBottom: 4, lineHeight: 1.5 }}>{f}</div>
            ))}
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.5" meta={SECTION_META["2.5"]} activeTab={activeTab} filters={filters}>
      {/* 2.5 Rapport e Espelhamento */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.5 Rapport e Espelhamento</h3>
      <InfoBlock title="Rapport = Educação Evoluída" icon="🪞">
        <p>Busca de conexão legítima com o lead. Trate o outro da forma que ELE gostaria de ser tratado. Rapport não é ser simpático — é ser RELEVANTE para a realidade dele.</p>
        <div style={{ marginTop: 12 }}>
          <p><strong style={{ color: COLORS.cream }}>Técnicas fundamentais:</strong></p>
          <ul style={{ paddingLeft: 16, marginTop: 6 }}>
            <li><strong>Espelhamento vocal</strong> — Ajuste tom, velocidade e energia ao lead nos primeiros 10s. Se fala rápido, não acelere; mantenha seu ritmo e ele desacelera.</li>
            <li><strong>Backtracking (Voss)</strong> — Repita as ÚLTIMAS 2-3 PALAVRAS do lead, não parafraseie. Quando ouve suas próprias palavras, sente-se profundamente compreendido e continua falando.</li>
            <li><strong>Escuta Ativa (Carnegie)</strong> — Deixe a pessoa falar. Não interrompa. Valide com "Faz sentido", "Entendo". Você conquista mais em 2 meses sendo genuinamente interessado do que em 2 anos tentando gerar interesse.</li>
            <li><strong>Q2QOC (Alfredo Soares)</strong> — Para quem, Quando, Onde, Como. Framework de contextualização rápida.</li>
            <li><strong>Nome do lead</strong> — Use 2-3 vezes durante a call. Carnegie: o nome é o som mais doce que existe.</li>
            <li><strong>3 Tipos de Voz (Voss)</strong> — Late-Night FM DJ (grave, calmo, acolhedor — para escavação/implicação), Positivo/Brincalhão (energia alta — para abertura/necessidade), Direto/Assertivo (factual — para urgência/fechamento).</li>
            <li><strong>Regra de Ouro Espelhamento (SPICED)</strong> — Espelhe ANTES de cada próxima pergunta. "Preso no operacional... [pausa 2s]... e o que especificamente te trava?" O espelhamento mostra que ouviu e convida o lead a descer mais fundo.</li>
          </ul>
        </div>
        <div style={{ marginTop: 10 }}>
          <p><strong style={{ color: COLORS.gold }}>Rapport Avançado — Alinhamento de Expectativa (SPICED):</strong></p>
          <p style={{ marginTop: 4 }}>Nos primeiros 30 segundos, alinhe O QUE vai acontecer: "Vou te fazer umas perguntas pra entender seu cenário. Se fizer sentido, te conecto com um especialista. Se não fizer, tudo bem também." Isso cria segurança psicológica e posiciona você como filtro, não vendedor.</p>
        </div>
      </InfoBlock>

      </SubSection>
      <SubSection id="2.6" meta={SECTION_META["2.6"]} activeTab={activeTab} filters={filters}>
      {/* 2.6 Comunicação de Alta Performance */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.6 Comunicação de Alta Performance</h3>
      <div style={mobileGridStyle}>
        <InfoBlock title="Velocidade Ideal" icon="⏱️">
          <p><strong style={{ color: COLORS.gold }}>3 palavras por segundo</strong> como referência base. 93% da comunicação no telefone é entonação, velocidade, pausas, respiração e sorriso na voz.</p>
        </InfoBlock>
        <InfoBlock title="Mapa de Tonalidade Vocal" icon="🎙️">
          <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
            <tbody>
              {[
                ["Abertura", "Positivo/Brincalhão", "Média-alta", "↘ Certeza"],
                ["Situação", "Positivo/Brincalhão", "Média", "↕ Conversa"],
                ["3 Porquês", "Late-Night FM DJ", "Média-baixa", "↗ Convida"],
                ["Implicação", "Late-Night FM DJ", "LENTA", "↘ Peso"],
                ["Urgência", "Direto/Assertivo", "Média", "↘ Fato"],
                ["Necessidade", "Positivo/Brincalhão", "Média", "↗ Esperança"],
                ["Fechamento", "Direto/Assertivo", "Média-alta", "↘ Sem dúvida"],
              ].map(([fase, tom, vel, infl], i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}30` }}>
                  <td style={{ padding: "4px 6px", color: COLORS.gold, fontWeight: 600 }}>{fase}</td>
                  <td style={{ padding: "4px 6px", color: COLORS.cream }}>{tom}</td>
                  <td style={{ padding: "4px 6px", color: COLORS.textSec }}>{vel}</td>
                  <td style={{ padding: "4px 6px", color: COLORS.textSec }}>{infl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </InfoBlock>
      </div>
      <InfoBlock title="Postura e Corpo" icon="💪">
        <p>Fique de pé durante a call — muda a voz. Gesticulando — transmite energia. Sorrindo — transmite pelo telefone. Carisma = <strong>força/segurança + acolhimento</strong>. Tudo que falar, fale com emoção, propósito e sentimento.</p>
      </InfoBlock>

      {/* 2.6b Comunicação Avançada */}
      <ExpandableCard title="Respiração e Preparação Vocal" badge="PRÉ-CALL" badgeColor={COLORS.success}>
        <div style={mobileGridStyle}>
          {[
            { tecnica: "Respiração 4-7-8", desc: "Inspire 4s pelo nariz → Segure 7s → Expire 8s pela boca. 3 ciclos antes da call. Reduz cortisol, estabiliza a voz e traz calma com presença.", quando: "2 min antes de cada call" },
            { tecnica: "Respiração Diafragmática", desc: "Mão no abdômen. Inspire expandindo a barriga (não o peito). A voz que sai do diafragma é mais grave, mais firme, mais autoritária.", quando: "Enquanto o telefone toca" },
            { tecnica: "Aquecimento Vocal", desc: "Hum prolongado (hmmmm) por 30s + variação de notas. Vibração labial (brrr). Abre as cordas vocais e evita rouquidão na 5a call do dia.", quando: "Antes do primeiro bloco de calls" },
          ].map((t, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 }}>
              <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, marginBottom: 4 }}>{t.tecnica}</div>
              <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 4 }}>{t.desc}</p>
              <p style={{ fontSize: 11, color: COLORS.success }}>Quando: {t.quando}</p>
            </div>
          ))}
        </div>
      </ExpandableCard>

      <ExpandableCard title="Pausas Estratégicas — Quando e Quanto" badge="DURANTE CALL" badgeColor={COLORS.warning}>
        <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>O silêncio é a arma mais subutilizada. Cada pausa tem duração e função específica:</p>
          <div style={mobileGridStyle}>
            {[
              { tipo: "Micro-pausa (1-2s)", funcao: "Separar ideias. Dar ritmo. Permitir que o lead processe uma frase.", uso: "Entre frases na Situação e Abertura", cor: COLORS.info },
              { tipo: "Pausa de Processamento (3-5s)", funcao: "Após implicação. O cérebro do lead está calculando o impacto. NUNCA interrompa.", uso: "Após CADA pergunta de Implicação", cor: COLORS.warning },
              { tipo: "Pausa de Poder (5-8s)", funcao: "Após oferecer horário no fechamento. Quem fala primeiro, perde. Aguente a pressão.", uso: "Fechamento — Escolha Calibrada", cor: COLORS.error },
              { tipo: "Pausa de Empatia (2-3s)", funcao: "Após o lead revelar vulnerabilidade. Mostra que você está absorvendo, não esperando pra falar.", uso: "3 Porquês — quando chega na raiz", cor: COLORS.success },
            ].map((p, i) => (
              <div key={i} style={{ background: `${p.cor}08`, border: `1px solid ${p.cor}30`, borderRadius: 8, padding: 10 }}>
                <div style={{ fontWeight: 700, color: p.cor, fontSize: 12, marginBottom: 4 }}>{p.tipo}</div>
                <p style={{ fontSize: 11, color: COLORS.cream, marginBottom: 4 }}>{p.funcao}</p>
                <p style={{ fontSize: 10, color: COLORS.textSec }}>Uso: {p.uso}</p>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>

      <ExpandableCard title="Adaptação de Tom por Perfil DISC" badge="AVANÇADO" badgeColor="#a78bfa">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 10 }}>
          {[
            { perfil: "D — Dominante", tom: "Direto, conciso, sem rodeios. Velocidade média-alta. Inflexão firme pra baixo. NÃO seja submisso — fale de igual pra igual.", evite: "Falar devagar, explicar demais, pedir permissão excessiva", cor: COLORS.error },
            { perfil: "I — Influente", tom: "Entusiasmado, energético, com variação. Velocidade alta. Use histórias e metáforas. Sorria na voz.", evite: "Tom grave/sério, dados em excesso, frieza", cor: COLORS.warning },
            { perfil: "S — Estável", tom: "Calmo, acolhedor, paciente. Velocidade baixa. Pausas longas são OK — ele precisa processar. Tom Late-Night FM DJ.", evite: "Pressionar, apressar, mudar de assunto rápido", cor: COLORS.success },
            { perfil: "C — Conforme", tom: "Preciso, estruturado, lógico. Velocidade média. Use números e dados. Seja específico, nunca genérico.", evite: "Entusiasmo exagerado, promessas vagas, improviso sem dados", cor: COLORS.info },
          ].map((d, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${d.cor}40`, borderRadius: 12, padding: 14, borderLeft: `3px solid ${d.cor}` }}>
              <div style={{ fontWeight: 700, color: d.cor, fontSize: 13, marginBottom: 6 }}>{d.perfil}</div>
              <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5, marginBottom: 6 }}>{d.tom}</p>
              <p style={{ fontSize: 11, color: COLORS.error }}>Evite: {d.evite}</p>
            </div>
          ))}
        </div>
      </ExpandableCard>

      <ExpandableCard title="Projeção e Correção Vocal" badge="EXERCÍCIOS" badgeColor={COLORS.gold}>
        <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
          <div style={mobileGridStyle}>
            <InfoBlock title="Projeção sem Gritar" icon="📢">
              <p>Projete a voz para a parede oposta, não para o microfone. Imagine que fala para alguém a 3 metros. Volume firme sem forçar a garganta — use o diafragma.</p>
              <p style={{ marginTop: 6, color: COLORS.gold }}>Teste: grave 30s e ouça. Se parece sussurro ou grito, ajuste.</p>
            </InfoBlock>
            <InfoBlock title="Recuperação de Erros" icon="🔧">
              <p><strong>"Ãã" / Gaguejar:</strong> Substitua por pausa silenciosa. Treine falando devagar e parando no silêncio em vez de preencher.</p>
              <p style={{ marginTop: 4 }}><strong>Voz trêmula:</strong> Respiração diafragmática + pés firmes no chão. A voz treme quando o corpo está instável.</p>
              <p style={{ marginTop: 4 }}><strong>Monotonia:</strong> Varie a ênfase em palavras-chave. "Quanto isso TÁ CUSTANDO?" — exagere na sílaba tônica.</p>
            </InfoBlock>
          </div>
          <InfoBlock title="Fadiga Vocal — Cuidados" icon="💧">
            <p>Hidrate entre calls (água morna, não gelada). Evite pigarrear — engula ou beba água. A cada 5 calls, 2 min de descanso vocal. Mel com limão antes de blocos longos.</p>
          </InfoBlock>
        </div>
      </ExpandableCard>

      <ExpandableCard title="10 Padrões de Tonalidade (Belfort)" badge="AVANÇADO" badgeColor={COLORS.error}>
        <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Jordan Belfort identificou 10 padrões de inflexão. Os 5 mais úteis para SDR:</p>
          {[
            { padrao: "1. Certeza Absoluta ↘", desc: "Inflexão para baixo no final. Comunica autoridade e verdade. Use no fechamento e ao falar sobre G4.", ex: "\"O G4 Business↘ trabalha exatamente com isso↘.\"" },
            { padrao: "2. Mistério/Curiosidade ↗", desc: "Inflexão sutil para cima. Cria interesse. Use nas transições entre fases.", ex: "\"E sabe o que geralmente acontece↗ quando isso não é resolvido↗?\"" },
            { padrao: "3. Declarativo Razoável ↕", desc: "Tom neutro, conversa entre amigos. Baixa guarda do lead. Use na Situação.", ex: "\"Me conta↕, como funciona↕ teu modelo de negócio↕?\"" },
            { padrao: "4. Preocupação Genuína ↘↗", desc: "Começa grave, termina levemente para cima. Mostra empatia real. Use nos 3 Porquês.", ex: "\"Isso↘ deve ser pesado↗ de lidar sozinho↗...\"" },
            { padrao: "5. Entusiasmo Controlado ↗↘", desc: "Energia alta mas controlada. Não é grito — é empolgação contida. Use na Necessidade.", ex: "\"Se em 30 min↗ alguém te mostrasse↗ o caminho↘...\"" },
          ].map((p, i) => (
            <div key={i} style={{ borderLeft: `3px solid ${COLORS.error}`, paddingLeft: 12, marginBottom: 10 }}>
              <div style={{ fontWeight: 700, color: COLORS.cream, fontSize: 13 }}>{p.padrao}</div>
              <p style={{ fontSize: 12, color: COLORS.textSec, marginTop: 2 }}>{p.desc}</p>
              <p style={{ fontSize: 12, color: COLORS.gold, fontStyle: "italic", marginTop: 4 }}>{p.ex}</p>
            </div>
          ))}
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.7" meta={SECTION_META["2.7"]} activeTab={activeTab} filters={filters}>
      {/* 2.7 Gatilhos Mentais */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.7 Gatilhos Mentais (Cialdini)</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10 }}>
        {[
          { name: "Autoridade", desc: "Demonstrar que sabe do assunto. \"Conversei com 50+ empresários do seu setor este mês.\"", when: "Abertura + Fechamento", risk: "Parecer arrogante se exagerar" },
          { name: "Escassez", desc: "Algo que tem fim. \"As vagas do especialista são limitadas.\"", when: "Fechamento", risk: "Escassez fabricada destrói confiança — APENAS se for verdade" },
          { name: "Urgência", desc: "Relacionada ao tempo. \"A agenda dele fecha amanhã.\"", when: "Urgência + Fechamento", risk: "Urgência sem implicação prévia soa manipulação" },
          { name: "Especificidade", desc: "Dados concretos. \"R$180K por ano em vazamento.\"", when: "Implicação + Urgência", risk: "Números inventados quebram confiança" },
          { name: "Exclusividade", desc: "Oportunidade única. \"Diagnóstico personalizado pro SEU cenário.\"", when: "Necessidade + Fechamento", risk: "Uso excessivo dilui o efeito" },
          { name: "Reciprocidade", desc: "Oferecer valor antes. O diagnóstico gratuito é reciprocidade.", when: "Necessidade", risk: "Parecer que espera algo em troca" },
          { name: "Afinidade", desc: "Encontrar algo em comum. Mesma região, segmento, desafio.", when: "Abertura + Situação", risk: "Forçar conexão que não existe" },
          { name: "Unidade", desc: "\"Nós empresários\" — identidade compartilhada. Quando o lead sente que vocês pertencem ao mesmo grupo, confiança sobe instantaneamente.", when: "Abertura (primeiros 15s)", risk: "Se o lead percebe que você NÃO é empresário, Unidade quebra. Use com autenticidade." },
          { name: "Prova Social", desc: "\"Empresários do seu segmento já passaram por isso.\" Mencione alunos reais do mesmo setor/região. Números concretos > afirmações vagas.", when: "Implicação + Fechamento", risk: "Prova social genérica (\"muitas empresas\") não funciona. Precisa ser ESPECÍFICA." },
          { name: "Compromisso e Consistência", desc: "Micro-compromissos em cadeia. Cada \"sim\" pequeno torna o próximo mais provável. Cadeia: aceitar call → confirmar dor → aceitar diagnóstico → aceitar reunião.", when: "Toda a call — construção progressiva", risk: "Pedir compromisso grande cedo demais sem construir a cadeia" },
        ].map((g, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 13, marginBottom: 4 }}>{g.name}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{g.desc}</p>
            <div style={{ fontSize: 10, color: COLORS.info }}>Quando: {g.when}</div>
            <div style={{ fontSize: 10, color: COLORS.error, marginTop: 2 }}>Risco: {g.risk}</div>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.8" meta={SECTION_META["2.8"]} activeTab={activeTab} filters={filters}>
      {/* 2.8 Perguntas Abertas vs Fechadas */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.8 Perguntas Abertas vs. Fechadas</h3>
      <div style={mobileGridStyle}>
        <InfoBlock title="Perguntas Abertas (Gera reflexão)" icon="🔓">
          <p>Não possuem sim/não. Geram respostas ricas. Use para diagnóstico, identificação de dor e coleta de informação.</p>
          <ul style={{ paddingLeft: 16, marginTop: 6 }}>
            <li>"O que te motivou a procurar o G4 AGORA?"</li>
            <li>"Como funciona teu modelo de vendas?"</li>
            <li>"O que te impediu de resolver até hoje?"</li>
            <li>"Qual parte do comercial mais te incomoda?"</li>
          </ul>
          <p style={{ marginTop: 8, color: COLORS.gold }}><strong>Regra:</strong> Ninguém vai vender melhor pro lead do que ele mesmo. Perguntas abertas fazem ELE se vender.</p>
        </InfoBlock>
        <InfoBlock title="Perguntas Fechadas (Gera confirmação)" icon="🔒">
          <p>Respostas sim/não. Use para micro-compromissos, confirmação de dor e direcionamento.</p>
          <ul style={{ paddingLeft: 16, marginTop: 6 }}>
            <li>"Esse ciclo te impede de olhar pro crescimento, certo?"</li>
            <li>"Faz sentido resolver isso, não faz?"</li>
            <li>"É isso mesmo?"</li>
            <li>"Valeria 30 min do seu tempo?"</li>
          </ul>
          <p style={{ marginTop: 8, color: COLORS.gold }}><strong>Regra:</strong> Use estrategicamente para criar cadeia de "sins" (Cialdini: Compromisso e Consistência).</p>
        </InfoBlock>
      </div>

      </SubSection>
      <SubSection id="2.9" meta={SECTION_META["2.9"]} activeTab={activeTab} filters={filters}>
      {/* 2.9 PNL Aplicada à Call */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.9 PNL Aplicada à Call</h3>
      <InfoBlock title="Rapport em 60 Segundos (Bandler & Grinder)" icon="🧠" accent>
        <p>Calibrar velocidade/volume/energia nos primeiros 10 segundos. Usar nome + observação específica. <strong>Backtracking</strong>: repita as palavras EXATAS do lead (não parafraseie). <strong>Pacing & Leading</strong>: Pace-Pace-Pace-Lead — acompanhe 3x antes de conduzir.</p>
      </InfoBlock>

      <ExpandableCard title="Sistemas Representacionais" badge="PNL" badgeColor={COLORS.info}>
        <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7, marginBottom: 12 }}>Nos primeiros 2 minutos, detecte o sistema primário do lead e adapte sua linguagem:</p>
        <div style={mobileGridStyle}>
          {[
            { sistema: "VISUAL", detectar: "Fala rápido, tom alto. Usa: 'vejo', 'parece', 'imagine', 'claro'", adaptar: "'Me pinta o cenário', 'Como você enxerga isso?'" },
            { sistema: "AUDITIVO", detectar: "Ritmo moderado, melódico. Usa: 'soa bem', 'me diz', 'ressoa'", adaptar: "'Me conta', 'Como soa isso pra você?'" },
            { sistema: "CINESTÉSICO", detectar: "Fala devagar, tom baixo. Usa: 'sinto', 'pegar o jeito', 'não me desce'", adaptar: "'Onde range mais?', 'Como você sente isso?'" },
          ].map((s, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 }}>
              <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 13, marginBottom: 6 }}>{s.sistema}</div>
              <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 4 }}><strong style={{ color: COLORS.cream }}>Detectar:</strong> {s.detectar}</p>
              <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5 }}><strong style={{ color: COLORS.cream }}>Adaptar:</strong> {s.adaptar}</p>
            </div>
          ))}
        </div>
      </ExpandableCard>

      <ExpandableCard title="Milton Model — 6 Padrões de Linguagem" badge="PNL AVANÇADA" badgeColor="#a78bfa">
        <div style={mobileGridStyle}>
          {[
            { padrao: "Comandos Embutidos", desc: "Inserir sugestões dentro de frases maiores", ex: "\"Muitos empresários PERCEBEM que precisam de ajuda quando...\"" },
            { padrao: "Pressuposições", desc: "Assumir algo como verdade dentro da pergunta", ex: "\"QUANDO você resolver esse gargalo, como imagina a operação?\"" },
            { padrao: "Tag Questions", desc: "Perguntas retóricas que buscam concordância", ex: "\"Isso faz sentido, não faz?\"" },
            { padrao: "Duplo Vínculo (Escolha Ilusória)", desc: "Duas opções, ambas favoráveis", ex: "\"Prefere amanhã de manhã ou quinta à tarde?\"" },
            { padrao: "Leitura de Mente", desc: "Antecipar o que o lead está pensando", ex: "\"Você provavelmente tá se perguntando se vale o tempo...\"" },
            { padrao: "Causa-Efeito", desc: "Conectar uma coisa à outra logicamente", ex: "\"Quanto mais você analisa, mais percebe o tamanho do estrago.\"" },
          ].map((p, i) => (
            <div key={i} style={{ background: `${COLORS.bgCard}`, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ fontWeight: 700, color: "#a78bfa", fontSize: 12, marginBottom: 4 }}>{p.padrao}</div>
              <p style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 4 }}>{p.desc}</p>
              <p style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{p.ex}</p>
            </div>
          ))}
        </div>
      </ExpandableCard>

      <ExpandableCard title="Reframing — Reenquadramento" badge="PNL" badgeColor={COLORS.info}>
        <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p><strong style={{ color: COLORS.cream }}>Reframing de Conteúdo:</strong> Mudar o significado. "Não tenho tempo" → "Justamente porque tempo é escasso, cada minuto sem resolver custa mais."</p>
          <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.cream }}>Reframing de Contexto:</strong> Mudar o contexto onde a objeção faz sentido. "Já tenho consultoria" → "Ótimo, segunda opinião sempre fortalece."</p>
          <p style={{ marginTop: 8 }}><strong style={{ color: COLORS.error }}>Agreement Frame:</strong> NUNCA use "mas". Use <strong>"E"</strong>. "Entendo que tá sem tempo, E é justamente por isso que esses 30 min valem."</p>
        </div>
      </ExpandableCard>

      <ExpandableCard title="Meta-Modelo — Perguntas Bisturi (Bandler & Grinder)" badge="PNL CIRÚRGICA" badgeColor="#a78bfa" accent>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>O Meta-Modelo é o oposto do Milton Model: linguagem precisa que destrói generalizações, distorções e omissões. Ferramenta cirúrgica para investigação de dor real. <strong style={{ color: "#a78bfa" }}>Sempre preceda com suavizadores</strong>: "Estou curioso...", "Me ajude a entender...", "Posso perguntar...".</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 8 }}>
            {[
              { tipo: "Generalizações", quando: "Lead diz: 'soluções assim NUNCA funcionam' / 'NINGUÉM da equipe usaria'", resposta: "\"Nunca? Nem uma vez houve um caso onde algo similar entregou resultado?\" / \"Ninguém mesmo? Nem uma pessoa que poderia se beneficiar?\"" },
              { tipo: "Distorções", quando: "Lead diz: 'o preço me deixa nervoso' / 'sei que meu sócio não vai aprovar'", resposta: "\"Como ESPECIFICAMENTE o preço cria essa sensação?\" / \"Como você sabe? Já conversou com ele sobre isso?\"" },
              { tipo: "Omissões", quando: "Lead diz: 'precisamos de algo melhor' / 'as coisas não estão funcionando'", resposta: "\"Melhor comparado a quê especificamente? Melhor em que aspecto?\" / \"O que ESPECIFICAMENTE não está funcionando?\"" },
              { tipo: "Comparações vagas", quando: "Lead diz: 'é caro demais' / 'é complicado'", resposta: "\"Caro comparado a quê? Comparado ao custo de NÃO resolver?\" / \"Complicado em qual parte específica?\"" },
            ].map((m, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid #a78bfa40`, borderRadius: 10, padding: 10 }}>
                <div style={{ fontWeight: 700, color: "#a78bfa", fontSize: 12, marginBottom: 4 }}>{m.tipo}</div>
                <p style={{ fontSize: 11, color: COLORS.dim, marginBottom: 4 }}><strong style={{ color: COLORS.error }}>Quando usar:</strong> {m.quando}</p>
                <p style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>{m.resposta}</p>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>

      <ExpandableCard title="Sleight of Mouth — 5 Padrões de Reframing Avançado (Robert Dilts)" badge="REFRAMING PRO" badgeColor={COLORS.gold}>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Robert Dilts modelou os padrões de reframing de Richard Bandler. São as ferramentas mais sofisticadas para virar uma objeção sem confronto. Use após reconhecer a objeção (Ledge + Label).</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 8 }}>
            {[
              { padrao: "1. Consequência", desc: "Aponta o custo de manter a crença/inação", ex: "\"E o que vai custar continuar operando assim por mais um trimestre?\"" },
              { padrao: "2. Hierarquia de Critérios", desc: "Eleva pra um critério mais importante que a objeção", ex: "\"Entendo que preço importa. E a eficiência da sua equipe não é mais importante ainda?\"" },
              { padrao: "3. Contra-exemplo", desc: "Apresenta caso concreto que quebra a generalização", ex: "\"[Empresa similar] no seu exato setor viu 40% de melhoria. Posso compartilhar o que fizeram diferente?\"" },
              { padrao: "4. Mudar Tamanho do Frame", desc: "Recontextualiza temporal ou financeiramente", ex: "\"Em 12 meses, isso dá menos de R$57/dia. Compare com os R$X/dia que você perde HOJE.\"" },
              { padrao: "5. Aplicar a Si Mesmo", desc: "Usa a identidade do lead a favor da decisão", ex: "\"Você é o tipo de empresário que pensa antes de decidir — vejo que é. Por isso vai querer TER toda a informação. Deixa eu te apresentar pro especialista.\"" },
            ].map((p, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}30`, borderRadius: 10, padding: 10 }}>
                <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, marginBottom: 4 }}>{p.padrao}</div>
                <p style={{ fontSize: 11, color: COLORS.dim, marginBottom: 4 }}>{p.desc}</p>
                <p style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>{p.ex}</p>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.10" meta={SECTION_META["2.10"]} activeTab={activeTab} filters={filters}>
      {/* 2.10 Método Socrático Detalhado */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.10 Método Socrático na Venda</h3>
      <InfoBlock title="O SDR Socrático — Parteiro de Decisões" icon="🏛️" accent>
        <p>Sócrates nunca dava respostas. Ele fazia perguntas que levavam o interlocutor a "dar à luz" a verdade. Em vendas: <strong>você não diz ao lead que ele tem um problema. Você faz perguntas até ELE dizer "eu tenho um problema".</strong></p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { fase: "Ironia Socrática", desc: "Fingir não saber para abrir conversa com curiosidade genuína. O SDR 'não sabe' a resposta — faz o lead revelar.", ex: "\"Me explica como funciona teu modelo de vendas?\" — Você sabe que tem problemas, mas deixa ele mostrar." },
          { fase: "Maiêutica", desc: "Guiar o lead a 'dar à luz' suas próprias conclusões. Perguntas progressivas que constroem raciocínio.", ex: "\"Diante de tudo isso, o que você acredita que precisa acontecer agora?\" — ELE verbaliza a decisão." },
          { fase: "Elenchus (Refutação)", desc: "Para contorno de objeções: Reconhecer → Isolar → Revelar a contradição entre o que o lead quer e o que faz.", ex: "\"Você disse que quer crescer 30% e que não tem tempo pra resolver [causa raiz]. Essas duas coisas coexistem?\"" },
        ].map((f, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 14, marginBottom: 6 }}>{f.fase}</div>
            <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 8 }}>{f.desc}</p>
            <div style={{ background: `${COLORS.gold}08`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{f.ex}</div>
          </div>
        ))}
      </div>
      <InfoBlock title="Arquitetura de 3 Perguntas Socráticas" icon="🏗️">
        <p><strong style={{ color: COLORS.success }}>1. Abertas (conforto):</strong> "Me conta como funciona..." — gera rapport.</p>
        <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.warning }}>2. Controle (direção):</strong> "O que especificamente te trava?" — direciona.</p>
        <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.error }}>3. Confirmação (conclusão própria):</strong> "Então faz sentido dizer que...?" — ele confirma.</p>
      </InfoBlock>

      </SubSection>
      <SubSection id="2.11" meta={SECTION_META["2.11"]} activeTab={activeTab} filters={filters}>
      {/* 2.11 Challenger Sale */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.11 Challenger Sale — Teach, Tailor, Take Control</h3>
      <InfoBlock title="Pitch Challenger — Abrir Cabeça, Não Informar" icon="💡" accent>
        <p>"Pitch bom não informa. Pitch bom <strong>provoca</strong>. Não vende produto. Vende <strong>clareza</strong>. Não tenta convencer. Cria <strong>urgência</strong>." — Nathan Souza, SDR G4</p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { bloco: "1. TEACH (Insight)", desc: "Abra com um insight provocador que o lead NÃO sabia. Algo que mude a perspectiva dele.", ex: "\"A maioria dos empresários que faturam R$3M acha que o problema é vendas. Na verdade, é processo — e isso custa 15-20% do faturamento sem perceberem.\"", color: COLORS.info },
          { bloco: "2. TAILOR (Conexão com Dor)", desc: "Conecte o insight ao cenário ESPECÍFICO do lead. Use os dados que coletou.", ex: "\"No caso de vocês, com 22 pessoas e crescimento instável, isso provavelmente significa que [causa raiz] tá custando R$[valor]/mês.\"", color: COLORS.warning },
          { bloco: "3. TAKE CONTROL (CTA)", desc: "Conduza para a ação sem hesitação. Você é quem controla o próximo passo.", ex: "\"A reunião com o especialista existe exatamente pra diagnosticar isso. Tenho dois horários: [dia] ou [dia].\"", color: COLORS.success },
        ].map((b, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${b.color}40`, borderRadius: 12, padding: 16, borderTop: `3px solid ${b.color}` }}>
            <div style={{ fontWeight: 700, color: b.color, fontSize: 14, marginBottom: 6 }}>{b.bloco}</div>
            <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 8 }}>{b.desc}</p>
            <div style={{ background: `${b.color}10`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{b.ex}</div>
          </div>
        ))}
      </div>
      <InfoBlock title="3 Lógicas de Construção Argumentativa" icon="⚙️">
        <p><strong style={{ color: COLORS.error }}>Provocar:</strong> "Esforço mal alocado custa caro. Você tá investindo energia no lugar errado."</p>
        <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.warning }}>Espelhar com tensão:</strong> "Crescer no escuro é arriscado. E você tá crescendo sem processo."</p>
        <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.info }}>Inverter a lógica:</strong> "Excesso de execução sem estratégia não escala — aprisiona."</p>
        <p style={{ marginTop: 8, color: COLORS.gold }}><strong>"Pitch não fecha. Pitch destrava. E destravamento vende."</strong></p>
      </InfoBlock>

      <ExpandableCard title="5 Módulos do Playbook Challenger (Nathan Souza, SDR G4)" badge="PLAYBOOK COMPLETO" badgeColor={COLORS.gold}>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          {[
            { mod: "Módulo 1 — Arquitetura do Pitch", desc: "Estruture o pitch como provocação, não informação. Comece pelo insight que muda a perspectiva. O lead deve sair da call pensando diferente, não informado.", cor: COLORS.info },
            { mod: "Módulo 2 — Aprofundamento de Dor", desc: "Não aceite a primeira resposta. Vá fundo: 'O que acontece se não resolver?' → 'E o que isso causa no time?' → 'Quanto custa por mês?'. Cada camada amplifica a urgência.", cor: COLORS.warning },
            { mod: "Módulo 3 — Construção Argumentativa", desc: "3 lógicas: Provocar (esforço mal alocado), Espelhar com tensão (crescer sem processo), Inverter (execução sem estratégia aprisiona). Combine conforme o perfil DISC.", cor: COLORS.error },
            { mod: "Módulo 4 — Contorno de Objeções", desc: "Objeção é sinal de interesse. Use: Validar → Isolar → Reformular. 'Faz sentido. Me ajuda a entender: é o timing ou o formato que te preocupa?' Separe a objeção real do reflexo.", cor: COLORS.success },
            { mod: "Módulo 5 — Venda da Reunião", desc: "Não venda o programa. Venda a REUNIÃO: 30 min, diagnóstico personalizado, risco zero. A reunião é o produto do SDR. O closer vende o programa.", cor: COLORS.gold },
          ].map((m, i) => (
            <div key={i} style={{ background: `${m.cor}08`, borderRadius: 8, padding: 10, marginBottom: 6 }}>
              <strong style={{ color: m.cor }}>{m.mod}:</strong> <span style={{ color: COLORS.cream }}>{m.desc}</span>
            </div>
          ))}
          <p style={{ marginTop: 8, color: COLORS.gold }}><strong>Checklist Challenger (Nathan):</strong> Abri com insight? Conectei ao cenário dele? Provoquei reflexão? Controlei o próximo passo? Se algum "não" → voltar ao módulo correspondente.</p>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.12" meta={SECTION_META["2.12"]} activeTab={activeTab} filters={filters}>
      {/* 2.12 Accusation Audit + CNV */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.12 Accusation Audit e CNV</h3>
      <div style={mobileGridStyle}>
        <InfoBlock title="Accusation Audit (Voss)" icon="🎭">
          <p>Rotulagem proativa: antecipe objeções ANTES que o lead as levante. Desativa resistência antes de existir.</p>
          <div style={{ marginTop: 8 }}>
            <p style={{ fontSize: 12, color: COLORS.cream }}>"Provavelmente você tá pensando que é mais uma ligação de vendas..."</p>
            <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}>"Pode parecer que 5 minutos é muito tempo pra empresário..."</p>
            <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}>"Talvez você ache que eu tô tentando empurrar algo..."</p>
          </div>
          <p style={{ marginTop: 8, color: COLORS.gold }}>Quando você verbaliza o medo do lead, ele se sente compreendido e a guarda BAIXA.</p>
        </InfoBlock>
        <InfoBlock title="CNV — Comunicação Não-Violenta (Rosenberg)" icon="🕊️">
          <p>4 componentes para prospects irritados ou resistentes:</p>
          <div style={{ marginTop: 8 }}>
            <p><strong style={{ color: COLORS.info }}>1. Observação:</strong> "Percebo que esse assunto é delicado..."</p>
            <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.warning }}>2. Sentimento:</strong> "Imagino que deve ser frustrante lidar com isso..."</p>
            <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.success }}>3. Necessidade:</strong> "O que você precisa é de clareza sobre o próximo passo..."</p>
            <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.gold }}>4. Pedido:</strong> "Posso te fazer mais uma pergunta pra entender melhor?"</p>
          </div>
        </InfoBlock>
      </div>

      <ExpandableCard title="CNV em Ação — Decodificando Objeções por Necessidade Oculta" badge="ROSENBERG" badgeColor={COLORS.success}>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Toda objeção esconde uma necessidade não atendida. O SDR treinado em CNV identifica a necessidade e responde a ela, não ao texto literal da objeção.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 8 }}>
            {[
              { obj: "Não temos orçamento", need: "Segurança, previsibilidade", resp: "\"Restrições de orçamento são reais — parece que você precisa de confiança de que qualquer investimento se paga. E se eu mostrasse o ROI exato que [empresa similar] alcançou?\"" },
              { obj: "Estamos bem com a solução atual", need: "Estabilidade, autonomia", resp: "\"Parece que estabilidade é importante. Se houvesse uma forma de melhorar [métrica] SEM atrapalhar o que já funciona, valeria explorar?\"" },
              { obj: "Me manda por e-mail", need: "Autonomia, proteção do tempo", resp: "\"Com certeza, respeito seu tempo. Qual é a UMA coisa que faria você abrir o e-mail e pensar 'isso vale minha atenção'?\"" },
              { obj: "Cansado de vendedores", need: "Respeito, validação", resp: "\"Ouço que você teve experiências frustrantes (obs.) e parece estar cético (sent.) porque precisa proteger o tempo da equipe e garantir que mudança valha a pena (necess.). Ajudaria se eu compartilhasse um resultado específico de alguém na sua exata situação? (pedido)\"" },
              { obj: "Não é prioridade agora", need: "Controle sobre o tempo, foco", resp: "\"Faz sentido. Quando você diz 'não é prioridade', o que SERIA prioridade hoje? Pode ser que [dor identificada] esteja disputando espaço com algo maior.\"" },
            ].map((c, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.success}30`, borderRadius: 10, padding: 10 }}>
                <div style={{ fontWeight: 700, color: COLORS.error, fontSize: 12, marginBottom: 4 }}>"{c.obj}"</div>
                <p style={{ fontSize: 11, color: COLORS.gold, marginBottom: 4 }}><strong>Necessidade oculta:</strong> {c.need}</p>
                <p style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>{c.resp}</p>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.13" meta={SECTION_META["2.13"]} activeTab={activeTab} filters={filters}>
      {/* 2.13 DISC */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.13 Análise DISC (Theo Orosco)</h3>
      <InfoBlock title="DISC — Preparação Obrigatória Antes da Call" icon="🎯" accent>
        <p>Theo Orosco: "Eu nunca entro em reunião sem fazer análise DISC." Use IA com LinkedIn + Instagram do lead. <strong>2 minutos que mudam completamente a qualidade da call.</strong></p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 10 }}>
        {[
          { perfil: "D — Dominante", cor: COLORS.error, carac: "Orientado a resultados, direto, competitivo, toma decisões rápidas", abord: "Não diga o que precisa fazer. Apresente desafios e deixe ele chegar na solução. Construam juntos." },
          { perfil: "I — Influente", cor: COLORS.warning, carac: "Sociável, entusiasmado, busca pertencimento e reconhecimento", abord: "Conecte-se emocionalmente. Use histórias, entusiasmo e prova social de pares que ele admira." },
          { perfil: "S — Estável", cor: COLORS.success, carac: "Cauteloso, busca segurança, não gosta de mudanças bruscas", abord: "Dê tempo para processar. Ofereça garantias, mostre casos estáveis, reduza risco percebido." },
          { perfil: "C — Conforme", cor: COLORS.info, carac: "Analítico, detalhista, precisa de dados e lógica", abord: "Traga números, estudos de caso, ROI calculado. Não pressione — deixe ele analisar." },
        ].map((d, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${d.cor}40`, borderRadius: 12, padding: 14, borderLeft: `3px solid ${d.cor}` }}>
            <div style={{ fontWeight: 700, color: d.cor, fontSize: 14, marginBottom: 6 }}>{d.perfil}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{d.carac}</p>
            <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5 }}><strong>Abordagem:</strong> {d.abord}</p>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.14" meta={SECTION_META["2.14"]} activeTab={activeTab} filters={filters}>
      {/* 2.14 Jornada do Herói de Objeções (Theo) */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.14 Jornada do Herói de Objeções (Theo Orosco)</h3>
      <InfoBlock title="Nunca confronte a objeção diretamente" icon="🛡️" accent>
        <p>"Se você for direto, por neurociência, ele te coloca como inimigo. SEMPRE empatize." — Theo Orosco. Framework diferente do Stack de Blount — funciona especialmente para objeções profundas.</p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 10 }}>
        {[
          { fase: "1. Empatização", desc: "Valide a objeção. Mostre que já sentiu o mesmo ou que outros empresários sentem.", ex: "\"Faz total sentido pensar assim. A maioria dos empresários que converso sente o mesmo.\"", cor: COLORS.info },
          { fase: "2. Cenário", desc: "Mostre que conhece bem a situação. Descreva o cenário dele melhor do que ele descreveria.", ex: "\"O que geralmente acontece é: a rotina engole, fica sem tempo, e o problema vai crescendo.\"", cor: COLORS.warning },
          { fase: "3. Inimigo Comum", desc: "Crie um inimigo externo contra o qual vocês DOIS lutam. Tira a dinâmica de confronto.", ex: "\"O pior é desperdiçar tempo com gente que nunca tocou empresa querendo te ensinar.\"", cor: COLORS.error },
          { fase: "4. Herói", desc: "Posicione a solução como alternativa ao inimigo. Use prova social e dados concretos.", ex: "\"Aqui dentro não é assim. São empresários reais. O hotel X fez isso e faturou Y a mais.\"", cor: COLORS.success },
        ].map((f, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${f.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ background: `${f.cor}30`, color: f.cor, borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>{i + 1}</span>
              <span style={{ fontWeight: 700, color: f.cor, fontSize: 14 }}>{f.fase}</span>
            </div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{f.desc}</p>
            <div style={{ background: `${f.cor}08`, borderRadius: 6, padding: 8, fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{f.ex}</div>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.15" meta={SECTION_META["2.15"]} activeTab={activeTab} filters={filters}>
      {/* 2.15 Saídas Binárias */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.15 Saídas Binárias — Guard-Rail (Theo Orosco)</h3>
      <InfoBlock title="Sempre ofereça 2 opções controladas" icon="🔀" accent>
        <p>Nunca deixe decisão aberta. Reduza alternativas a 2 opções lógicas — ambas favoráveis. Elimina paralisia de decisão. Metáfora: "Filha, hoje tem brócolis ou couve-flor?" — ela ESCOLHE um, não recusa os dois.</p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { contexto: "Agendamento", aberta: "\"Quando você pode?\"", binaria: "\"Tenho hoje às 15h ou amanhã às 10h. Qual funciona?\"" },
          { contexto: "Produto", aberta: "\"Qual programa te interessa?\"", binaria: "\"Dado o que me contou, faz mais sentido o Sales ou o GE — e vou te explicar por quê.\"" },
          { contexto: "Follow-up", aberta: "\"Como prefere receber?\"", binaria: "\"Prefere que envie por e-mail ou WhatsApp?\"" },
          { contexto: "Decisão", aberta: "\"O que você acha?\"", binaria: "\"Faz mais sentido resolver agora ou esperar o problema crescer mais 3 meses?\"" },
        ].map((s, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 }}>
            <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, marginBottom: 6 }}>{s.contexto}</div>
            <p style={{ fontSize: 11, color: COLORS.error, marginBottom: 4 }}>Aberta: {s.aberta}</p>
            <p style={{ fontSize: 12, color: COLORS.success }}>Binária: {s.binaria}</p>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.16" meta={SECTION_META["2.16"]} activeTab={activeTab} filters={filters}>
      {/* 2.16 Os 5S das Vendas (Theo Orosco) */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.16 Os 5S das Vendas (Theo Orosco)</h3>
      <InfoBlock title="O Funil Completo — Onde Está o SEU Gargalo?" icon="🔬" accent>
        <p>A maioria das empresas acha que o problema é Atração (topo de funil). Na verdade, o gargalo está entre Segmentação e Tração. <strong>Não adianta gerar lead se não sabe qualificar.</strong></p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
        {[
          { s: "1S — Atração", desc: "Gerar leads (marketing, indicação, eventos, conteúdo). A maioria das empresas foca AQUI obsessivamente.", alerta: "Mais leads sem processo = mais desperdício", cor: COLORS.info },
          { s: "2S — Segmentação", desc: "Separar leads qualificados dos curiosos. DISC, BANT, perfil ICP. Sem segmentação, o closer perde tempo com lead frio.", alerta: "Aqui é onde o SDR EXISTE — filtro inteligente", cor: COLORS.warning },
          { s: "3S — Tração", desc: "Converter lead qualificado em reunião/oportunidade. Diagnóstico, implicação, agendamento. O CORE do trabalho do SDR.", alerta: "Se a tração falha, nada depois funciona", cor: COLORS.error },
          { s: "4S — Nutrição", desc: "Manter relacionamento com leads que não converteram agora. Follow-up estruturado, conteúdo de valor, timing.", alerta: "Lead de hoje pode ser venda de 90 dias", cor: COLORS.success },
          { s: "5S — Expansão", desc: "Upsell, cross-sell, indicação. Clientes satisfeitos geram os melhores leads (custo zero de aquisição).", alerta: "Cliente indica se sentiu transformação REAL", cor: COLORS.gold },
        ].map((s, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${s.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontWeight: 700, color: s.cor, fontSize: 13, marginBottom: 6 }}>{s.s}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{s.desc}</p>
            <div style={{ background: `${s.cor}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>Atenção: {s.alerta}</div>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="2.17" meta={SECTION_META["2.17"]} activeTab={activeTab} filters={filters}>
      {/* 2.17 Venda Contextual com IA */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.17 Venda Contextual com IA (Theo Orosco)</h3>
      <InfoBlock title="Nunca entre em reunião para 'apresentar produto'" icon="🤖" accent>
        <p>"Com IA, não é mais aceitável entrar em reunião pra apresentar um produto. Você precisa entrar com contexto sobre o mercado, sobre a empresa, sobre a pessoa." — Theo Orosco</p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        <InfoBlock title="Preparação com IA (2 min antes da call)" icon="⚡">
          <p>Use IA (ChatGPT, Claude) com LinkedIn + Instagram + site do lead para:</p>
          <div style={{ marginTop: 6 }}>
            <p style={{ fontSize: 12, color: COLORS.cream }}>1. <strong>Análise DISC</strong> — perfil comportamental (2 min)</p>
            <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 3 }}>2. <strong>Contexto da empresa</strong> — setor, tamanho, momento, desafios prováveis</p>
            <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 3 }}>3. <strong>Elogio sincero</strong> — algo específico que a empresa/pessoa faz diferente</p>
            <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 3 }}>4. <strong>Hipótese de dor</strong> — baseada no perfil e segmento</p>
          </div>
        </InfoBlock>
        <InfoBlock title="Apresentação Aplicada, Não Genérica" icon="🎯">
          <p>Exemplo: Ao falar com hotel, Theo não apresenta programa genérico. Mostra como o G4 resolveu o problema ESPECÍFICO daquele tipo de hotel.</p>
          <p style={{ marginTop: 6, color: COLORS.gold }}>"Uma pessoa com boa stack de IA = 10-20x de produtividade. Quem dominar IA na venda primeiro, ganha."</p>
        </InfoBlock>
      </div>
      </SubSection>
      <SubSection id="2.18" meta={SECTION_META["2.18"]} activeTab={activeTab} filters={filters}>
      {/* ═══════════════════════════════════════════════════ */}
      {/* 2.18 SPICED — FRAMEWORK COMPLETO E DETALHADO     */}
      {/* ═══════════════════════════════════════════════════ */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.18 SPICED — Framework Completo (Winning by Design)</h3>
      <InfoBlock title="SPICED = evolução do SPIN para vendas complexas modernas" icon="🌶️" accent>
        <p>Enquanto o SPIN foca em perguntas para levantar problemas, o SPICED cobre o <strong>ciclo completo da decisão</strong>: conectar dores, impactos e urgência à compra. <strong>Situation → Pain → Impact → Critical Event → Emotion → Decision</strong>.</p>
        <p style={{ marginTop: 6 }}><strong style={{ color: COLORS.cream }}>Diferença fundamental:</strong> SPIN diz O QUE perguntar. SPICED diz O QUE perguntar + COMO conectar ao impacto + QUANDO criar urgência + POR QUE o lead decide. É o SPIN 2.0 para o mercado onde o cliente já chega informado.</p>
        <p style={{ marginTop: 6, color: COLORS.gold }}><strong>Filosofia:</strong> "Entenda antes de vender." Nunca apresente solução antes de cobrir S-P-I-C.</p>
        <p style={{ marginTop: 6, color: COLORS.cream }}><strong>Modelo de LTV + 70 Soluções:</strong> O G4 Business possui mais de 70 soluções no portfólio. O SPICED ajuda a diagnosticar qual é a certa para cada lead, transformando o SDR em consultor que direciona — não vendedor que empurra.</p>
      </InfoBlock>
      <ExpandableCard title="POR QUE FUNCIONA — Ciência por trás de cada fase" badge="NEUROCIÊNCIA" badgeColor="#a78bfa">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 8 }}>
          {[
            { fase: "Situation (S)", ciencia: "Perguntas factuais ativam o Sistema 2 (Kahneman) — racional, analítico. Isso BAIXA a guarda emocional do lead. Ele entra no modo 'conversa', não no modo 'defesa contra vendedor'.", fonte: "Kahneman, Thinking Fast and Slow" },
            { fase: "Pain (P)", ciencia: "Palavras SENSORIAIS (ranger, travar, apertar) ativam o córtex somatossensorial — o cérebro SENTE a dor fisicamente. 'Desafio' e 'problema' são abstratos e não geram resposta emocional.", fonte: "Pesquisa em Neuroimagem, Playbook V5" },
            { fase: "Impact (I)", ciencia: "Aversão à perda (Kahneman): perdas são sentidas com 2,5x mais intensidade. Frame de 'estrago' e 'vazamento' ativam o Sistema 1 — processamento rápido e emocional. O silêncio pós-número deixa o Sistema 1 trabalhar sem interferência.", fonte: "Prospect Theory, Kahneman & Tversky" },
            { fase: "Critical Event (C)", ciencia: "Compromisso público (Cialdini): quando o lead diz 'é isso mesmo', ele se compromete publicamente com o diagnóstico. Recusar a reunião depois = inconsistência cognitiva, que o cérebro evita.", fonte: "Influence, Robert Cialdini" },
            { fase: "Emotion (E)", ciencia: "Paradoxo da compra: 95% das decisões são emocionais (Zaltman, Harvard). A maioria racionaliza depois. O lead que admira Thales/Alfredo transfere respeito ao G4 (Efeito Halo).", fonte: "Gerald Zaltman + Theo Orosco" },
            { fase: "Decision (D)", ciencia: "Efeito Dotação (Kahneman): ao aceitar o convite, o lead 'possui' a reunião. Cancelar = perder algo que já é dele. 3 micro-compromissos elevam o custo psicológico do no-show exponencialmente.", fonte: "Endowment Effect + Commitment/Consistency" },
          ].map((f, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10 }}>
              <div style={{ fontWeight: 700, color: "#a78bfa", fontSize: 12, marginBottom: 4 }}>{f.fase}</div>
              <p style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5, marginBottom: 4 }}>{f.ciencia}</p>
              <p style={{ fontSize: 10, color: COLORS.textSec, fontStyle: "italic" }}>Fonte: {f.fonte}</p>
            </div>
          ))}
        </div>
      </ExpandableCard>
      <ExpandableCard title="Inseguro vs Confiante — Comparação de Tom (V2)" badge="TOM DE VOZ" badgeColor={COLORS.warning}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[
            { inseguro: "\"Você tem algum problema?\"", confiante: "\"Vamos ver o tamanho do estrago...\"" },
            { inseguro: "\"Talvez a gente possa ajudar\"", confiante: "\"Esse diagnóstico existe exatamente pra isso\"" },
            { inseguro: "\"Quer agendar uma reunião?\"", confiante: "\"Tenho quinta 10h ou sexta 14h. Qual fica?\"" },
            { inseguro: "\"Desculpa pela ligação\"", confiante: "\"Meu papel é ser um filtro\"" },
            { inseguro: "\"Acho que pode ser interessante\"", confiante: "\"Empresários nessa situação viram resultado em semanas\"" },
            { inseguro: "\"Se você tiver interesse...\"", confiante: "\"O especialista já está preparado\"" },
          ].map((c, i) => [
            <div key={`i-${i}`} style={{ background: `${COLORS.error}08`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.error }}><strong>✘</strong> {c.inseguro}</div>,
            <div key={`c-${i}`} style={{ background: `${COLORS.success}08`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.success }}><strong>✔</strong> {c.confiante}</div>,
          ])}
        </div>
        <p style={{ marginTop: 8, fontSize: 11, color: COLORS.gold }}>Belfort: fale 20% mais devagar que o normal. Inflexão pra BAIXO no final de cada frase = certeza absoluta. Pra CIMA = incerteza, pergunta.</p>
      </ExpandableCard>

      {/* SPICED — Mapa de Tom por Fase */}
      <ExpandableCard title="Mapa de Tom e Velocidade por Fase SPICED" badge="GUIA VOCAL" badgeColor={COLORS.gold} accent>
        <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.gold}` }}>
              <th style={{ padding: "6px 8px", textAlign: "left", color: COLORS.gold }}>Fase</th>
              <th style={{ padding: "6px 8px", textAlign: "left", color: COLORS.gold }}>Velocidade</th>
              <th style={{ padding: "6px 8px", textAlign: "left", color: COLORS.gold }}>Tom</th>
              <th style={{ padding: "6px 8px", textAlign: "left", color: COLORS.gold }}>Por quê</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["S — Situation", "Média-alta", "Energético, direto, vai direto ao ponto", "Mostra que respeita o tempo dele"],
              ["P — Pain", "Média-baixa", "\"Me importo de verdade, quero saber\"", "Empatia genuína, interesse real"],
              ["I — Impact", "LENTA + pausas", "Peso, gravidade, cada palavra conta", "Silêncio = dor trabalhando no Sistema 1"],
              ["C — Critical Event", "Média", "Assertivo, fatos pesados", "Números com peso, urgência matemática"],
              ["E — Emotion", "Média (positiva)", "Virada emocional, luz no túnel", "Transição de pesado para esperançoso"],
              ["D — Decision", "Média-alta (confiante)", "Segurança sem hesitação, certeza absoluta", "Você controla a narrativa agora"],
            ].map(([fase, vel, tom, pq], i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}30` }}>
                <td style={{ padding: "5px 8px", color: COLORS.gold, fontWeight: 600 }}>{fase}</td>
                <td style={{ padding: "5px 8px", color: COLORS.cream }}>{vel}</td>
                <td style={{ padding: "5px 8px", color: COLORS.cream }}>{tom}</td>
                <td style={{ padding: "5px 8px", color: COLORS.textSec }}>{pq}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ marginTop: 10, fontSize: 11, color: COLORS.gold }}>Belfort: fale 20% mais devagar que o normal. Lentidão transmite confiança, não ansiedade. Inflexão pra BAIXO no final = certeza absoluta.</p>
      </ExpandableCard>

      {/* SPICED — As 6 Fases Detalhadas */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12 }}>
        {[
          { letra: "S", nome: "Situation", fase: "0:15–1:30", retorica: "ETHOS", desc: "Conexão rápida + entender contexto real. Mostre que sabe com quem fala (rapport inteligente). Evite small talk genérico. Explique por que vai perguntar muito.", perguntas: ["\"O que te motivou a procurar o G4 AGORA? O que mudou no cenário?\"", "\"Me explica o modelo de negócio de vocês\"", "\"Quantos sócios? Qual o papel de cada um?\"", "\"Qual o tamanho do time? Como tá a liderança?\"", "\"O crescimento tá previsível ou instável?\" (Pergunta Coringa)", "\"Os sócios sabem que você tá aqui? Você tem poder de decisão?\" (OBRIGATÓRIA)"], tecnicas: ["Espelhamento: repita últimas 2-3 palavras-chave do lead", "Sistema 2 (Kahneman): perguntas factuais baixam guarda emocional", "Nome do lead 2-3x (Carnegie)", "70/30: lead fala 70%, você 30%", "UMA pergunta por vez, depois SILÊNCIO"], criterio: "Sabe empresa, tamanho, cargo, motivação e quem decide", erros: ["Fazer small talk genérico (\"como tá o tempo?\")", "Interrogatório de checklist ao invés de conversa", "Não validar decisor — perde a call inteira depois"], cor: COLORS.info },
          { letra: "P", nome: "Pain", fase: "1:30–3:00", retorica: "LOGOS → PATHOS", desc: "Investigar dor com palavras SENSORIAIS (fricção, ranger, travar, apertar) — NUNCA abstratas (desafio, problema). Cada pergunta nasce da resposta anterior. Descer até a causa raiz com os 3 Porquês.", perguntas: ["\"Com essa estrutura que descreveu, onde a engrenagem range mais?\" (sensorial)", "\"O que especificamente te trava? Gestão, equipe, fornecedor?\" (1º Porquê)", "\"E essa necessidade de estar envolvido em tudo... qual o efeito no crescimento?\" (2º Porquê)", "\"Essa sobrecarga, se continuar 2 anos, o que acontece?\" (3º Porquê → raiz)", "\"O que você já tentou resolver e não funcionou?\""], tecnicas: ["Palavras sensoriais ativam Sistema 1: \"fricção\", \"ranger\", \"travar\"", "Espelhe ANTES de cada próxima pergunta", "Perguntas sobre CONSEQUÊNCIAS, não causas", "Sinal de STOP: quando lead mencionar DINHEIRO na resposta → vá pro Impact"], criterio: "Identificou Pain-Root envolvendo DINHEIRO, CLIENTES ou CRESCIMENTO", erros: ["Usar palavras abstratas (\"desafio\", \"dificuldade\")", "Perguntar literalmente \"por quê?\" — soa interrogatório", "Ficar na dor superficial e pular pro Impact cedo demais"], cor: COLORS.warning },
          { letra: "I", nome: "Impact", fase: "3:00–5:30", retorica: "PATHOS + LOGOS", desc: "O CORAÇÃO do SPICED. Fazer o lead SENTIR o peso — quantificar, monetizar e projetar em 3 passos. Depois expandir para outras engrenagens. A dor se torna MULTIDIMENSIONAL e impossível de ignorar.", perguntas: ["Quantificar: \"Quantos clientes/vendas perdem por mês por causa disso?\"", "Monetizar: \"Qual valor médio? Prejuízo de quanto escorrendo pelos dedos?\"", "Projetar: \"Em 12 meses = R$[valor]. É isso mesmo?\" [SILÊNCIO 3-5s]", "Pessoas: \"Se se afastasse 30 dias, time segura ou para tudo?\"", "Estratégica: \"Daqui 5 anos: empresa mais forte ou mais frágil?\" (NUCLEAR)"], tecnicas: ["Frase de entrada: \"O problema de [raiz] não costuma vir sozinho. Afeta outras áreas. Vamos ver o tamanho do estrago...\"", "\"Estrago\" = frame de perda (Kahneman)", "Valor anualizado vira ÂNCORA para toda a negociação", "SILÊNCIO de 3-5s após cada número — deixe o número trabalhar", "Máximo 2-3 engrenagens. 2-3 bem feitas > 10 superficiais"], criterio: "Lead demonstrou impacto emocional — pausa, suspiro, número revelado", erros: ["Fazer como auditoria/checklist — precisa soar conversa", "Usar todas as categorias — overload mata impacto", "Preencher o silêncio após números — interrompe processamento", "Enquadrar como \"oportunidade de ganho\" em vez de PERDA"], cor: COLORS.error },
          { letra: "C", nome: "Critical Event", fase: "5:30–6:00", retorica: "PATHOS", desc: "Duas partes: (1) Resumo com palavras DELE + buscar \"É isso mesmo\" (Voss). (2) Identificar ou CRIAR urgência temporal. Se não há evento natural, calcule perda acumulada mês a mês.", perguntas: ["Resumo: \"[Nome], você tá com vazamento de R$[valor]/ano causado por [raiz]. Isso desmotiva o time e concorrência avança. É isso mesmo?\"", "Evento natural: \"Tem algo nos próximos meses — meta, planejamento, contratação — que torna resolver mais urgente agora?\"", "Se não há: \"Cada mês que passa = R$[valor] a mais. Já passaram quantos meses assim?\"", "Maiêutica Final: \"Diante de tudo isso, o que você acredita que precisa acontecer agora?\""], tecnicas: ["Use PALAVRAS EXATAS do lead — não parafraseie", "\"É isso mesmo\" (Voss) = micro-compromisso público poderoso", "Silêncio estratégico após cálculo: \"6 meses... R$90K que ficaram pra trás. [3s]\"", "Maiêutica: ele diz \"preciso de ajuda\" = ELE se vendeu", "Cialdini: após confirmar dor + pedir solução, recusar reunião = inconsistência"], criterio: "Lead disse \"é isso mesmo\" + verbalizou que precisa agir AGORA", erros: ["Resumir com SUAS palavras em vez das dele", "Não fazer a Maiêutica Final — pular direto pro fechamento", "Declarar urgência em vez de fazer ELE sentir"], cor: "#a78bfa" },
          { letra: "E", nome: "Emotion", fase: "durante toda a call", retorica: "PATHOS", desc: "Não é uma fase separada — é uma CAMADA que permeia toda a call. Conectar a dor a emoções profundas: frustração, medo, orgulho ferido, desejo de liberdade. A compra é EMOCIONAL, justificada racionalmente.", perguntas: ["\"Começou essa empresa pra ter liberdade ou pra trabalhar mais que qualquer funcionário?\"", "\"Como se sente carregando isso sozinho?\"", "\"O que te chamou atenção no G4? Que vídeo te fez pensar nisso?\" (revela gatilho)", "\"De 1 a 10, qual o nível de prioridade desse tema pra você?\""], tecnicas: ["Efeito Halo: se admira Thales/Alfredo, transfere respeito ao G4", "4 Motivos de Compra (Stanford): (1) Reduzir custos, (2) Aumentar receita, (3) Obrigação, (4) Emoção — G4 = emoção primeiro, racionaliza depois", "Descubra origem emocional: \"O que te fez buscar o G4?\" → revela se é ganho, medo ou pertencimento", "Paradoxo: maioria racionaliza (ROI, faturamento), mas seguiu influenciador PRIMEIRO"], criterio: "Lead verbalizou emoção — frustração, medo, desejo de mudança", erros: ["Ignorar a camada emocional e ficar só no racional", "Forçar emoção artificial — precisa ser genuíno", "Não adaptar tom ao perfil DISC do lead"], cor: "#f472b6" },
          { letra: "D", nome: "Decision", fase: "6:00–7:00", retorica: "ETHOS + LOGOS", desc: "Duas partes: (A) DELIVERY — conectar diagnóstico à solução sem apresentar produto. (B) DECISION — Escolha Calibrada + 3 micro-compromissos anti no-show. A reunião é CONSEQUÊNCIA lógica, não persuasão.", perguntas: ["\"Não é apresentação do G4 — é sessão focada em montar plano pra estancar o vazamento de R$[valor]/ano.\"", "\"Tenho dois horários com especialista: [dia] às [hora] ou [dia] às [hora]. Qual fica melhor?\" [SILÊNCIO]", "MC1: \"Envio convite agora. Aceita enquanto estamos na linha?\"", "MC2: \"A pauta: como recuperar R$[valor]/mês. Faz sentido?\"", "MC3: \"Pense numa pergunta-chave sobre [causa raiz] pro especialista.\""], tecnicas: ["Escolha Calibrada (Voss): NÃO pergunte \"quer agendar?\", pergunte QUANDO", "Efeito Dotação (Kahneman): aceitar convite = \"possuir\" a reunião", "Compromisso público (Cialdini): aceitar + confirmar pauta = micro-commits", "Quem fala primeiro após oferecer horário, PERDE", "Agenda com DOR, não logística: \"Recuperar R$15K/mês\" > \"Conhecer o G4\""], criterio: "Reunião agendada + 3 micro-compromissos extraídos", erros: ["Perguntar \"quer agendar?\" (sim/não)", "Apresentar programa antes de entender dores", "Usar linguagem tentativa (\"acho\", \"talvez\") na entrega", "Agendar horários distantes — mais distante = mais no-show"], cor: COLORS.gold },
        ].map((s, i) => (
          <ExpandableCard key={i} title={`${s.letra} — ${s.nome}`} badge={s.fase} badgeColor={s.cor} accent={s.letra === "I"}>
            <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.6 }}>
              <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                <MethodBadge label={`Retórica: ${s.retorica}`} color={s.cor} />
              </div>
              <p style={{ marginBottom: 10 }}>{s.desc}</p>
              <div style={{ marginBottom: 10 }}>
                <span style={{ fontSize: 10, color: COLORS.gold, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Perguntas-chave:</span>
                {s.perguntas.map((p, j) => (
                  <div key={j} style={{ background: `${s.cor}08`, borderRadius: 6, padding: "6px 10px", marginTop: 4, fontSize: 12, color: COLORS.cream, lineHeight: 1.5 }}>{p}</div>
                ))}
              </div>
              <div style={{ marginBottom: 10 }}>
                <span style={{ fontSize: 10, color: COLORS.info, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Técnicas integradas:</span>
                {s.tecnicas.map((t, j) => (
                  <div key={j} style={{ fontSize: 11, color: COLORS.textSec, marginTop: 3, paddingLeft: 10, borderLeft: `2px solid ${COLORS.info}40` }}>{t}</div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 8 }}>
                <div style={{ background: `${COLORS.success}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.success }}><strong>Critério:</strong> {s.criterio}</div>
                <div style={{ background: `${COLORS.error}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.error }}><strong>Erros:</strong> {s.erros[0]}</div>
              </div>
              {s.erros.length > 1 && (
                <div style={{ marginTop: 6 }}>
                  {s.erros.slice(1).map((e, j) => (
                    <div key={j} style={{ fontSize: 11, color: COLORS.error, marginTop: 2, paddingLeft: 10, borderLeft: `2px solid ${COLORS.error}40` }}>✘ {e}</div>
                  ))}
                </div>
              )}
            </div>
          </ExpandableCard>
        ))}
      </div>

      {/* SPICED — Exemplo de Call Completa */}
      <ExpandableCard title="Exemplo de Call SPICED Completa (Construção Civil)" badge="SCRIPT REAL" badgeColor={COLORS.gold} accent>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          {[
            { fase: "S — Situation", cor: COLORS.info, dialogo: [
              { who: "SDR", text: "Ricardo, aqui é o Theo do G4 Business. Meu papel é ser um filtro — entender se faz sentido pro seu momento. Podemos conversar 5 minutos?" },
              { who: "Lead", text: "Pode, vamos lá." },
              { who: "SDR", text: "Quantas pessoas no time? Qual o faturamento? Como tá a liderança?" },
              { who: "Lead", text: "22 pessoas, faturamos R$3,5M. Crescimento instável, depende muito de mim." },
            ]},
            { fase: "P — Pain (3 Porquês)", cor: COLORS.warning, dialogo: [
              { who: "SDR", text: "Com 22 pessoas e essa dependência, onde a engrenagem range mais?" },
              { who: "Lead", text: "Tô preso no operacional. Não consigo sair." },
              { who: "SDR", text: "Preso no operacional... O que especificamente te trava? Gestão de obra, equipe, fornecedor?" },
              { who: "Lead", text: "Gestão de obra. Preciso estar envolvido em tudo." },
              { who: "SDR", text: "E essa necessidade de estar em tudo... qual o efeito no crescimento?" },
              { who: "Lead", text: "Empresa não cresce sem mim. Fico sobrecarregado." },
              { who: "SDR", text: "Se continuar assim por mais 2 anos, o que acontece?" },
              { who: "Lead", text: "[Pausa] Honestamente? Não aguento. Vou ficar doente ou desistir." },
            ]},
            { fase: "I — Impact (Financeira + Pessoas)", cor: COLORS.error, dialogo: [
              { who: "SDR", text: "Entendi. E esse problema de estar preso no operacional não costuma vir sozinho. Vamos ver o tamanho do estrago." },
              { who: "SDR", text: "Se conseguisse sair desse operacional, quanto a empresa poderia crescer?" },
              { who: "Lead", text: "Uns 40-50% fácil." },
              { who: "SDR", text: "Dos R$3,5M, 40% é R$1,4M/ano. Por mês: R$117K. Já passaram quantos meses nessa limitação?" },
              { who: "Lead", text: "Pelo menos 24 meses." },
              { who: "SDR", text: "24 meses... Ricardo, ficaram R$2,8M na mesa. [SILÊNCIO 5 SEGUNDOS]" },
              { who: "SDR", text: "E se se afastasse 30 dias, time segura ou para tudo?" },
              { who: "Lead", text: "Para tudo. Ninguém decide sem mim." },
            ]},
            { fase: "C — Critical Event + Maiêutica", cor: "#a78bfa", dialogo: [
              { who: "SDR", text: "Ricardo, resumindo: ciclo de apagar incêndio sem processo, R$117K/mês na mesa, empresa que não funciona sem você. É isso mesmo?" },
              { who: "Lead", text: "É isso mesmo. [Suspiro]" },
              { who: "SDR", text: "Há quanto tempo nesse ritmo?" },
              { who: "Lead", text: "Dois anos." },
              { who: "SDR", text: "Diante de tudo isso... o que você acredita que precisa acontecer agora?" },
              { who: "Lead", text: "Preciso de ajuda. Alguém que me mostre como montar isso." },
            ]},
            { fase: "D — Decision", cor: COLORS.gold, dialogo: [
              { who: "SDR", text: "Então é exatamente pra isso que existe nosso diagnóstico. Não é apresentação do G4 — é sessão focada em montar plano pra estancar esse vazamento. Tenho quinta 10h ou sexta 14h. Qual fica?" },
              { who: "Lead", text: "Quinta às 10h." },
              { who: "SDR", text: "Envio convite agora. Aceita pra mim enquanto estamos na linha? A pauta: como recuperar esses R$117K/mês. Faz sentido?" },
            ]},
          ].map((f, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: f.cor, fontSize: 13, marginBottom: 6, borderBottom: `2px solid ${f.cor}40`, paddingBottom: 4 }}>{f.fase}</div>
              {f.dialogo.map((d, j) => (
                <div key={j} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, color: d.who === "SDR" ? COLORS.gold : COLORS.cream, minWidth: 36, fontSize: 11 }}>{d.who}:</span>
                  <span style={{ fontSize: 12, color: d.who === "SDR" ? COLORS.cream : COLORS.textSec, fontStyle: d.who === "Lead" ? "italic" : "normal" }}>{d.text}</span>
                </div>
              ))}
            </div>
          ))}
          <div style={{ background: `${COLORS.gold}10`, borderRadius: 8, padding: 10, fontSize: 11, color: COLORS.gold }}>
            <strong>Resultado:</strong> Call de 6:20 min. Lead verbalizou a dor, confirmou o impacto financeiro (R$2,8M), pediu ajuda por conta própria (Maiêutica), agendou com 3 micro-compromissos. Taxa de comparecimento: altíssima.
          </div>
        </div>
      </ExpandableCard>

      {/* SPICED — 10 Erros Fatais */}
      <ExpandableCard title="10 Erros Fatais no SPICED" badge="EVITE" badgeColor={COLORS.error}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 8 }}>
          {[
            "Fazer implicação como auditoria — precisa soar conversa, não checklist",
            "Usar todas as engrenagens — 2-3 bem feitas > 10 superficiais",
            "Perguntar \"por quê?\" literalmente — soa interrogatório policial",
            "Pular direto pra dor sem entender situação — lead não engaja",
            "Não quantificar TUDO — R$, %, tempo, pessoas. Sem número = sem âncora",
            "Preencher silêncio após pausa estratégica — interrompe processamento",
            "Apresentar programa ANTES de entender dores — matar curiosidade",
            "Usar linguagem tentativa (\"acho\", \"talvez\") na entrega",
            "Perguntar \"gostou?\" no fechamento — reabrir decisão",
            "Agendar horários distantes — quanto mais longe = mais no-show",
          ].map((e, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12, color: COLORS.cream, padding: "6px 0" }}>
              <span style={{ color: COLORS.error, fontWeight: 700, minWidth: 20 }}>✘</span>
              <span>{e}</span>
            </div>
          ))}
        </div>
      </ExpandableCard>

      {/* SPICED — Anti No-Show */}
      <ExpandableCard title="Mecânica Anti No-Show — 3 Micro-Compromissos" badge="PÓS-FECHAMENTO" badgeColor={COLORS.success}>
        <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
          <InfoBlock title="Por que lead dá no-show?" icon="⚠️">
            <p>Porque a reunião foi agendada SEM PESO EMOCIONAL. Quando a pauta é "conhecer o G4", cancelar é fácil — sem perda. Quando a pauta é "montar plano pra estancar vazamento de R$180K/ano", cancelar = escolher continuar perdendo R$15K/mês.</p>
          </InfoBlock>
          <div style={mobileGridStyle}>
            {[
              { mc: "MC1 — Aceitar convite na hora", script: "\"Envio convite agora. Aceita pra mim enquanto estamos na linha?\"", psicologia: "Efeito Dotação (Kahneman): ao aceitar, ele \"possui\" a reunião. Cancelar = perder algo que já é dele. Compromisso público (Cialdini).", cor: COLORS.info },
              { mc: "MC2 — Validar pauta com dor", script: "\"A pauta: como construir plano pra recuperar R$[valor]/mês. Faz sentido?\"", psicologia: "Reancora na implicação financeira. Não é pauta genérica — é a DOR DELE como tema central. Recusar = inconsistência.", cor: COLORS.warning },
              { mc: "MC3 — Tarefa de preparação", script: "\"Pense numa pergunta-chave sobre [causa raiz] pro especialista.\"", psicologia: "Quem prepara algo = investiu mentalmente = não falta. Outro micro-compromisso que aumenta custo psicológico do cancelamento.", cor: COLORS.success },
            ].map((m, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${m.cor}40`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 700, color: m.cor, fontSize: 12, marginBottom: 4 }}>{m.mc}</div>
                <div style={{ background: `${m.cor}08`, borderRadius: 6, padding: "6px 10px", fontSize: 12, color: COLORS.cream, fontStyle: "italic", marginBottom: 6 }}>{m.script}</div>
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5 }}>{m.psicologia}</p>
              </div>
            ))}
          </div>
          <div style={{ background: `${COLORS.error}10`, borderRadius: 8, padding: 10, marginTop: 10, fontSize: 12 }}>
            <strong style={{ color: COLORS.error }}>Regra de distância:</strong> Quanto mais longe os horários oferecidos, maior o no-show. Ideal: HOJE, AMANHÃ ou DEPOIS DE AMANHÃ. Nunca mais que 3 dias.
          </div>
        </div>
      </ExpandableCard>

      {/* SPICED — Quando fechar vs Follow-up */}
      <ExpandableCard title="SPICED: Quando Fechar na Call vs Follow-Up Estruturado" badge="DECISÃO" badgeColor={COLORS.gold}>
        <div style={mobileGridStyle}>
          <InfoBlock title="Hard Close (fechar na call)" icon="🟢">
            <div style={{ marginTop: 4 }}>
              {["Decisor único (independente de sócios)", "Lead é dono solo", "Todos os sócios presentes na call", "Lead já falou com G4 antes", "Alta consciência de dor + urgência real", "Tom emocional forte: frustração, ansiedade, medo"].map((s, i) => (
                <p key={i} style={{ fontSize: 11, color: COLORS.cream, marginBottom: 2 }}>• {s}</p>
              ))}
            </div>
            <p style={{ marginTop: 6, color: COLORS.success, fontWeight: 600, fontSize: 11 }}>Decisor único + Dor clara + Urgência real + Engajamento = Hard close sem medo</p>
          </InfoBlock>
          <InfoBlock title="Follow-Up Estruturado" icon="🟡">
            <div style={{ marginTop: 4 }}>
              {["Big Deals (precisam mais tempo + FUP dedicado)", "Múltiplos sócios ausentes", "Community Sales (entrega maior = decisão mais longa)", "Call com FDD (filho do dono)", "Lead em fase de pesquisa (curioso, quer conhecer)"].map((s, i) => (
                <p key={i} style={{ fontSize: 11, color: COLORS.cream, marginBottom: 2 }}>• {s}</p>
              ))}
            </div>
            <p style={{ marginTop: 6, color: COLORS.warning, fontWeight: 600, fontSize: 11 }}>Ticket alto + Múltiplos decisores + Processo burocrático = FUP estruturado com next step travado</p>
          </InfoBlock>
        </div>
        <p style={{ fontSize: 12, color: COLORS.error, marginTop: 8 }}><strong>Regra crítica:</strong> NUNCA termine sem próximo passo concreto. "Vou pensar" sem data = lead perdido.</p>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.18b" meta={SECTION_META["2.18b"]} activeTab={activeTab} filters={filters}>
      {/* 2.18b 5 Engrenagens de Implicação */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.18b As 5 Engrenagens de Implicação (SPICED-I)</h3>
      <InfoBlock title="Toda empresa opera com 5 engrenagens internas (ou 7 na versão expandida). Quando uma trava, contamina as outras." icon="⚙️" accent>
        <p><strong>Regra de ouro:</strong> Financeira SEMPRE primeiro (quantificar → monetizar → projetar = ÂNCORA). Depois escolha 1-2 extras que conectam à causa raiz. <strong>2-3 bem feitas > 10 superficiais.</strong></p>
        <p style={{ marginTop: 6 }}><strong style={{ color: COLORS.cream }}>Exemplo em 90 segundos:</strong> "Quantos clientes perdem/mês?" → 5 · "Valor médio?" → R$15K/mês · "12 meses = R$180K. É isso?" → ÂNCORA · "Time tá como?" → Desmotivado · "Concorrentes?" → Ganhando mercado</p>
        <p style={{ marginTop: 6 }}><strong style={{ color: COLORS.warning }}>Versão Expandida (V2 — 7 tipos):</strong> O Playbook V2 separa Mercado/Concorrência e Perpetuidade/Legado como dimensões independentes das 5 engrenagens base, totalizando 7 dimensões de impacto para calls com leads mais sofisticados.</p>
      </InfoBlock>
      <ExpandableCard title="MAPA DE USO — Causa Raiz → Engrenagens Recomendadas" badge="DIAGNÓSTICO" badgeColor={COLORS.info}>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.6 }}>
          <p style={{ marginBottom: 8 }}>Identifique a causa raiz e escolha as engrenagens mais poderosas para aquele cenário:</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 6 }}>
            {[
              { raiz: "Preso no operacional", engs: "Financeira + Pessoas + Estratégica", porque: "Monetize o tempo perdido, mostre impacto no time e questione perpetuidade" },
              { raiz: "Vendas instáveis / sem processo", engs: "Financeira + Aquisição + Operacional", porque: "Calcule vazamento, mostre CAC desperdiçado, exponha processos obsoletos" },
              { raiz: "Time desmotivado / rotatividade", engs: "Financeira + Pessoas + Pessoal", porque: "Custo de turnover, impacto na energia do líder, propósito perdido" },
              { raiz: "Crescimento travado / teto", engs: "Financeira + Estratégica + Mercado", porque: "Oportunidade perdida, concorrentes avançando, perpetuidade em risco" },
              { raiz: "Falta de governança / decisão sozinho", engs: "Pessoas + Estratégica + Perpetuidade", porque: "Time sem autonomia, empresa depende de uma pessoa, fragilidade estrutural" },
            ].map((m, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10 }}>
                <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, marginBottom: 4 }}>{m.raiz}</div>
                <div style={{ fontSize: 11, color: COLORS.info, marginBottom: 4 }}>→ {m.engs}</div>
                <p style={{ fontSize: 11, color: COLORS.textSec }}>{m.porque}</p>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10 }}>
        {[
          { eng: "1. Financeira 💰", obrig: "OBRIGATÓRIA — SEMPRE", retorica: "Logos", steps: ["Quantificar: \"Quantos [clientes/vendas] perdem por mês?\"", "Monetizar: \"Qual valor médio? Quanto escorre pelos dedos?\"", "Projetar: \"Em 12 meses = R$[valor]. É isso mesmo?\" [SILÊNCIO 3-5s]", "\"Vamos colocar número nisso, só pra entender o tamanho do estrago.\""], nota: "O valor anualizado vira ÂNCORA para toda a negociação. Faça DEVAGAR — deixe o número trabalhar.", cor: COLORS.error },
          { eng: "2. Pessoas 👥", obrig: "Quando dor envolve vendas/metas/caos", retorica: "Pathos", steps: ["\"Se se afastasse 30 dias, time segura ou para tudo?\"", "\"Qual efeito na energia do time? Tão frustrados?\"", "\"Perdeu funcionário bom por causa disso?\"", "\"Quantas horas a mais POR SEMANA apagando incêndio? O que deixa de fazer?\""], nota: "Impacto pessoal no líder é devastador — gera exaustão percebida + medo de colapso.", cor: COLORS.warning },
          { eng: "3. Aquisição 📈", obrig: "Quando dor envolve churn/margem/demanda", retorica: "Logos + Pathos", steps: ["\"Quanto investem em marketing pra trazer cliente?\"", "\"Que sensação de ver esse investimento indo pro lixo?\"", "\"Cliente insatisfeito fala pra quantas pessoas?\"", "\"Isso te impede de abrir novos canais?\""], nota: "CAC desperdiçado é uma das dores mais concretas e mensuráveis.", cor: COLORS.info },
          { eng: "4. Operacional ⚙️", obrig: "Quando dor envolve tempo/crescimento caótico", retorica: "Pathos", steps: ["\"Processos foram feitos pro tamanho de 2 anos atrás ou de daqui a 2?\"", "\"Cliente sente essa desorganização?\"", "\"Qual impacto na qualidade final?\"", "\"Ferramentas ajudam ou pioram?\""], nota: "Processo desatualizado = empresa que cresceu mas a estrutura não acompanhou.", cor: COLORS.success },
          { eng: "5. Estratégica 🎯", obrig: "Para elevar de tático a estratégico", retorica: "Pathos + Logos", steps: ["\"Concorrentes tão fazendo o quê enquanto vocês lidam com isso?\"", "\"Quanto tempo sobra pra pensar em inovação?\"", "\"Daqui 5 anos: empresa mais forte ou mais frágil?\" (NUCLEAR)", "\"Tá construindo empresa ou emprego sofisticado?\""], nota: "A pergunta de perpetuidade questiona a razão de existir da empresa. É a mais poderosa.", cor: COLORS.gold },
        ].map((e, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${e.cor}40`, borderRadius: 12, padding: 14, minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: e.cor, fontSize: 13, marginBottom: 2 }}>{e.eng}</div>
            <div style={{ display: "flex", gap: 6, marginBottom: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 9, color: i === 0 ? COLORS.error : COLORS.textSec, fontWeight: 600, textTransform: "uppercase" }}>{e.obrig}</span>
              <MethodBadge label={e.retorica} color={e.cor} />
            </div>
            {e.steps.map((s, j) => (
              <div key={j} style={{ background: `${e.cor}08`, borderRadius: 6, padding: "6px 10px", marginBottom: 4, fontSize: 11, color: COLORS.cream, lineHeight: 1.4 }}>{s}</div>
            ))}
            <p style={{ fontSize: 10, color: COLORS.textSec, marginTop: 6, fontStyle: "italic" }}>{e.nota}</p>
          </div>
        ))}
      </div>

      <ExpandableCard title="TÉCNICAS POR TIPO DE IMPLICAÇÃO — Multiplicadores de Impacto" badge="ARSENAL" badgeColor={COLORS.error} accent>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Cada tipo de implicação tem uma técnica psicológica específica que multiplica o impacto. Combine implicação + técnica para resultado máximo:</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 8 }}>
            {[
              { tipo: "1. Financeira", tecnica: "Ancoragem (Kahneman)", como: "SEMPRE mencione o custo do problema PRIMEIRO, depois o investimento. \"Empresas do seu porte perdem R$300-500K/ano com isso. O programa custa fração disso.\" O cérebro compara solução com perda, não com zero.", cor: COLORS.error },
              { tipo: "2. Pessoas", tecnica: "Heurística da Disponibilidade (Kahneman)", como: "Torne a consequência VÍVIDA e RECENTE: \"Semana passada uma empresa do seu setor descobriu que perdeu o melhor closer porque ele estava esgotado com [problema].\" Imagem concreta > estatística.", cor: COLORS.warning },
              { tipo: "3. Aquisição/Vendas", tecnica: "Loss Framing + Prova Social", como: "\"Cada lead que cai entre as frestas é receita que você nunca vai recuperar. A maioria dos donos que converso tá deixando 30-40% do pipeline escorrer por falta de [solução].\"", cor: COLORS.info },
              { tipo: "4. Operacional", tecnica: "Rational Drowning (Challenger) + Contraste", como: "Afogue em dados: \"Processo atual: 12% de erro × R$Y por correção × Z transações/mês = R$W desperdiçados.\" Depois contraste: \"Empresas similares reduziram pra 0,3% de erro.\"", cor: COLORS.success },
              { tipo: "5. Estratégica", tecnica: "Reframe do Challenger", como: "Apresente insight surpreendente: \"O que talvez te surpreenda é que a maioria foca em [coisa óbvia], mas o custo real vem de [ângulo inesperado].\" Quebra a visão atual do lead.", cor: COLORS.gold },
              { tipo: "6. Mercado", tecnica: "Dissonância Cognitiva (Festinger)", como: "Crie tensão entre crença ('estamos bem') e realidade ('concorrentes já automatizaram'): \"Enquanto sua equipe lida com isso manualmente, seus concorrentes já estão escalando. A distância aumenta a cada trimestre.\"", cor: "#f472b6" },
              { tipo: "7. Perpetuidade", tecnica: "Loss Aversion + Efeito Zeigarnik", como: "Combine projeção temporal com loop aberto: \"Isso não é custo único — se acumula. Em 12 meses, o custo total de não agir é 10x o que você vê hoje. Se nada mudar nos próximos 6 meses, como fica?\" [SILÊNCIO]", cor: "#a78bfa" },
            ].map((t, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${t.cor}40`, borderRadius: 10, padding: 10 }}>
                <div style={{ fontWeight: 700, color: t.cor, fontSize: 13, marginBottom: 2 }}>{t.tipo}</div>
                <div style={{ fontSize: 11, color: COLORS.gold, marginBottom: 4, fontWeight: 600 }}>{t.tecnica}</div>
                <p style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5 }}>{t.como}</p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8, background: `${COLORS.gold}10`, borderRadius: 8, padding: 10, fontSize: 11, color: COLORS.cream }}>
            <strong style={{ color: COLORS.gold }}>"That's right" de Voss:</strong> Após as implicações, busque o momento em que o lead diz "É EXATAMENTE isso!". Esse é o ponto de virada — ele se sente totalmente compreendido e abre-se para a solução. Resuma a dor com as palavras DELE até obter esse "é exatamente isso".
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="2.19" meta={SECTION_META["2.19"]} activeTab={activeTab} filters={filters}>
      {/* 2.19 Técnica de Reescalonamento */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.19 Reescalonamento de Problema</h3>
      <InfoBlock title="Mude o frame de tamanho para tornar o custo negligível vs. a perda real" icon="🔄" accent>
        <p>Quando o lead resiste ao investimento de tempo ou dinheiro, <strong>reescale o problema</strong>: divida o custo em dias e compare com a perda diária que ele já tem.</p>
        <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 8 }}>
          <div style={{ background: `${COLORS.error}10`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.cream }}>
            <strong style={{ color: COLORS.error }}>Perda diária:</strong> "R$15K/mês ÷ 30 = R$500/dia que escorre. Cada dia sem resolver = R$500 a menos."
          </div>
          <div style={{ background: `${COLORS.success}10`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.cream }}>
            <strong style={{ color: COLORS.success }}>Investimento diário:</strong> "Em 12 meses, dá menos de R$50/dia. Compare com os R$500/dia que perde."
          </div>
        </div>
        <p style={{ marginTop: 8, color: COLORS.gold }}><strong>Princípio:</strong> Mudar o frame de "investimento alto" para "custo negligível comparado ao que já perde". Brian Tracy: Feel-Felt-Found — valide, normalize, reframe com dados.</p>
      </InfoBlock>

      </SubSection>
      <SubSection id="2.20" meta={SECTION_META["2.20"]} activeTab={activeTab} filters={filters}>
      {/* 2.20 Straight Line System (Belfort) Detalhado */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>2.20 Straight Line System (Belfort) — Detalhado</h3>
      <InfoBlock title="Os 3 'Tens' — a base de toda persuasão" icon="📏" accent>
        <p>Jordan Belfort: toda decisão de compra depende de 3 certezas no nível 10/10. Se qualquer uma estiver baixa, o lead não avança:</p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { ten: "Ten 1 — Produto", desc: "O lead acredita que a solução resolve o problema DELE? Se não, a implicação foi fraca. Reconstrua valor conectando à causa raiz.", acao: "\"O diagnóstico com especialista existe exatamente pra resolver [causa raiz que ele verbalizou].\"", cor: COLORS.info },
          { ten: "Ten 2 — Você", desc: "O lead confia em VOCÊ como guia? Se não, o Ethos falhou. Reconstrua credibilidade com dados e postura.", acao: "\"Conversei com 50+ empresários do seu setor este mês. A maioria enfrenta exatamente isso.\"", cor: COLORS.warning },
          { ten: "Ten 3 — Empresa (G4)", desc: "O lead confia no G4 como instituição? Se não, use prova social e nomes de alunos do segmento dele.", acao: "\"A [empresa similar] passou pelo mesmo e faturou X% a mais em 6 meses.\"", cor: COLORS.success },
        ].map((t, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${t.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontWeight: 700, color: t.cor, fontSize: 14, marginBottom: 6 }}>{t.ten}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{t.desc}</p>
            <div style={{ background: `${t.cor}10`, borderRadius: 6, padding: 8, fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{t.acao}</div>
          </div>
        ))}
      </div>
      <InfoBlock title="Quando objeção surge: identifique qual 'Ten' está baixo" icon="🎯">
        <p>Após objeção, pergunte: <strong>"Entendo. O que especificamente te faria sentir confortável pra dar esse passo?"</strong> A resposta revela qual Ten está baixo — produto, você ou empresa. Reconstrua esse Ten específico e re-feche.</p>
      </InfoBlock>
      </SubSection>
      </div>
      <SectionSidebar sectionId="tecnicas" activeTab={activeTab} filters={filters} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION 3: REFERÊNCIAS E CASES
// ═══════════════════════════════════════════════════════════════

function SectionReferencias() {
  const { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters } = useSectionFilters();
  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle sub="Biblioteca de conhecimento que fundamenta cada técnica. Metodologias, princípios universais, pilares de avaliação e conexões entre frameworks.">Referências e Cases</SectionTitle>
      <Breadcrumb section="referencias" tab={activeTab} sectionLabel="Referências" />
      <button onClick={() => setShowFilters(!showFilters)} style={{ ...btnStyle, fontSize: 11, padding: "5px 12px", background: showFilters ? COLORS.goldDim : "transparent", color: showFilters ? COLORS.gold : COLORS.textSec, border: `1px solid ${showFilters ? COLORS.gold + "40" : COLORS.border}`, marginBottom: 12 }}>
        {showFilters ? "Ocultar filtros" : "Filtrar conteúdo"}
      </button>
      {showFilters && <FilterBar sectionId="referencias" filters={filters} setFilters={setFilters} />}
      <SubTabs tabs={SECTION_TABS.referencias} activeTab={activeTab} setActiveTab={setActiveTab} />

      <SubSection id="3.1" meta={SECTION_META["3.1"]} activeTab={activeTab} filters={filters}>
      {/* 3.1 Biblioteca */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16 }}>3.1 Biblioteca de Metodologias</h3>
      <div style={mobileGridStyle}>
        {[
          { name: "SPIN Selling", author: "Neil Rackham", pri: "Essencial", concept: "Quatro tipos de perguntas (Situação, Problema, Implicação, Necessidade) que conduzem o prospect a reconhecer o problema e sua urgência por conta própria. Baseado em 35.000 calls analisadas — a maior pesquisa em vendas já feita.", apply: "Estrutura base das fases 2–6 da call. Especialmente a Implicação — fase mais importante. Diferença fundamental: SPIN pergunta, SPICED pergunta + conecta impacto + cria urgência + entende decisão." },
          { name: "Objeções", author: "Jeb Blount", pri: "Essencial", concept: "4 categorias: Prospecção (Ledge→Disrupt→Ask), Red Herrings (PAIS), Micro-Compromissos (Value→Explain→Ask), Compra (5-Step Turnaround: Relate→Isolate→Clarify→Minimize→Ask). Tese central: quem tem maior controle emocional vence. O Ledge dá o 'Magic Quarter Second' para recuperar o frame. Score SDR: 9.1/10.", apply: "Arsenal de contorno em qualquer momento da call. Stack de 6 camadas. BASIC: Buyers, Amplifiers, Seekers, Influencers, Coaches para mapear stakeholders." },
          { name: "Fanatical Prospecting", author: "Jeb Blount", pri: "Essencial", concept: "5-Step Telephone Framework (nome→identifique→razão→because-bridge→ask). Regra dos 30 Dias: prospecção de hoje paga em 90 dias. 7 mindsets do prospector fanático. RBO Turnaround para brush-offs. Golden Hours para time-blocking. Score SDR: 9.3/10 — o livro #1.", apply: "Mentalidade de volume. A frase de abertura segue o 5-Step. Voicemail de 30 segundos = WhatsApp voice. Peça a reunião pelo menos 3x por call." },
          { name: "Never Split the Difference", author: "Chris Voss", pri: "Essencial", concept: "9 técnicas: Mirroring (últimas 1-3 palavras), Labeling ('Parece que...'), Calibrated Questions (How/What), 'That's Right' (momento breakthrough), No-Oriented ('Is now a bad time?'), 3 Voice Types (FM DJ/Playful/Assertive), Accusation Audit, Rule of Three (3 concordâncias = compromisso real). Score SDR: 8.5/10.", apply: "Espelhamento na Situação, Labels na Urgência, Escolha Calibrada no Fechamento. Tom Late-Night FM DJ na escavação. E-mail reengajamento: 'Você desistiu desse projeto?'" },
          { name: "Building a StoryBrand", author: "Donald Miller", pri: "Essencial", concept: "O cliente é o herói, a empresa é o guia. Confusão mata conversão. Clareza na comunicação.", apply: "Lead = herói, SDR = guia, reunião = plano. Nunca se posicione como protagonista." },
          { name: "Armas da Persuasão", author: "Robert Cialdini", pri: "Essencial", concept: "7 princípios: Reciprocidade, Compromisso, Prova Social, Autoridade, Afinidade, Escassez, Unidade.", apply: "Unidade na abertura, Compromisso em micro-compromissos, Escassez no fechamento." },
          { name: "The Challenger Sale", author: "Dixon & Adamson", pri: "Recomendado", concept: "Os melhores vendedores ENSINAM, ADAPTAM e CONTROLAM. Teach-Tailor-Take Control.", apply: "Abertura com insight provocador (Warmer). Pitch que abre cabeça, não que informa." },
          { name: "Gap Selling", author: "Keenan", pri: "Recomendado", concept: "Metodologia problem-centric: mede o GAP entre Current State (problemas, root causes, business impact) e Future State (desired outcomes). O gap É o valor. Maior gap = maior urgência = maior willingness to pay. Problem Identification Chart para mapear. Score SDR: 7.8/10.", apply: "Implicação amplifica o gap. Necessidade mostra o estado futuro possível. Ideal para leads analíticos (DISC-C) que precisam visualizar a distância entre onde estão e onde querem chegar." },
          { name: "Pitch Anything", author: "Oren Klaff", pri: "Recomendado", concept: "Frame do Prêmio — quem controla o frame controla a conversa. Crocodile Brain Theory.", apply: "Abertura: \"Eu sou o filtro, não o vendedor.\" Posicionamento de avaliador, não de suplicante." },
          { name: "Way of the Wolf", author: "Jordan Belfort", pri: "Recomendado", concept: "Regra dos 4 segundos. 10 padrões de tonalidade. Straight Line System. Tonalidade de Certeza Absoluta.", apply: "Tom de voz em cada fase. Inflexão para baixo = certeza. Fechamento com certeza absoluta." },
          { name: "Rápido e Devagar", author: "Daniel Kahneman", pri: "Recomendado", concept: "Sistema 1 (rápido, emocional, automático) e Sistema 2 (lento, racional, deliberado). Teoria da Perspectiva: perdas doem 2,5x mais que ganhos equivalentes. Efeito Dotação: pessoas valorizam mais o que já possuem. Peak-End Rule: experiências são julgadas pelo pico emocional + final. Ancoragem: primeiro número apresentado vira referência.", apply: "Situação ativa Sistema 2 (guarda baixa). Implicação ativa Sistema 1 via aversão à perda. Enquadre TUDO como perda. Peak = Implicação, End = Fechamento esperançoso. O valor anualizado vira ÂNCORA." },
          { name: "Socratic Selling", author: "Kevin Daley", pri: "Complementar", concept: "Maiêutica: guiar o prospect a \"dar à luz\" suas próprias conclusões. Ironia socrática: perguntar fingindo não saber.", apply: "Maiêutica Final na Urgência. Perguntas que fazem ELE concluir que precisa agir." },
          { name: "Comunicação Não-Violenta", author: "Marshall Rosenberg", pri: "Complementar", concept: "4 componentes: Observação → Sentimento → Necessidade → Pedido. Transforma objeções em conexão.", apply: "Prospects irritados ou resistentes. Stack de objeções camada CNV." },
          { name: "Retórica", author: "Aristóteles", pri: "Essencial", concept: "Toda persuasão eficaz opera em 3 dimensões: Ethos (credibilidade), Pathos (emoção), Logos (lógica).", apply: "Arquitetura da call inteira. Ethos→Abertura, Pathos→Implicação, Logos→Fechamento." },
          { name: "Como Fazer Amigos", author: "Dale Carnegie", pri: "Recomendado", concept: "Escuta ativa, interesse genuíno, usar o nome, não enfatizar que está errado, conversar sobre o interesse da pessoa.", apply: "Base do rapport. Princípios de conexão humana em toda a call." },
          { name: "SPICED", author: "Winning by Design (adaptação G4)", pri: "Essencial", concept: "Original 5 letras: Situation, Pain, Impact, Critical Event, Decision Criteria. Adaptação G4 (6 letras) adiciona Emotion e renomeia D→Delivery. Evolução do SPIN para vendas complexas modernas.", apply: "Estrutura paralela ao SPIN. Impact = Implicação. Critical Event = Urgência. Emotion = ponte emocional (G4). Delivery = fechamento firme com NUNCA afirme, SEMPRE pergunte." },
          { name: "PNL (Programação Neurolinguística)", author: "Bandler & Grinder", pri: "Recomendado", concept: "Rapport em 60s, sistemas representacionais (VAC), Milton Model, Meta-Model, Pacing & Leading, Reframing.", apply: "Detecção de sistema representacional na Situação. Milton Model na Implicação. Agreement Frame em objeções." },
          { name: "Apaixone-se pelo Problema", author: "Uri Levine (Waze)", pri: "Recomendado", concept: "Empresas que começam pelo problema são infinitamente mais persuasivas que as que começam pela solução.", apply: "Em NENHUM momento explique o que o G4 faz. A call inteira é sobre o PROBLEMA do lead." },
          { name: "A Arte de Ter Razão", author: "Schopenhauer", pri: "Complementar", concept: "38 estratagemas dialéticos. 4 aplicáveis: ocultar conclusão (#4), usar crenças do oponente (#5), retorsio argumenti (#26), trabalhar motivo não intelecto (#35).", apply: "Retorsio (#26) no contorno de objeções. Estratagema #35: implicação trabalha o MOTIVO (emoção), não o intelecto." },
          { name: "G4 Sales — Theo Orosco", author: "Theo Orosco (Exact Sales)", pri: "Essencial", concept: "Sales Engagement, 5S das Vendas, Jornada do Herói de Objeções, Saídas Binárias, Road Map to Close, DISC, 4 Motivos de Compra, Trusted Advisor, Efeito Halo.", apply: "Jornada do Herói para objeções profundas. Saídas Binárias em todo momento. DISC antes de cada call. 5 Passos do Agendamento." },
          { name: "TED Talks", author: "Chris Anderson", pri: "Complementar", concept: "Guerra dos 10 segundos + Guerra de 1 minuto. 4 aberturas: dose de drama, pergunta provocativa, dado compelling, teaser.", apply: "Abertura: ganhar a guerra dos 10 segundos com energia + dado específico." },
        ].map((m, i) => (
          <ExpandableCard key={i} title={m.name} badge={m.pri} badgeColor={m.pri === "Essencial" ? COLORS.error : m.pri === "Recomendado" ? COLORS.warning : COLORS.info}>
            <p style={{ fontSize: 12, color: COLORS.gold, marginBottom: 6 }}>{m.author}</p>
            <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 8 }}><strong style={{ color: COLORS.cream }}>Conceito:</strong> {m.concept}</p>
            <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.6 }}><strong style={{ color: COLORS.cream }}>Aplicação G4:</strong> {m.apply}</p>
          </ExpandableCard>
        ))}
      </div>

      </SubSection>
      <SubSection id="3.2" meta={SECTION_META["3.2"]} activeTab={activeTab} filters={filters}>
      {/* 3.2 Princípios-Raiz */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>3.2 Princípios Universais de Vendas</h3>
      {[
        { text: "O lead falando a dor é 70x mais poderoso do que o SDR explicando o problema.", source: "Treinamento Interno G4 + Maiêutica Socrática", why: "Decisões próprias não se cancelam. Quando ELE verbaliza, assume ownership." },
        { text: "Confusão mata conversão.", source: "StoryBrand — Donald Miller", why: "Se o lead não entende o que está sendo oferecido em 5 segundos, ele desliga." },
        { text: "Objeção não é rejeição — é um pedido de mais informação.", source: "Objeções — Jeb Blount", why: "A maioria dos SDRs foge da objeção. Elite contorna até 3-4 nãos." },
        { text: "O lead é o herói, o SDR é o guia.", source: "StoryBrand — Donald Miller", why: "Quando o SDR se posiciona como herói, compete com o lead. Quando é guia, serve ao lead." },
        { text: "Diagnóstico verdadeiro é mais poderoso que checklist.", source: "Treinamento Interno G4", why: "Perguntas geradas pelo contexto > perguntas de uma lista. Cada pergunta nasce da resposta anterior." },
        { text: "Ninguém vai vender melhor para o lead do que ele mesmo.", source: "Princípio de perguntas abertas + Sócrates", why: "Perguntas abertas fazem o lead se vender sozinho. Ninguém objeta o que disse com as próprias palavras." },
        { text: "Perdas são sentidas com 2,5x mais intensidade que ganhos equivalentes.", source: "Teoria da Perspectiva — Kahneman", why: "Enquadre TUDO como perda: vazamento, estrago, dinheiro na mesa. Nunca como ganho futuro." },
        { text: "A pessoa com maior controle emocional vence a conversa.", source: "Objeções — Jeb Blount", why: "O Ledge te dá o 'Magic Quarter Second' pra recuperar o frame após qualquer objeção." },
      ].map((p, i) => (
        <div key={i} style={{ borderLeft: `3px solid ${COLORS.gold}`, paddingLeft: 16, marginBottom: 16 }}>
          <p style={{ fontSize: 14, color: COLORS.cream, fontWeight: 600, lineHeight: 1.6 }}>"{p.text}"</p>
          <p style={{ fontSize: 11, color: COLORS.gold, marginTop: 4 }}>— {p.source}</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginTop: 4 }}>Por que funciona: {p.why}</p>
        </div>
      ))}

      </SubSection>
      <SubSection id="3.3" meta={SECTION_META["3.3"]} activeTab={activeTab} filters={filters}>
      {/* 3.3 Pilares de Avaliação */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>3.3 Pilares de Avaliação de Call</h3>
      {[
        { name: "IMPLICAÇÃO", pri: 1, desc: "Timing, profundidade, variedade (abertas vs fechadas), urgência gerada. Usou silêncio após implicações? Lead SENTIU o peso ou só ouviu?" },
        { name: "SITUAÇÃO", pri: 2, desc: "Qualidade do diagnóstico. Coletou os 8 critérios naturalmente? Perguntas geraram informação útil ou foram vazias?" },
        { name: "ABERTURA", pri: 3, desc: "Quebra de gelo, contexto, autoridade inicial (Ethos). Ganhou o direito de continuar em 15-30 segundos?" },
        { name: "IDENTIFICAÇÃO DE DESAFIOS", pri: 4, desc: "Técnica dos 3 Porquês. Chegou na causa raiz ou ficou na superfície? Os porquês foram disfarçados ou literais?" },
        { name: "FECHAMENTO", pri: 5, desc: "Vendeu a reunião. Criou necessidade de agenda. Usou Escolha Calibrada? Extraiu os 3 micro-compromissos?" },
        { name: "TOM DE VOZ", pri: 6, desc: "Velocidade variada por fase, pausas estratégicas, energia. Variou entonação ou foi monotônico?" },
        { name: "CONFIANÇA NA VOZ", pri: 7, desc: "Ausência de hesitação, postura vocal, Ethos. Soa como especialista ou como vendedor inseguro?" },
        { name: "IMPROVISAÇÃO", pri: 8, desc: "Capacidade de adaptar o roteiro em tempo real. Quando o lead saiu do script, você acompanhou?" },
        { name: "ENERGIA E NATURALIDADE", pri: 9, desc: "Soa como conversa entre dois empresários, não como script lido. Há sorriso na voz?" },
        { name: "DESENVOLVIMENTO", pri: 10, desc: "Progressão lógica da call. Não pulou etapas? Cada fase alimentou a próxima?" },
      ].map((p, i) => (
        <PillarCard key={i} name={p.name} priority={p.pri} description={p.desc} score={p.pri === 1 ? 0 : undefined} />
      ))}

      </SubSection>
      <SubSection id="3.4" meta={SECTION_META["3.4"]} activeTab={activeTab} filters={filters}>
      {/* 3.4 Psicologia Avançada de Vendas */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>3.4 Psicologia Avançada de Vendas</h3>
      <InfoBlock title="Vieses cognitivos que operam nas suas calls — use com ética" icon="🧠" accent>
        <p>Todo SDR de elite entende os mecanismos psicológicos por trás de cada técnica. Não para manipular — para <strong>comunicar melhor</strong>.</p>
        <p style={{ marginTop: 6 }}><strong style={{ color: COLORS.gold }}>Critérios de Avanço (Playbook V5):</strong> Cada fase da call tem um "Critério de Avanço" — um sinal psicológico que indica que o lead processou o suficiente para avançar. Sem esse sinal, NÃO avance. Forçar o avanço queima a oportunidade.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 6, marginTop: 8 }}>
          {[
            { fase: "Abertura → Situação", criterio: "Lead deu permissão verbal para continuar ('pode falar', 'vamos lá')" },
            { fase: "Situação → Escavação", criterio: "Coletou 6+ dos 8 critérios e entendeu motivação real" },
            { fase: "Escavação → Implicação", criterio: "Lead confirmou causa raiz quando você verbalizou de volta" },
            { fase: "Implicação → Urgência", criterio: "Lead demonstrou impacto emocional: pausa, suspiro, número concreto" },
            { fase: "Urgência → Necessidade", criterio: "Lead disse 'é isso mesmo' + verbalizou que precisa agir AGORA" },
            { fase: "Necessidade → Fechamento", criterio: "Lead disse 'sim, valeria' à proposta de valor" },
          ].map((c, i) => (
            <div key={i} style={{ background: `${COLORS.gold}06`, borderRadius: 6, padding: "6px 8px", fontSize: 11 }}>
              <strong style={{ color: COLORS.gold }}>{c.fase}:</strong> <span style={{ color: COLORS.textSec }}>{c.criterio}</span>
            </div>
          ))}
        </div>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { nome: "Efeito Zeigarnik", desc: "A mente humana lembra de tarefas INACABADAS com intensidade muito maior do que tarefas completas. Quando você abre um loop (problema sem solução), o cérebro do lead não consegue 'fechar a aba'.", aplicacao: "Na Implicação, abra loops de dor sem resolver: \"Quanto será que isso vai custar nos próximos 12 meses?\" [silêncio]. O lead não vai parar de pensar nisso. A reunião é o fechamento do loop.", cor: COLORS.warning },
          { nome: "Efeito Ben Franklin", desc: "Quando alguém faz um FAVOR para você, a pessoa passa a gostar mais de você — não o contrário. O cérebro justifica: \"Se fiz algo por ele, devo gostar dele.\"", aplicacao: "Peça pequenos favores no início: \"Me ajuda a entender...\" / \"Pode me contar como funciona?\" Cada micro-favor aumenta o rapport e o investimento emocional do lead.", cor: COLORS.info },
          { nome: "Regra Peak-End (Kahneman)", desc: "As pessoas julgam uma experiência pelo seu PICO emocional e pelo FINAL, não pela média. Uma call com um momento forte + final positivo é lembrada como excelente.", aplicacao: "Peak = Implicação (momento mais intenso). End = Fechamento com esperança (\"Se em 30 min alguém te mostrasse o caminho...\"). Garanta que esses 2 momentos sejam impecáveis.", cor: COLORS.success },
          { nome: "Efeito Halo (Theo Orosco)", desc: "A primeira impressão contamina TODO o resto da percepção. Se os primeiros 4 segundos (Belfort) criam impressão positiva, TODO o resto da call é interpretado favoravelmente.", aplicacao: "Primeiros 4 segundos: energia certa, voz firme, sorriso. Isso cria um 'halo' que faz o lead interpretar cada pergunta, cada pausa, cada sugestão de forma positiva.", cor: COLORS.gold },
          { nome: "Aversão à Perda (Kahneman)", desc: "Perdas são sentidas com 2,5x mais intensidade que ganhos equivalentes. O medo de perder R$100 é mais forte que a alegria de ganhar R$100.", aplicacao: "TODA implicação deve ser enquadrada como PERDA: \"vazamento\", \"dinheiro na mesa\", \"estrago\". NUNCA como ganho: \"oportunidade de crescer\". Perda > Ganho sempre.", cor: COLORS.error },
          { nome: "4 Motivos de Compra (Stanford)", desc: "Toda decisão de compra se baseia em 4 motivações: (1) Ganho funcional — resolver problema concreto. (2) Ganho social — status, pertencimento. (3) Evitar perda — proteger o que tem. (4) Evitar dor — eliminar sofrimento atual.", aplicacao: "Identifique qual motivo domina no lead e direcione a implicação: CEO = evitar perda + ganho social. Gerente = ganho funcional + evitar dor. Adapte o enquadramento.", cor: "#a78bfa" },
          { nome: "Efeito Pipoca (Decoy Effect)", desc: "Quando há 3 opções, a do meio vende mais se a mais cara estiver perto do preço da intermediária. Cinema: pipoca P=R$10, M=R$18, G=R$20. Ninguém pega P, quase todos pegam G — a M existe só para fazer a G parecer barata.", aplicacao: "Na apresentação de produtos G4 pelo closer, o SDR pode plantar: \"O especialista vai te mostrar qual programa se aplica. Tem opções diferentes.\" Não detalhe — crie curiosidade. O closer usa o Decoy na reunião.", cor: COLORS.warning },
          { nome: "Paradoxo da Compra Emocional (G4)", desc: "Theo Orosco: a maioria dos empresários no G4 racionaliza a compra (reduzir custos, aumentar faturamento). Mas quando questionados, admitem: seguiram Thales/Alfredo PRIMEIRO e racionalizaram DEPOIS. Compra é emocional, justificada racionalmente.", aplicacao: "Na Implicação, trabalhe EMOÇÃO primeiro (Pathos). Na ponte para solução, dê os argumentos racionais (Logos) para ele justificar a decisão para si mesmo e para o sócio.", cor: COLORS.info },
        ].map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 12, padding: 16, borderTop: `3px solid ${p.cor}` }}>
            <div style={{ fontWeight: 700, color: p.cor, fontSize: 14, marginBottom: 6 }}>{p.nome}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 8 }}>{p.desc}</p>
            <div style={{ background: `${p.cor}10`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.cream, lineHeight: 1.5 }}><strong>Aplicação:</strong> {p.aplicacao}</div>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="3.5" meta={SECTION_META["3.5"]} activeTab={activeTab} filters={filters}>
      {/* 3.5 Comunicação e Linguagem Corporal */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>3.5 Comunicação e Linguagem Corporal</h3>
      <div style={mobileGridStyle}>
        <InfoBlock title="Modelo Emissor → Receptor" icon="📡">
          <p>Toda comunicação tem ruído. O SDR (emissor) precisa calibrar a mensagem ao canal (telefone/video) e ao receptor (perfil DISC do lead). Feedback = respostas verbais e emocionais do lead.</p>
          <p style={{ marginTop: 6, color: COLORS.gold }}>Se o lead não entendeu, o erro é SEMPRE do emissor. Ajuste tom, ritmo, vocabulário.</p>
        </InfoBlock>
        <InfoBlock title="Carisma = Força + Acolhimento" icon="✨">
          <p><strong style={{ color: COLORS.error }}>Força/Segurança:</strong> Voz firme, postura ereta, certeza absoluta (Belfort). Comunica competência.</p>
          <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.success }}>Acolhimento:</strong> Escuta ativa, empatia genuína, tom Late-Night FM DJ (Voss). Comunica conexão.</p>
          <p style={{ marginTop: 6 }}>Os dois juntos = carisma irresistível. Só força = agressivo. Só acolhimento = fraco. O equilíbrio varia por fase da call.</p>
        </InfoBlock>
      </div>
      <div style={mobileGridStyle}>
        {[
          { tecnica: "Power Pose (Amy Cuddy)", desc: "2 min antes da call: pose expansiva (pé na mesa, braços abertos). Aumenta testosterona, reduz cortisol. Você SENTE mais confiança e o lead OUVE na sua voz." },
          { tecnica: "Contato Visual — Triângulo dos 7s", desc: "Em videocall: 7s olho esquerdo → 7s olho direito → 7s testa. Ciclo natural que evita 'encarar' e mantém conexão." },
          { tecnica: "Técnica da Caneta (Âncora Física)", desc: "Segure uma caneta durante a call. Gira, aponta, gesticula. Âncora tátil que mantém o cérebro focado e reduz ansiedade." },
          { tecnica: "Cúpula do Poder", desc: "Junte as pontas dos dedos (mãos em forma de cúpula). Posição de poder inconsciente. Em videocall, comunica autoridade sem agressividade." },
        ].map((t, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 }}>
            <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, marginBottom: 4 }}>{t.tecnica}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5 }}>{t.desc}</p>
          </div>
        ))}
      </div>
      </SubSection>
      </div>
      <SectionSidebar sectionId="referencias" activeTab={activeTab} filters={filters} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION 4: PITCH
// ═══════════════════════════════════════════════════════════════

function SectionPitch() {
  const { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters } = useSectionFilters();
  const [checklistState, setChecklistState] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_precall_checklist") || "{}"); } catch { return {}; }
  });
  const toggleCheck = (k) => {
    const next = { ...checklistState, [k]: !checklistState[k] };
    setChecklistState(next);
    try { localStorage.setItem("g4hub_precall_checklist", JSON.stringify(next)); } catch {}
  };
  const resetChecklist = () => { setChecklistState({}); try { localStorage.removeItem("g4hub_precall_checklist"); } catch {} };

  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle sub="Templates e estruturas de fala prontos para uso e adaptação. Consulta rápida entre calls.">Pitch</SectionTitle>
      <Breadcrumb section="pitch" tab={activeTab} sectionLabel="Pitch" />
      <button onClick={() => setShowFilters(!showFilters)} style={{ ...btnStyle, fontSize: 11, padding: "5px 12px", background: showFilters ? COLORS.goldDim : "transparent", color: showFilters ? COLORS.gold : COLORS.textSec, border: `1px solid ${showFilters ? COLORS.gold + "40" : COLORS.border}`, marginBottom: 12 }}>
        {showFilters ? "Ocultar filtros" : "Filtrar conteúdo"}
      </button>
      {showFilters && <FilterBar sectionId="pitch" filters={filters} setFilters={setFilters} />}
      <SubTabs tabs={SECTION_TABS.pitch} activeTab={activeTab} setActiveTab={setActiveTab} />

      <SubSection id="4.1" meta={SECTION_META["4.1"]} activeTab={activeTab} filters={filters}>
      {/* 4.1 Elevator Pitch */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16 }}>4.1 Elevator Pitch do G4</h3>
      <InfoBlock title="Estrutura do Pitch de Abertura" icon="🎯" accent>
        <p>Quem somos + por que ligamos + o que oferecemos. <strong>Não estamos vendendo produto. Estamos oferecendo diagnóstico gratuito.</strong></p>
      </InfoBlock>
      {[
        { perfil: "CEO/Fundador — Empresa grande (> R$10M)", pitch: "\"[Nome], aqui é o [SDR] do G4 Business. Sei que pra empresários no seu nível, tempo é o ativo mais escasso. Vi que você buscou o G4, e meu papel é ser um filtro — entender se o que fazemos de melhor se aplica ao momento da [empresa]. Trabalho com CEOs de operações do porte da sua diariamente. Podemos conversar 5 minutos?\"", tom: "Calmo, autoritário, igual pra igual. Sem pressa. Frame do Prêmio forte." },
        { perfil: "Diretor/VP — Empresa média", pitch: "\"[Nome], tudo bem? [SDR] do G4 Business. Vi que você buscou o G4 — provavelmente porque tem um desafio específico que quer resolver. Meu papel é entender se faz sentido te conectar com um dos nossos especialistas. 5 minutos?\"", tom: "Direto, respeitoso, focado no desafio dele." },
        { perfil: "Gerente/Líder com poder de decisão", pitch: "\"[Nome], aqui é o [SDR] do G4 Business. Vi que você buscou nosso material. Normalmente líderes na sua posição buscam o G4 quando sentem que podem ir mais longe com o time. É isso? Me conta rapidamente o cenário.\"", tom: "Energia alta, curiosidade genuína, validação do cargo." },
        { perfil: "Lead frio / Evento / 2º dia", pitch: "\"[Nome], tudo bem? Aqui é o [SDR] do G4 Business. Vi que você participou do [evento]. Normalmente empresários que vão nesse tipo de evento já estão buscando algo diferente. O que te chamou atenção?\"", tom: "Tom de curiosidade. NÃO apresente oferta antes do diagnóstico. Esquente antes de vender." },
      ].map((v, i) => (
        <ExpandableCard key={i} title={v.perfil}>
          <div style={{ background: `${COLORS.gold}08`, borderRadius: 8, padding: 14, fontSize: 14, color: COLORS.cream, lineHeight: 1.7, fontStyle: "italic", marginBottom: 10 }}>{v.pitch}</div>
          <p style={{ fontSize: 12, color: COLORS.gold }}>Tom: {v.tom}</p>
        </ExpandableCard>
      ))}

      </SubSection>
      <SubSection id="4.2" meta={SECTION_META["4.2"]} activeTab={activeTab} filters={filters}>
      {/* 4.2 Scripts de Transição */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.2 Scripts de Transição</h3>
      {[
        { from: "Abertura", to: "Diagnóstico Situacional", script: "\"Ótimo. Então me ajuda a montar o quebra-cabeça...\"", alt: "\"Legal, [Nome]. Pra eu entender melhor seu cenário...\"" },
        { from: "Diagnóstico", to: "Identificação de Desafios", script: "\"Legal, entendi o cenário. Agora me conta, o que tem impedido vocês de chegarem nesse objetivo?\"", alt: "\"Com [X] pessoas e esse ritmo, onde a engrenagem range mais?\"" },
        { from: "Desafios", to: "Implicação", script: "\"Entendi. E o problema de [causa raiz] não costuma vir sozinho — deixa eu te fazer umas perguntas pra ver o tamanho do estrago...\"", alt: "\"Faz sentido. E quando você olha pra [causa raiz] e pensa no impacto no negócio como um todo...\"" },
        { from: "Implicação", to: "Ponte para Solução", script: "\"[Nome], diante de tudo isso que a gente conversou... o que você acredita que precisa acontecer agora?\"", alt: "\"Se nada mudar, quais serão os efeitos colaterais pro seu negócio?\"" },
        { from: "Ponte", to: "Fechamento", script: "\"Se em 30 min alguém que já ajudou dezenas de empresas nessa situação te mostrasse caminho claro — valeria seu tempo?\"", alt: "\"É exatamente pra isso que existe nosso diagnóstico com especialista.\"" },
      ].map((t, i) => (
        <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 16px", marginBottom: 8, display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ minWidth: 100 }}>
            <div style={{ fontSize: 10, color: COLORS.textSec }}>{t.from}</div>
            <div style={{ color: COLORS.gold, fontSize: 14, textAlign: "center" }}>→</div>
            <div style={{ fontSize: 10, color: COLORS.gold }}>{t.to}</div>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.6, fontStyle: "italic" }}>{t.script}</p>
            <p style={{ fontSize: 11, color: COLORS.textSec, marginTop: 4 }}>Alt: {t.alt}</p>
          </div>
        </div>
      ))}

      </SubSection>
      <SubSection id="4.3" meta={SECTION_META["4.3"]} activeTab={activeTab} filters={filters}>
      {/* 4.3 Templates de Fechamento */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.3 Templates de Fechamento</h3>
      {[
        { name: "Âncora na Dor + StoryBrand", script: "\"[Nome], pelo que me contou, [causa raiz COM PALAVRAS DELE] tá [implicação mais forte]. Isso não se resolve com dica — precisa diagnóstico real.\"" },
        { name: "Descrição da Reunião", script: "\"30 minutos, Google Meet, diagnóstico personalizado com especialista que já ajudou empresários do seu segmento. Não é palestra nem apresentação. É entender sua situação e mostrar o caminho mais curto.\"" },
        { name: "Escolha Calibrada + Escassez", script: "\"Tenho dois horários com um dos nossos principais especialistas: [dia] às [hora] ou [dia] às [hora]. Qual fica melhor?\" [SILÊNCIO — QUEM FALA PRIMEIRO, PERDE]" },
        { name: "Horizonte 90 dias", script: "\"Se tivesse plano claro pros próximos 90 dias, com apoio de quem já passou por isso — mudaria o jogo?\"" },
        { name: "Risco Zero", script: "\"Diagnóstico gratuito. Sem compromisso. Se não sentir que valeu, pelo menos saiu com clareza. O que tem a perder?\"" },
      ].map((t, i) => (
        <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 16px", marginBottom: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.gold, marginBottom: 6 }}>{t.name}</div>
          <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.6, fontStyle: "italic" }}>{t.script}</p>
        </div>
      ))}

      </SubSection>
      <SubSection id="4.4" meta={SECTION_META["4.4"]} activeTab={activeTab} filters={filters}>
      {/* 4.4 Frases de Contorno Rápido */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.4 Frases de Contorno Rápido</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 12 }}>Formato: [Objeção] → [Respostas rápidas]. Consulta de 5 segundos entre calls.</p>
      {[
        { obj: "Não tenho tempo", r: ["\"Justamente por isso. 30 min. Amanhã ou quinta?\"", "\"Se esses 30 min devolvessem 10h/semana?\""] },
        { obj: "Me manda no WhatsApp", r: ["\"Mando sim. O que gostaria de analisar?\"", "\"R$[valor]/mês não se resolve por mensagem.\""] },
        { obj: "Vou pensar", r: ["\"O que precisa avaliar? Talvez ajude agora.\"", "\"Cada semana sem resolver = R$[valor]. Trave agora, remarca se precisar.\""] },
        { obj: "Quanto custa?", r: ["\"Médico não passa remédio antes do diagnóstico.\"", "\"Diagnóstico gratuito. Risco zero.\""] },
        { obj: "Não tenho interesse", r: ["\"Dois motivos: não é prioridade, ou não conectei ao seu cenário. Qual?\"", "\"Aquele desafio de [causa raiz] — já tem plano?\""] },
        { obj: "Já tenho consultoria", r: ["\"Como tá o resultado? Qual resultado concreto?\"", "\"Segunda opinião — como parecer de outro médico. 30 min.\""] },
        { obj: "Preciso falar com sócio", r: ["\"Sócio também sente [causa raiz]? Ideal vocês dois.\"", "\"Agenda você, sócio entra no próximo passo se fizer sentido.\""] },
        { obj: "Preciso fazer Traction antes?", r: ["\"Se já tem o básico e um time, o Scale é pra APLICAR com suporte e pares.\"", "\"Traction nivela. Scale aplica. Depende de onde você está.\""] },
        { obj: "É muito caro", r: ["\"Quanto custa uma má contratação? Multiplica por quantas fez.\"", "\"6 meses adiando = problema 3x maior. O preço relativo fica mais caro.\"", "\"Use a lógica COI: Custo da Inação > investimento do programa.\""] },
        { obj: "Não conheço ninguém no G4", r: ["\"Esquente no evento, no 2º dia. Encaminhe para advisor. Não force.\"", "\"Justamente por isso: o diagnóstico é pra entender se faz sentido.\""] },
      ].map((o, i) => (
        <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: `1px solid ${COLORS.border}30` }}>
          <span style={{ minWidth: 160, fontSize: 13, fontWeight: 700, color: COLORS.error }}>"{o.obj}"</span>
          <div style={{ flex: 1 }}>
            {o.r.map((r, j) => <span key={j} style={{ display: "inline-block", fontSize: 12, color: COLORS.cream, background: `${COLORS.gold}08`, borderRadius: 6, padding: "4px 8px", marginRight: 6, marginBottom: 4, lineHeight: 1.5 }}>{r}</span>)}
          </div>
        </div>
      ))}

      </SubSection>
      <SubSection id="4.5" meta={SECTION_META["4.5"]} activeTab={activeTab} filters={filters}>
      {/* 4.5 Checklist Pré-Call */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.5 Checklist Pré-Call</h3>
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: COLORS.gold, fontWeight: 600 }}>{Object.values(checklistState).filter(Boolean).length}/12 itens</span>
          <button onClick={resetChecklist} style={{ ...btnStyle, fontSize: 11, padding: "4px 10px", background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}` }}>Resetar</button>
        </div>
        {[
          { id: "dados", label: "Dados do lead revisados — nome, empresa, cargo, como chegou ao G4" },
          { id: "pesquisa", label: "Pesquisa prévia feita — LinkedIn, site da empresa (30 segundos)" },
          { id: "empresas", label: "2 empresas alunas do mesmo segmento/região preparadas" },
          { id: "estado", label: "Estado emocional calibrado — energia alta, voz firme, sorriso" },
          { id: "postura", label: "Preparação vocal — respiração, postura, ficar de pé" },
          { id: "crm", label: "CRM aberto com ficha do lead e horários disponíveis (até 3 dias)" },
          { id: "roteiro", label: "Roteiro de abertura na cabeça (não na tela)" },
          { id: "objecoes", label: "Objeções mais prováveis antecipadas" },
          { id: "disc", label: "Análise DISC feita via IA (LinkedIn + Instagram do lead)" },
          { id: "mental", label: "Preparação Mental: Frame do Prêmio ativado — você é o filtro, não o vendedor" },
          { id: "elogio", label: "Elogio sincero preparado — algo específico da empresa/pessoa" },
          { id: "hipotese", label: "Hipótese de dor formulada baseada no setor e porte" },
        ].map(c => (
          <ChecklistItem key={c.id} label={c.label} checked={checklistState[c.id]} onChange={() => toggleCheck(c.id)} />
        ))}
      </div>

      </SubSection>
      <SubSection id="4.6" meta={SECTION_META["4.6"]} activeTab={activeTab} filters={filters}>
      {/* 4.6 Abertura com Elogio Sincero + Prova Social */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.6 Abertura: Elogio Sincero + Prova Social</h3>
      <InfoBlock title="Elogio + Empresário Similar = Rapport Instantâneo" icon="🌟" accent>
        <p>Combine Carnegie (elogio genuíno) + Cialdini (prova social) nos primeiros 15 segundos. O lead sente que você PESQUISOU e que OUTROS como ele já passaram por isso.</p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { cenario: "Lead com empresa premiada/visível", script: "\"[Nome], vi que a [empresa] foi destaque em [prêmio/matéria]. Parabéns — muito empresário não chega nesse nível. Justamente por isso liguei: empresários nesse estágio costumam enfrentar [desafio do próximo nível].\"", mecanismo: "Elogio genuíno + Afinidade + Desafio implícito" },
          { cenario: "Lead que buscou o G4 ativamente", script: "\"[Nome], é raro empresário que busca desenvolvimento nesse nível. Isso diz muito. Os que chegam aqui geralmente já tentaram resolver por conta e perceberam que precisa de método.\"", mecanismo: "Validação + Prova Social indireta + Espelhamento de cenário" },
          { cenario: "Lead indicado por aluno", script: "\"[Nome], o [indicador] me pediu pra te ligar pessoalmente. Ele passou pela mesma situação e disse que seria irresponsabilidade minha não falar com você.\"", mecanismo: "Prova Social direta + Autoridade emprestada + Urgência sutil" },
        ].map((e, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 14 }}>
            <div style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, marginBottom: 6 }}>{e.cenario}</div>
            <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.6, fontStyle: "italic", marginBottom: 6 }}>{e.script}</p>
            <p style={{ fontSize: 11, color: COLORS.textSec }}>Mecanismo: {e.mecanismo}</p>
          </div>
        ))}
      </div>

      </SubSection>
      <SubSection id="4.7" meta={SECTION_META["4.7"]} activeTab={activeTab} filters={filters}>
      {/* 4.7 — 5 Passos do Agendamento (Theo Orosco) */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.7 Os 5 Passos do Agendamento (Theo Orosco)</h3>
      <InfoBlock title="Road Map to Close — Não feche sem cobrir os 5" icon="🗺️" accent>
        <p>Theo Orosco: "O fechamento não é um momento. É um road map. Se você cobriu os 5 passos, o agendamento é CONSEQUÊNCIA, não persuasão."</p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
        {[
          { passo: "1. Conectar", desc: "Rapport genuíno. Use nome, elogio, pesquisa prévia. O lead precisa sentir que você é GENTE, não robô.", indicador: "Lead relaxa, ri, compartilha algo pessoal", cor: COLORS.info },
          { passo: "2. Entender", desc: "Diagnóstico profundo. Situação + 3 Porquês. Você precisa entender o cenário MELHOR que ele.", indicador: "Lead diz \"exatamente\" ou \"é isso mesmo\"", cor: COLORS.warning },
          { passo: "3. Implicar", desc: "Faça ele SENTIR o custo de não agir. Financeiro + emocional + temporal. Silêncio após cada implicação.", indicador: "Pausa longa, suspiro, número revelado", cor: COLORS.error },
          { passo: "4. Validar", desc: "Resumo com palavras DELE. Busque o \"Está Certo\" (Voss). Maiêutica Final: ele diz que precisa agir.", indicador: "\"É isso mesmo\" / \"Preciso resolver isso\"", cor: COLORS.success },
          { passo: "5. Fechar", desc: "Escolha Calibrada + descrição da reunião (StoryBrand). 3 micro-compromissos. Silêncio pós-oferta.", indicador: "Lead escolhe horário sem hesitação", cor: COLORS.gold },
        ].map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ background: `${p.cor}30`, color: p.cor, borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>{i + 1}</span>
              <span style={{ fontWeight: 700, color: p.cor, fontSize: 14 }}>{p.passo}</span>
            </div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{p.desc}</p>
            <div style={{ background: `${p.cor}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>Indicador: {p.indicador}</div>
          </div>
        ))}
      </div>

      <InfoBlock title="Sequência Exata do Agendamento (Theo)" icon="📋">
        <p style={{ marginBottom: 8 }}>Quando chegou no momento de fechar, siga esta sequência de 5 falas:</p>
        <div>
          <p style={{ fontSize: 12, color: COLORS.cream }}><strong style={{ color: COLORS.info }}>1. Desvenda-se:</strong> "Meu papel aqui é entender se faz sentido te conectar com um especialista." (Humildade — tira pressão)</p>
          <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}><strong style={{ color: COLORS.warning }}>2. Credibilize o Closer:</strong> "Ele já ajudou empresas do seu segmento a resolver exatamente isso." (Prova social transferida)</p>
          <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}><strong style={{ color: COLORS.success }}>3. Teaser:</strong> "Mesmo que não avance, você sai com um diagnóstico claro do cenário." (Valor sem risco)</p>
          <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}><strong style={{ color: COLORS.gold }}>4. Custo-benefício:</strong> "30 minutos. Sem compromisso. Se não valer, pelo menos saiu com clareza." (Reduz percepção de risco)</p>
          <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}><strong style={{ color: COLORS.error }}>5. Saída Binária:</strong> "Tenho quinta às 10h ou sexta às 14h. Qual funciona melhor?" (Fecha com 2 opções)</p>
        </div>
      </InfoBlock>

      </SubSection>
      <SubSection id="4.8" meta={SECTION_META["4.8"]} activeTab={activeTab} filters={filters}>
      {/* 4.8 Hard Close vs Follow-Up */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.8 Quando Fechar vs Quando Fazer Follow-Up</h3>
      <div style={mobileGridStyle}>
        <InfoBlock title="Sinais de Hard Close (feche agora)" icon="🟢">
          <div style={{ marginTop: 4 }}>
            {["Lead verbalizou a dor com suas próprias palavras", "Disse \"é isso mesmo\" ou \"preciso resolver\"", "Perguntou sobre preço ou formato", "Tom de voz engajado, faz perguntas de volta", "Mencionou prazo ou urgência", "Pediu para incluir o sócio/diretor"].map((s, i) => (
              <p key={i} style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>• {s}</p>
            ))}
          </div>
          <p style={{ marginTop: 8, color: COLORS.success, fontWeight: 600, fontSize: 12 }}>Ação: Escolha Calibrada + silêncio. Não explique mais — feche.</p>
        </InfoBlock>
        <InfoBlock title="Sinais de Follow-Up (não force)" icon="🟡">
          <div style={{ marginTop: 4 }}>
            {["Lead diz que precisa pensar (e parece genuíno)", "Está em reunião ou dirigindo", "Quer envolver decisor que não está disponível", "Mostrou interesse mas timing ruim", "Pediu material antes de decidir", "Objeção legítima que não conseguiu contornar"].map((s, i) => (
              <p key={i} style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>• {s}</p>
            ))}
          </div>
          <p style={{ marginTop: 8, color: COLORS.warning, fontWeight: 600, fontSize: 12 }}>Ação: Trave a data do follow-up. "Te ligo [dia] às [hora]. Funciona?"</p>
        </InfoBlock>
      </div>
      <InfoBlock title="Regra de Ouro do Follow-Up" icon="📌">
        <p>NUNCA termine uma call sem próximo passo concreto. "Vou pensar" sem data = lead perdido. Trave sempre: dia + horário + canal.</p>
        <p style={{ marginTop: 6 }}>Formato: <strong style={{ color: COLORS.gold }}>"Fechamento Opção 1 vs 2"</strong> — "Prefere que eu ligue amanhã às 10h ou quinta às 14h?" Nunca "quando posso ligar?"</p>
      </InfoBlock>
      <ExpandableCard title="Indicadores Detalhados — Hard Close vs FUP (Roteiro AE)" badge="DECISÃO" badgeColor={COLORS.gold}>
        <div style={mobileGridStyle}>
          <InfoBlock title="Indicadores de Hard Close" icon="🟢">
            <ul style={{ paddingLeft: 16 }}>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Decisor único (independente de sócios)</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Lead é dono solo — não precisa consultar ninguém</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Todos os sócios presentes na call</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Lead já falou com G4 antes (recompra/reengajamento)</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Alta consciência de dor + urgência real verbalizada</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Tom emocional forte: frustração, ansiedade, medo de perder mais</li>
            </ul>
            <p style={{ marginTop: 6, color: COLORS.success, fontWeight: 600, fontSize: 11 }}>Decisor único + Dor clara + Urgência real + Engajamento = Hard close sem medo</p>
          </InfoBlock>
          <InfoBlock title="Indicadores de Follow-Up Estruturado" icon="🟡">
            <ul style={{ paddingLeft: 16 }}>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Big Deals (ticket alto → FUP dedicado com próximo passo travado)</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Múltiplos sócios ausentes — precisam alinhar internamente</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Community Sales (Scale/Club — entrega maior = decisão mais longa)</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Call com FDD (Filho do Dono) — precisa validar com o pai/mãe</li>
              <li style={{ fontSize: 12, color: COLORS.cream, marginBottom: 3 }}>Lead em fase de pesquisa/curioso — ainda não sentiu dor suficiente</li>
            </ul>
            <p style={{ marginTop: 6, color: COLORS.warning, fontWeight: 600, fontSize: 11 }}>Ticket alto + Múltiplos decisores + Processo longo = FUP com next step travado e data definida</p>
          </InfoBlock>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="4.9" meta={SECTION_META["4.9"]} activeTab={activeTab} filters={filters}>
      {/* 4.9 BANT — Qualificação Rápida */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>4.9 BANT — Qualificação Rápida</h3>
      <InfoBlock title="Framework complementar ao SPIN para filtrar leads rapidamente" icon="🎯">
        <p>Use BANT como checklist mental de qualificação. Se faltam 2+ critérios, reconsidere a prioridade.</p>
        <p style={{ marginTop: 6, color: COLORS.warning }}><strong>Integração com SPICED:</strong> BANT qualifica rapidamente na fase S (Situation). Se o lead não tem Budget, Authority ou Need claros, invista menos tempo na implicação e direcione para follow-up ou desqualifique elegantemente. BANT = triagem, SPICED = diagnóstico profundo.</p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10 }}>
        {[
          { letra: "B", nome: "Budget (Orçamento)", pergunta: "\"Como vocês investem hoje em desenvolvimento do time?\"", sinal: "Se já investiu em treinamentos/consultorias = sinal positivo", cor: COLORS.success },
          { letra: "A", nome: "Authority (Autoridade)", pergunta: "\"Além de você, quem participa dessa decisão?\"", sinal: "Se é o decisor final ou consegue influenciar = qualificado", cor: COLORS.warning },
          { letra: "N", nome: "Need (Necessidade)", pergunta: "\"O que te motivou a buscar o G4 AGORA?\"", sinal: "Se há dor clara e urgente = prioridade alta", cor: COLORS.error },
          { letra: "T", nome: "Timeline (Prazo)", pergunta: "\"Pra quando vocês precisam resolver isso?\"", sinal: "Se tem prazo em mente ou evento crítico = urgência real", cor: COLORS.info },
        ].map((b, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${b.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ background: `${b.cor}30`, color: b.cor, borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700 }}>{b.letra}</span>
              <span style={{ fontWeight: 700, color: b.cor, fontSize: 13 }}>{b.nome}</span>
            </div>
            <p style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic", marginBottom: 4 }}>{b.pergunta}</p>
            <p style={{ fontSize: 11, color: COLORS.textSec }}>{b.sinal}</p>
          </div>
        ))}
      </div>
      </SubSection>

      {/* ═══ 4.10 Pitches Padrão G4 ═══ */}
      <SubSection id="4.10" meta={SECTION_META["4.10"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>4.10 Pitches Padrão G4 — Biblioteca Oficial</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        Os <strong style={{ color: COLORS.gold }}>5 pitches oficiais</strong> que todo SDR G4 precisa dominar. Não são scripts decorados — são <em>frameworks verbais</em> que você adapta com naturalidade. Saber ONDE usar cada um é mais importante que saber as palavras exatas.
      </p>
      <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
        {PITCHES_PADRAO.map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold }}>{i + 1}. {p.nome}</span>
              <span style={{ fontSize: 10, background: `${COLORS.info}15`, color: COLORS.info, padding: "3px 8px", borderRadius: 4, fontWeight: 600 }}>🎯 {p.quando}</span>
            </div>
            <div style={{ background: `${COLORS.gold}08`, borderLeft: `3px solid ${COLORS.gold}`, borderRadius: 6, padding: 12, marginBottom: 8, fontSize: 13, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.7 }}>
              {p.scriptBase}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div style={{ background: `${COLORS.success}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>
                <strong style={{ color: COLORS.success }}>✅ Por que funciona:</strong> {p.porqueFunciona}
              </div>
              <div style={{ background: `${COLORS.error}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>
                <strong style={{ color: COLORS.error }}>⚠️ Erro a evitar:</strong> {p.erroEvitar}
              </div>
            </div>
          </div>
        ))}
      </div>
      </SubSection>

      {/* ═══ 4.11 Objeções Avançadas (Vou pensar, Sócio, Caro-iFood) ═══ */}
      <SubSection id="4.11" meta={SECTION_META["4.11"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>4.11 Objeções Avançadas — Com Script Pronto</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        As <strong style={{ color: COLORS.gold }}>3 objeções que definem a carreira do SDR</strong>: "Vou pensar", "Preciso falar com sócio", "Tá caro". Cada uma tem uma técnica principal + 3 respostas testadas em campo.
      </p>
      <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
        {OBJECOES_EXPANDIDAS.map((o, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.error}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.error }}>💬 "{o.obj}"</span>
              <span style={{ fontSize: 10, background: `${COLORS.gold}15`, color: COLORS.gold, padding: "3px 8px", borderRadius: 4, fontWeight: 600 }}>🛡️ {o.tecnicaPrincipal}</span>
            </div>
            <div style={{ background: `${COLORS.info}10`, borderRadius: 6, padding: 8, marginBottom: 10, fontSize: 11, color: COLORS.cream }}>
              <strong style={{ color: COLORS.info }}>🧩 Decodificando:</strong> {o.decoded}
            </div>
            <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>📋 Respostas prontas:</div>
            {o.respostas.map((r, j) => (
              <div key={j} style={{ background: `${COLORS.gold}08`, borderLeft: `2px solid ${COLORS.gold}`, borderRadius: 4, padding: "8px 10px", marginBottom: 4, fontSize: 12, color: COLORS.cream, lineHeight: 1.6, fontStyle: "italic" }}>
                {r}
              </div>
            ))}
            <div style={{ marginTop: 8, background: `${COLORS.success}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>
              <strong style={{ color: COLORS.success }}>✅ Por que funciona:</strong> {o.porqueFunciona}
            </div>
          </div>
        ))}
      </div>
      </SubSection>
      </div>
      <SectionSidebar sectionId="pitch" activeTab={activeTab} filters={filters} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION 5: FRAMEWORK
// ═══════════════════════════════════════════════════════════════

function SectionFramework() {
  const [scores, setScores] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_scores") || "{}"); } catch { return {}; }
  });
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_score_history") || "[]"); } catch { return []; }
  });

  const updateScore = (phase, val) => {
    const next = { ...scores, [phase]: val };
    setScores(next);
    try { localStorage.setItem("g4hub_scores", JSON.stringify(next)); } catch {}
  };

  const saveToHistory = () => {
    const avg = Object.values(scores).length > 0 ? (Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length).toFixed(1) : 0;
    const entry = { date: new Date().toLocaleDateString("pt-BR"), scores: { ...scores }, avg: parseFloat(avg) };
    const next = [...history, entry].slice(-20);
    setHistory(next);
    try { localStorage.setItem("g4hub_score_history", JSON.stringify(next)); } catch {}
  };

  const resetScores = () => { setScores({}); try { localStorage.removeItem("g4hub_scores"); } catch {} };

  const phases = [
    { id: "abertura", name: "Abertura", weight: 1 },
    { id: "situacao", name: "Situação", weight: 1 },
    { id: "escavacao", name: "Escavação (3 Porquês)", weight: 1.2 },
    { id: "implicacao", name: "Implicação ⭐", weight: 2 },
    { id: "urgencia", name: "Urgência", weight: 1.3 },
    { id: "necessidade", name: "Necessidade", weight: 1 },
    { id: "fechamento", name: "Fechamento", weight: 1.5 },
    { id: "tom", name: "Tom de Voz", weight: 0.8 },
    { id: "naturalidade", name: "Naturalidade", weight: 0.8 },
    { id: "objecoes_fw", name: "Contorno de Objeções", weight: 1.3 },
  ];

  const weightedAvg = useMemo(() => {
    let totalWeight = 0, totalScore = 0;
    phases.forEach(p => {
      if (scores[p.id] !== undefined) {
        totalScore += scores[p.id] * p.weight;
        totalWeight += p.weight;
      }
    });
    return totalWeight > 0 ? (totalScore / totalWeight).toFixed(1) : "—";
  }, [scores]);

  const weakest = useMemo(() => {
    let min = 11, minPhase = null;
    phases.forEach(p => {
      if (scores[p.id] !== undefined && scores[p.id] < min) {
        min = scores[p.id]; minPhase = p.name;
      }
    });
    return minPhase;
  }, [scores]);

  const { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters } = useSectionFilters();
  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle sub="O modelo unificado proprietário do G4 — a fusão de SPIN + 3 Porquês + Aristóteles + Blount + StoryBrand + Cialdini + Carnegie + Comunicação de Alta Performance em um fluxo único e coeso.">Framework TRIADE G4</SectionTitle>
      <Breadcrumb section="framework" tab={activeTab} sectionLabel="Framework" />
      <button onClick={() => setShowFilters(!showFilters)} style={{ ...btnStyle, fontSize: 11, padding: "5px 12px", background: showFilters ? COLORS.goldDim : "transparent", color: showFilters ? COLORS.gold : COLORS.textSec, border: `1px solid ${showFilters ? COLORS.gold + "40" : COLORS.border}`, marginBottom: 12 }}>
        {showFilters ? "Ocultar filtros" : "Filtrar conteúdo"}
      </button>
      {showFilters && <FilterBar sectionId="framework" filters={filters} setFilters={setFilters} />}
      <SubTabs tabs={SECTION_TABS.framework} activeTab={activeTab} setActiveTab={setActiveTab} />

      <SubSection id="5.1" meta={SECTION_META["5.1"]} activeTab={activeTab} filters={filters}>
      {/* 5.1 Visão Geral */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16 }}>5.1 TRIADE G4 — Visão Geral</h3>
      <InfoBlock title="O Framework TRIADE" icon="🧬" accent>
        <p style={{ fontSize: 14, color: COLORS.cream, lineHeight: 1.7 }}>
          <strong>TRIADE</strong> = <strong>T</strong>écnica + <strong>R</strong>etórica + <strong>I</strong>mplicação + <strong>A</strong>ção + <strong>D</strong>iagnóstico + <strong>E</strong>moção
        </p>
        <p style={{ marginTop: 8 }}>
          Nenhuma metodologia sozinha resolve uma call de pré-venda. SPIN Selling diz O QUE perguntar, mas não COMO falar. Aristóteles diz COMO persuadir, mas não a sequência. Blount diz como contornar, mas não como escavar. StoryBrand diz o papel de cada um, mas não as palavras exatas. O TRIADE funde tudo em um sistema operacional único onde cada segundo da call tem uma metodologia ativa, um tom de voz calibrado, e um objetivo mensurável.
        </p>
      </InfoBlock>

      <ExpandableCard title="6 Pilares Mentais — O Sistema Operacional do SDR (Playbook V5)" badge="MINDSET" badgeColor="#a78bfa" accent>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Antes de qualquer técnica, o SDR precisa operar com esses 6 pilares mentais. Técnica sem mindset correto vira manipulação vazia.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 8 }}>
            {[
              { pilar: "1. Frame do Prêmio", desc: "Você é o filtro, não o vendedor. Médico recebendo paciente, não representante comercial. O lead precisa se qualificar pra VOCÊ, não o contrário. Klaff: quem controla o frame, controla a conversa.", ciencia: "Framing Effect (Kahneman): o contexto muda a percepção. Se o frame é 'estou vendendo', o lead resiste. Se é 'estou avaliando se posso ajudar', o lead se abre.", cor: COLORS.gold },
              { pilar: "2. Foco no Problema", desc: "A call inteira é sobre o PROBLEMA do lead. Em NENHUM momento explique o que o G4 faz. Curiosidade é combustível. Cada segundo explicando é curiosidade morrendo.", ciencia: "Efeito Zeigarnik: tarefas inacabadas são mais lembradas. Abra loops de problema sem resolver. O lead não vai parar de pensar nisso.", cor: COLORS.error },
              { pilar: "3. Aversão à Perda", desc: "Enquadre TUDO como perda: vazamento, estrago, dinheiro na mesa, escorrer pelos dedos. NUNCA como oportunidade de ganho. 'Perder R$15K/mês' > 'Ganhar R$15K/mês'.", ciencia: "Teoria da Perspectiva (Kahneman & Tversky): perdas são sentidas com 2,5x mais intensidade que ganhos equivalentes. O cérebro paga mais para EVITAR perda do que para OBTER ganho.", cor: COLORS.warning },
              { pilar: "4. Guia Socrático", desc: "Nunca diga ao lead o que ele precisa. Faça perguntas até ELE dizer 'preciso de ajuda'. Decisões próprias não se cancelam. Ninguém objeta o que disse com as próprias palavras.", ciencia: "Maiêutica Socrática: 'dar à luz' a verdade através de perguntas. O lead verbaliza = ownership total. Compromisso público (Cialdini) + Consistência interna.", cor: COLORS.info },
              { pilar: "5. Unidade", desc: "'Nós empresários' — identidade compartilhada. Cialdini: Unidade é o 7º princípio (e o mais forte). Quando o lead sente que vocês pertencem ao mesmo grupo, confiança sobe instantaneamente.", ciencia: "In-group bias (psicologia social): favorecemos membros do nosso grupo. 'Eu sou empresário como você' ativa esse viés a seu favor.", cor: COLORS.success },
              { pilar: "6. Desapego", desc: "Não precisa dessa venda. Abundância > escassez. Desespero se transmite pela voz em milissegundos. Belfort: o prospect cheira desespero como tubarão cheira sangue.", ciencia: "Paradoxo do desapego: quanto menos PRECISA da venda, melhor vende. A postura de abundância cria Frame do Prêmio naturalmente.", cor: "#a78bfa" },
            ].map((p, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 700, color: p.cor, fontSize: 13, marginBottom: 4 }}>{p.pilar}</div>
                <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5, marginBottom: 6 }}>{p.desc}</p>
                <div style={{ background: `${p.cor}08`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.textSec }}>
                  <strong style={{ color: p.cor }}>Ciência:</strong> {p.ciencia}
                </div>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="5.2" meta={SECTION_META["5.2"]} activeTab={activeTab} filters={filters}>
      {/* 5.2 Mapa de Fusão */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.2 Mapa de Fusão Metodológica</h3>

      {/* Legenda + como ler */}
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}40`, borderRadius: 12, padding: 14, marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 14 }}>🧭</span>
          <strong style={{ color: COLORS.gold, fontSize: 13 }}>Como ler este mapa</strong>
        </div>
        <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.6, margin: 0 }}>
          <strong style={{ color: COLORS.cream }}>Linhas</strong> = metodologias (15 frameworks consagrados). <strong style={{ color: COLORS.cream }}>Colunas</strong> = momentos da call. Cada célula mostra <em>qual técnica daquela metodologia ativar naquele momento</em>. Quanto mais células coloridas em uma coluna, maior a <strong style={{ color: COLORS.gold }}>fusão metodológica</strong> — é onde a call vira arte. A coluna <strong style={{ color: COLORS.error }}>Implicação</strong> é o pico (6+ metodologias se sobrepõem).
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
          {[
            { c: COLORS.success, l: "Diagnóstico (SPIN, SPICED, 3 Porquês)" },
            { c: COLORS.error, l: "Pathos / Aversão (Aristóteles, Kahneman)" },
            { c: COLORS.gold, l: "Persuasão / Influência (Cialdini, Voss)" },
            { c: COLORS.info, l: "Frame / Status (Klaff, Sandler)" },
            { c: "#a78bfa", l: "Estrutura / Filosofia (Aristóteles, Maiêutica)" },
            { c: "#fb923c", l: "Tom / Energia (Belfort, Blount)" },
          ].map((leg, i) => (
            <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 10, color: COLORS.textSec }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: leg.c, opacity: 0.8 }} />
              <span>{leg.l}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 720, display: "grid", gridTemplateColumns: "120px repeat(7,1fr)", gap: 2, fontSize: 10 }}>
          <div style={{ fontWeight: 700, color: COLORS.gold, padding: 6 }}>Metodologia</div>
          {["0-30s\nAbertura", "30s-1:30\nSituação", "1:30-3:00\nDesafio", "3:00-5:00\nImplicação ⭐", "5:00-5:40\nUrgência", "5:40-6:00\nNecessidade", "6:00-7:00\nFechamento"].map((h, i) => (
            <div key={i} style={{ textAlign: "center", padding: 6, fontWeight: 600, color: COLORS.cream, whiteSpace: "pre-line", background: COLORS.bgCard, borderRadius: 4 }}>{h}</div>
          ))}
          {[
            { name: "Aristóteles", data: ["ETHOS", "", "", "PATHOS", "PATHOS", "", "LOGOS"], color: "#a78bfa" },
            { name: "SPIN", data: ["", "S", "P", "I ⭐", "", "N", ""], color: COLORS.success },
            { name: "SPICED", data: ["", "S", "P", "I", "C+E", "", "D"], color: COLORS.info },
            { name: "3 Porquês", data: ["", "", "●●●", "", "", "", ""], color: COLORS.warning },
            { name: "Voss", data: ["No-Oriented", "Espelho", "Espelho", "Rótulo", "Está Certo", "", "Escolha Cal."], color: "#f472b6" },
            { name: "Cialdini", data: ["Unidade", "", "", "Aversão", "Escassez", "Reciproc.", "Compromisso"], color: COLORS.gold },
            { name: "StoryBrand", data: ["", "", "", "", "", "Herói=Lead", "Plano=Reunião"], color: "#34d399" },
            { name: "Blount", data: ["5-Step", "", "", "", "", "", "Ledge"], color: COLORS.error },
            { name: "Belfort", data: ["4 seg", "", "", "", "", "", "Certeza Abs."], color: "#fb923c" },
            { name: "Klaff", data: ["Frame Status", "", "", "Frame Análise", "Prêmio", "", "Hot Cog."], color: "#22d3ee" },
            { name: "Sandler", data: ["Up-Front", "Pain Funnel", "Pain Funnel", "Pain $", "Budget", "", "Decisão"], color: "#c084fc" },
            { name: "Carnegie", data: ["Nome", "Escuta", "Escuta", "", "", "", ""], color: "#93c5fd" },
            { name: "Maiêutica", data: ["", "", "Pergunta", "Pergunta", "Auto-conv.", "", ""], color: "#fcd34d" },
            { name: "Kahneman", data: ["", "Sist.2", "", "Aversão Perda", "Ancoragem", "Sist.1", "Sist.1"], color: "#fbbf24" },
            { name: "Gap Selling", data: ["", "Estado Atual", "Gap", "Gap × Tempo", "Estado Futuro", "Ponte", "Plano"], color: "#f87171" },
          ].map((row, i) => [
              <div key={`${i}-name`} style={{ fontWeight: 600, color: row.color, padding: 6, fontSize: 9 }}>{row.name}</div>,
              ...row.data.map((cell, j) => (
                <div key={`${i}-${j}`} style={{ textAlign: "center", padding: 4, background: cell ? `${row.color}15` : "transparent", borderRadius: 3, color: cell ? row.color : "transparent", fontWeight: 600, fontSize: 9, border: cell ? `1px solid ${row.color}30` : "1px solid transparent" }}>{cell || "·"}</div>
              ))
          ])}
        </div>
      </div>

      {/* Densidade de fusão por momento */}
      <div style={{ marginTop: 14, background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14 }}>
        <div style={{ fontSize: 12, color: COLORS.gold, fontWeight: 700, marginBottom: 8 }}>📊 DENSIDADE DE FUSÃO POR MOMENTO</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6 }}>
          {[
            { fase: "Abertura", count: 8, label: "Densa" },
            { fase: "Situação", count: 7, label: "Densa" },
            { fase: "Desafio", count: 8, label: "Densa" },
            { fase: "Implicação ⭐", count: 10, label: "PICO DE IMPACTO" },
            { fase: "Urgência", count: 9, label: "Muito Densa" },
            { fase: "Necessidade", count: 5, label: "Moderada" },
            { fase: "Fechamento", count: 11, label: "CONVERGÊNCIA MÁXIMA" },
          ].map((d, i) => (
            <div key={i} style={{ textAlign: "center", padding: 8, background: i === 3 ? `${COLORS.error}15` : `${COLORS.gold}08`, border: `1px solid ${i === 3 ? COLORS.error + "40" : COLORS.border}`, borderRadius: 6 }}>
              <div style={{ fontSize: 9, color: COLORS.textSec }}>{d.fase}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: i === 3 ? COLORS.error : COLORS.gold, fontFamily: "'Libre Baskerville',serif" }}>{d.count}</div>
              <div style={{ fontSize: 8, color: i === 3 ? COLORS.error : COLORS.textSec, fontWeight: 600 }}>{d.label}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 11, color: COLORS.textSec, marginTop: 8, lineHeight: 1.5 }}>O pico de impacto emocional acontece na <strong style={{ color: COLORS.error }}>Implicação</strong>: 10 metodologias se sobrepõem (Aristóteles-PATHOS, SPIN-I, SPICED-I, Voss-Rótulo, Cialdini-Aversão, Klaff-Análise, Sandler-Pain $, Maiêutica, Kahneman-Aversão à Perda, Gap Selling-Gap×Tempo). O <strong style={{ color: COLORS.gold }}>Fechamento</strong> tem a maior convergência técnica (11 metodologias).</p>
      </div>

      {/* Frases Fusão — exemplos práticos */}
      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 13, color: COLORS.gold, fontWeight: 700, marginBottom: 8, fontFamily: "'Libre Baskerville',serif" }}>🎭 Frases Fusão — uma frase, múltiplas metodologias</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 8 }}>
          {[
            { fase: "Abertura", frase: "\"[Nome], aqui é o [SDR] do G4 Business. Meu papel é ser um filtro — podemos conversar 5 minutos?\"", fusao: ["Belfort (4 seg)", "Klaff (Frame Status)", "Cialdini (Unidade)", "Voss (No-Oriented)"], cor: COLORS.info },
            { fase: "Desafio", frase: "\"[Espelha últimas 3 palavras]… E por que você acha que chegou nesse ponto?\"", fusao: ["Voss (Espelho)", "Maiêutica (Pergunta)", "SPIN-P", "3 Porquês"], cor: COLORS.warning },
            { fase: "Implicação ⭐", frase: "\"Quanto fica na mesa por mês? Em reais? [SILÊNCIO 5s] E daqui 12 meses, se nada mudar, onde você vai estar?\"", fusao: ["SPIN-I", "Aristóteles (PATHOS)", "Kahneman (Aversão Perda)", "Sandler (Pain $)", "Cialdini (Aversão)"], cor: COLORS.error },
            { fase: "Urgência", frase: "\"Então, [resumo com PALAVRAS DELE] — é isso mesmo? [pausa] O que você acredita que precisa acontecer agora?\"", fusao: ["Voss (Está Certo)", "Maiêutica Final", "SPICED-C", "Cialdini (Compromisso)"], cor: "#a78bfa" },
            { fase: "Necessidade", frase: "\"Se em 30 minutos alguém te mostrasse um caminho claro pra resolver isso, valeria seu tempo?\"", fusao: ["SPIN-N", "StoryBrand (Herói=Lead)", "Cialdini (Reciprocidade)", "Gap Selling (Ponte)"], cor: COLORS.success },
            { fase: "Fechamento", frase: "\"Tenho dois horários com o especialista: [dia] às [hora] ou [dia] às [hora]. Qual fica melhor pra você? [SILÊNCIO TOTAL]\"", fusao: ["Voss (Escolha Calibrada)", "Belfort (Certeza Abs.)", "Cialdini (Compromisso)", "Klaff (Hot Cog.)"], cor: COLORS.gold },
          ].map((f, i) => (
            <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${f.cor}40`, borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 10, color: f.cor, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>{f.fase}</div>
              <div style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.5, marginBottom: 8 }}>{f.frase}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {f.fusao.map((tag, j) => (
                  <span key={j} style={{ fontSize: 9, background: `${f.cor}15`, color: f.cor, padding: "2px 6px", borderRadius: 4, border: `1px solid ${f.cor}30` }}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      </SubSection>
      <SubSection id="5.3" meta={SECTION_META["5.3"]} activeTab={activeTab} filters={filters}>
      {/* 5.3 Deep Dive - Fases */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.3 Fases do Framework (Deep Dive)</h3>
      {[
        { icon: "🎯", name: "ABERTURA", time: "0-30s", obj: "Conquistar 60 segundos de atenção", methods: "Ethos + Klaff + Cialdini + Belfort",
          faz: "Apresenta-se com autoridade, estabelece Frame do Prêmio, pede micro-compromisso de 5 min",
          fala: "\"Aqui é o [SDR] do G4 Business. Meu papel é ser um filtro. Podemos conversar 5 min?\"",
          escuta: "\"Pode falar\" / \"Vamos lá\" = permissão. Hesitação = precisa mais contexto.",
          sente: "Confiança total. Eu sou o prêmio. Médico recebendo paciente.",
          criterio: "Lead deu permissão para continuar",
          erro: "Explicar o G4 em detalhes. Pedir desculpas por ligar." },
        { icon: "🔍", name: "DIAGNÓSTICO", time: "30s-1:30", obj: "Entender o cenário real e coletar 8 critérios", methods: "SPIN-S + SPICED-S + Carnegie + Kahneman",
          faz: "Faz perguntas factuais que ativam Sistema 2, coleta dados naturalmente, usa Pergunta Coringa",
          fala: "\"O que te motivou a procurar o G4 AGORA?\" / \"O crescimento tá previsível ou instável?\"",
          escuta: "Dados sobre empresa, cargo, faturamento, motivação. Sinais de dor latente.",
          sente: "Curiosidade genuína de detetive. Montando dossiê.",
          criterio: "Coletou pelo menos 6 dos 8 critérios e entendeu a motivação",
          erro: "Checklist robótico. Gastar mais de 1:30 min." },
        { icon: "⛏️", name: "ESCAVAÇÃO", time: "1:30-3:00", obj: "Chegar na causa raiz via 3 Porquês", methods: "SPIN-P + 3 Porquês + Voss (Espelhamento) + Escuta Ativa",
          faz: "Pergunta de problema, espelha, desce em camadas, valida causa raiz com o lead",
          fala: "\"O que especificamente te trava?\" → Espelha → \"Por que chegou nesse ponto?\" → \"O que te impediu?\"",
          escuta: "Resposta que vai além do sintoma. Vulnerabilidade real. Mudança de tom, suspiro.",
          sente: "Empatia profunda. Late-Night FM DJ. Grave, acolhedor.",
          criterio: "Lead confirmou a causa raiz quando você verbalizou de volta",
          erro: "Pular para implicação na dor superficial. Interromper o lead." },
        { icon: "💥", name: "IMPLICAÇÃO ⭐", time: "3:00-5:00", obj: "Fazer ele SENTIR a dor", methods: "SPIN-I + Pathos + Kahneman + Cialdini (Aversão)",
          faz: "Faz 2-3 perguntas de implicação em cascata: financeira SEMPRE + 1-2 extras. Silêncio após cada uma.",
          fala: "\"Quanto fica na mesa por mês?\" [SILÊNCIO] → \"Se o melhor vendedor sai, o que acontece?\" [SILÊNCIO] → \"Empresa ou emprego sofisticado?\" [SILÊNCIO]",
          escuta: "Pausa longa = dor processando. Número concreto = âncora. \"Nunca pensei assim\" = impacto profundo.",
          sente: "Gravidade absoluta. Cada palavra conta. Tom mais lento da call inteira.",
          criterio: "Lead demonstrou impacto emocional real — pausa, suspiro, mudança de tom, número revelado",
          erro: "Preencher silêncio. Implicar sem causa raiz. Usar só implicações fechadas." },
        { icon: "⚡", name: "URGÊNCIA", time: "5:00-5:40", obj: "Agir AGORA", methods: "SPICED-C + Voss (Está Certo) + Maiêutica Socrática",
          faz: "Resume tudo com palavras dele, busca \"Está Certo\", cria Critical Event, faz Maiêutica Final",
          fala: "\"[Resumo com palavras dele]. É isso mesmo?\" → \"Há quanto tempo nesse ritmo?\" → \"O que você acredita que precisa acontecer agora?\"",
          escuta: "\"É isso mesmo\" = ownership total. \"Preciso de ajuda\" = ready to close.",
          sente: "Assertividade. Tom direto. Números com peso.",
          criterio: "Lead verbalizou que precisa agir. Decisão é DELE.",
          erro: "Fazer o resumo com suas palavras, não as dele. Não fazer a Maiêutica Final." },
        { icon: "🌉", name: "PONTE", time: "5:40-6:00", obj: "Mostrar o caminho", methods: "SPIN-N + StoryBrand + Gap Selling",
          faz: "Virada emocional. Tom positivo. Lead vislumbra a saída.",
          fala: "\"Se em 30 min alguém te mostrasse caminho claro — valeria seu tempo?\"",
          escuta: "\"Sim, valeria\" = decisão dele. Engajamento emocional positivo.",
          sente: "Esperança. Luz no túnel. Tom muda de grave para positivo.",
          criterio: "Lead disse \"sim\" para a proposta de valor",
          erro: "Continuar no tom pesado da implicação. Explicar o G4 em detalhes." },
        { icon: "🤝", name: "FECHAMENTO", time: "6:00-7:00", obj: "Agendar a reunião", methods: "Logos + Cialdini (Escassez/Compromisso) + Belfort (Certeza Abs.) + Voss (Escolha Calibrada)",
          faz: "Âncora na dor, descreve reunião (StoryBrand), oferece Escolha Calibrada, extrai 3 micro-compromissos",
          fala: "\"Tenho dois horários: [dia] às [hora] ou [dia] às [hora]. Qual fica?\" [SILÊNCIO]",
          escuta: "Lead escolhe horário = fechado. Objeção = ativar Stack de 5 camadas.",
          sente: "Certeza absoluta. Tonalidade Belfort. Sem hesitação.",
          criterio: "Reunião agendada + 3 micro-compromissos extraídos",
          erro: "Perguntar \"quer agendar?\" (sim/não). Falar primeiro após oferecer horário." },
      ].map((fase, i) => (
        <ExpandableCard key={i} title={`${fase.icon} ${fase.name}`} badge={fase.time} badgeColor={COLORS.gold} accent={fase.name.includes("IMPLICAÇÃO")}>
          <div style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.7 }}>
            <p><strong style={{ color: COLORS.cream }}>Objetivo:</strong> {fase.obj}</p>
            <p style={{ marginTop: 4 }}><strong style={{ color: COLORS.cream }}>Metodologias ativas:</strong> <span style={{ color: COLORS.gold }}>{fase.methods}</span></p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 8, marginTop: 12 }}>
              <div style={{ background: `${COLORS.success}10`, borderRadius: 8, padding: 10 }}><strong style={{ color: COLORS.success }}>FAZ:</strong><br />{fase.faz}</div>
              <div style={{ background: `${COLORS.info}10`, borderRadius: 8, padding: 10 }}><strong style={{ color: COLORS.info }}>FALA:</strong><br />{fase.fala}</div>
              <div style={{ background: `${COLORS.warning}10`, borderRadius: 8, padding: 10 }}><strong style={{ color: COLORS.warning }}>ESCUTA:</strong><br />{fase.escuta}</div>
              <div style={{ background: `#a78bfa20`, borderRadius: 8, padding: 10 }}><strong style={{ color: "#a78bfa" }}>SENTE:</strong><br />{fase.sente}</div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 200, background: `${COLORS.gold}10`, borderRadius: 8, padding: 10 }}><strong style={{ color: COLORS.gold }}>Critério de passagem:</strong><br />{fase.criterio}</div>
              <div style={{ flex: 1, minWidth: 200, background: `${COLORS.error}10`, borderRadius: 8, padding: 10 }}><strong style={{ color: COLORS.error }}>Erro fatal:</strong><br />{fase.erro}</div>
            </div>
          </div>
        </ExpandableCard>
      ))}

      </SubSection>
      <SubSection id="5.5" meta={SECTION_META["5.5"]} activeTab={activeTab} filters={filters}>
      {/* 5.5 Princípios Operacionais */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.5 Leis do Framework TRIADE</h3>
      {[
        { law: "Lei da Sequência", desc: "Nunca pule fases — cada fase alimenta a próxima. Sem diagnóstico, a escavação é genérica. Sem escavação, a implicação é superficial.", source: "SPIN Selling + Treinamento G4" },
        { law: "Lei da Causa Raiz", desc: "Só implique DEPOIS de chegar na raiz. Implicar na dor superficial é como operar o sintoma em vez da doença.", source: "3 Porquês + SPIN-I" },
        { law: "Lei do Protagonismo", desc: "O lead é o herói, o SDR é o guia — SEMPRE. A reunião é o plano que o guia oferece. Nunca se posicione como herói.", source: "StoryBrand — Donald Miller" },
        { law: "Lei da Voz Ativa", desc: "O lead falando a dor é 70x mais forte que o SDR explicando. Perguntas abertas > afirmações. Ele se vende sozinho.", source: "Maiêutica Socrática + G4" },
        { law: "Lei da Naturalidade", desc: "Se parece script, está errado. Tem que parecer conversa entre dois empresários. Diagnóstico verdadeiro > checklist.", source: "Treinamento Interno G4" },
        { law: "Lei da Urgência Construída", desc: "Urgência não se declara, se CONSTRÓI através de implicação. Sem implicação prévia, urgência soa manipulação.", source: "SPICED + Kahneman" },
        { law: "Lei do Silêncio", desc: "Silêncio é sua arma mais poderosa. 3-5 seg após implicação. No fechamento, quem fala primeiro perde.", source: "Chris Voss + SPIN Selling" },
        { law: "Lei da Perda", desc: "Enquadre TUDO como perda, nunca como ganho. 'Vazamento de R$180K' > 'Oportunidade de ganhar R$180K'. Perda dói 2,5x mais.", source: "Kahneman — Teoria da Perspectiva" },
      ].map((l, i) => (
        <div key={i} style={{ borderLeft: `3px solid ${COLORS.gold}`, paddingLeft: 16, marginBottom: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold }}>{l.law}</div>
          <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.6, marginTop: 4 }}>{l.desc}</p>
          <p style={{ fontSize: 11, color: COLORS.textSec, marginTop: 2 }}>Fonte: {l.source}</p>
        </div>
      ))}

      </SubSection>
      <SubSection id="5.5b" meta={SECTION_META["5.5b"]} activeTab={activeTab} filters={filters}>
      {/* 5.5b Trusted Advisor (Theo Orosco) */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.5b O Conceito de Trusted Advisor</h3>
      <InfoBlock title="De Vendedor a Conselheiro de Confiança — Theo Orosco" icon="🏆" accent>
        <p>"O SDR não é um vendedor. O SDR é um Trusted Advisor — um conselheiro de confiança que ajuda o empresário a tomar a melhor decisão." — Theo Orosco</p>
      </InfoBlock>
      <div style={mobileGridStyle}>
        {[
          { pilar: "Credibilidade", desc: "Demonstre que entende o mercado dele. Use dados, cases, termos do setor. Fale como quem JÁ viveu o problema.", como: "\"Empresas do seu setor com esse faturamento geralmente enfrentam X. É o caso?\"", cor: COLORS.info },
          { pilar: "Confiabilidade", desc: "Faça o que prometeu. Se disse que liga às 15h, ligue às 15h. Consistência constrói confiança.", como: "Cumpra micro-compromissos. Envie o que prometeu no prazo. Nunca enrole.", cor: COLORS.success },
          { pilar: "Intimidade", desc: "Crie um espaço seguro onde o lead compartilha verdades. Rapport profundo, não superficial.", como: "Escuta ativa real. Repita preocupações dele. Valide emoções. Não julgue.", cor: COLORS.warning },
          { pilar: "Auto-orientação (÷)", desc: "DIVIDIDA: quanto MENOS auto-orientado, MAIS confiança. Se o lead percebe que você quer vender, a confiança CAI.", como: "NUNCA mencione produto/preço proativamente. Foco 100% no problema dele. Genuinamente se importe.", cor: COLORS.error },
        ].map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontWeight: 700, color: p.cor, fontSize: 14, marginBottom: 6 }}>{p.pilar}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{p.desc}</p>
            <div style={{ background: `${p.cor}10`, borderRadius: 6, padding: 8, fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{p.como}</div>
          </div>
        ))}
      </div>
      <InfoBlock title="Fórmula da Confiança" icon="📐">
        <p style={{ fontSize: 16, textAlign: "center", color: COLORS.gold, fontWeight: 700, margin: "8px 0" }}>Confiança = (Credibilidade + Confiabilidade + Intimidade) ÷ Auto-orientação</p>
        <p style={{ textAlign: "center", fontSize: 12, color: COLORS.textSec }}>Quanto maior o numerador e menor o denominador, mais o lead confia em você.</p>
      </InfoBlock>

      <ExpandableCard title="Trusted Advisor na Prática G4 — Do SDR ao Advisor Real" badge="G4 SCALE" badgeColor={COLORS.gold}>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>No G4, o conceito de Trusted Advisor não é apenas teoria — é o caminho real dos melhores membros. No G4 Scale, membros se tornam <strong style={{ color: COLORS.gold }}>Advisors</strong> de outras empresas do ecossistema. No G4 Club, membros <strong style={{ color: COLORS.gold }}>AAA</strong> atuam como conselheiros de alto nível.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 8 }}>
            {[
              { titulo: "SDR como Trusted Advisor", desc: "Na call de pré-venda, você NÃO vende — você diagnostica. O lead sente que está falando com um consultor, não com um vendedor. Isso é o que gera agendamentos de qualidade.", cor: COLORS.info },
              { titulo: "AE como Trusted Advisor", desc: "Na reunião de fechamento, o AE apresenta 4 cenários (incluindo desqualificação). O lead sente liberdade para escolher — e escolhe comprar porque CONFIA.", cor: COLORS.success },
              { titulo: "Membro como Advisor", desc: "No G4 Scale, membros experientes viram Advisors de empresas menores. Scale Meeting trimestral + mentoria cruzada. O ciclo de confiança se retroalimenta.", cor: COLORS.gold },
              { titulo: "COI — Circle of Influence", desc: "Membros indicam membros. No Scale, o TG (Trusted Guide) cuida do relacionamento pós-venda. No Club, Advisors recrutam novos AAA. Confiança gera receita recorrente.", cor: "#a78bfa" },
            ].map((t, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${t.cor}40`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 700, color: t.cor, fontSize: 13, marginBottom: 4 }}>{t.titulo}</div>
                <p style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5 }}>{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="5.5c" meta={SECTION_META["5.5c"]} activeTab={activeTab} filters={filters}>
      {/* 5.5c 4 Cenários do Trusted Advisor */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.5c Os 4 Cenários (Técnica Trusted Advisor)</h3>
      <InfoBlock title="Apresente sem empurrar — deixe o lead ESCOLHER" icon="🎲" accent>
        <p>Theo Orosco: "Nunca apresente UM produto. Apresente CENÁRIOS. Quando você mostra 4 possibilidades — incluindo a desqualificação — o lead confia mais e compra melhor."</p>
      </InfoBlock>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 10 }}>
        {[
          { cenario: "Cenário 1 — Desqualificação", desc: "Diga abertamente que pode não fazer sentido. Isso constrói confiança massiva.", ex: "\"Olha, pelo que vi, pode ser que o G4 não se aplique ao seu momento. E tá tudo bem.\"", cor: COLORS.error },
          { cenario: "Cenário 2 — Produto A", desc: "Recomende o produto que mais se conecta com a dor identificada.", ex: "\"Dado o que me contou sobre [causa raiz no comercial], o Sales se encaixa melhor.\"", cor: COLORS.info },
          { cenario: "Cenário 3 — Produto B", desc: "Apresente alternativa para quem tem dor em cultura/gestão.", ex: "\"Se o desafio é mais de liderança e cultura, o GE vai direto nisso.\"", cor: COLORS.warning },
          { cenario: "Cenário 4 — Combinação/Outro", desc: "Para cenários complexos, combine ou sugira caminho personalizado.", ex: "\"Seu caso é mais complexo. O especialista vai montar o diagnóstico ideal.\"", cor: COLORS.success },
        ].map((c, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${c.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontWeight: 700, color: c.cor, fontSize: 13, marginBottom: 6 }}>{c.cenario}</div>
            <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6 }}>{c.desc}</p>
            <div style={{ background: `${c.cor}10`, borderRadius: 6, padding: 8, fontSize: 12, color: COLORS.cream, fontStyle: "italic" }}>{c.ex}</div>
          </div>
        ))}
      </div>
      <InfoBlock title="Por que funciona?" icon="💡">
        <p>Quando você inclui a opção de desqualificar, o lead para de se defender. Ele sente que você não está tentando empurrar — está tentando AJUDAR. A auto-orientação (denominador da fórmula) cai drasticamente e a confiança dispara.</p>
      </InfoBlock>

      <ExpandableCard title="Direcionamento Real por Programa G4 nos 4 Cenários" badge="ROUTING" badgeColor={COLORS.gold} accent>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>Ao apresentar cenários, direcione com base na dor identificada na Escavação. Cada programa resolve uma dor diferente:</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 8 }}>
            {[
              { programa: "G4 Traction", ticket: "R$ 21.900", perfil: "R$ 1M-R$ 10M, produto validado, preso no operacional", dor: "Falta processo, vende no feeling, depende do dono", cenario: "Cenário 2 — quando a dor é comercial/processo. \"Sua operação depende de você. O Traction estrutura isso em 3 dias + 12 meses de acompanhamento.\"", cor: COLORS.warning, modulos: "7 módulos: Vendas, Marketing, CS, RH, Finanças, Estratégia, Liderança" },
              { programa: "G4 Gestão & Estratégia", ticket: "~R$ 43.000", perfil: "> R$ 10M, busca estratégia 5 anos, governança", dor: "Gestão amadora, sem governança, decisão centralizada", cenario: "Cenário 3 — quando a dor é gestão/liderança. \"Empresa cresceu mas a gestão não acompanhou. O GE é imersão de 4 dias + 90 dias de follow-up.\"", cor: COLORS.info, modulos: "Strategy, Governance, Board, M&A, Cultura, OKRs" },
              { programa: "G4 Scale", ticket: "R$ 68.900/ano", perfil: "> R$ 5M, time formado, decisões de alto impacto", dor: "Crescimento desacelerou, precisa escalar com método", cenario: "Cenário 4 — empresa complexa. \"Seu caso precisa de acompanhamento contínuo. O Scale inclui Scale Meeting trimestral + mentores + comunidade exclusiva.\"", cor: COLORS.gold, modulos: "Scale Meeting trimestral, Mentores, Advisors, Comunidade, COI" },
              { programa: "G4 Club", ticket: "Anuidade premium", perfil: "Top CEOs, donos de empresas referência", dor: "Solidão do topo, quer networking de alto nível", cenario: "Cenário 4 — networking premium. \"Você precisa de pares do mesmo nível. O Club conecta CEOs AAA com Advisors e comunidade exclusiva.\"", cor: "#a78bfa", modulos: "Advisors AAA, Encontros exclusivos, Networking curado" },
            ].map((p, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, color: p.cor, fontSize: 14 }}>{p.programa}</span>
                  <span style={{ fontSize: 11, background: `${p.cor}20`, color: p.cor, padding: "2px 8px", borderRadius: 6, fontWeight: 600 }}>{p.ticket}</span>
                </div>
                <p style={{ fontSize: 11, color: COLORS.dim, marginBottom: 4 }}>Perfil: {p.perfil}</p>
                <p style={{ fontSize: 11, color: COLORS.cream, marginBottom: 4 }}><strong style={{ color: COLORS.error }}>Dor:</strong> {p.dor}</p>
                <p style={{ fontSize: 11, color: COLORS.cream, marginBottom: 4 }}><strong style={{ color: COLORS.gold }}>Módulos:</strong> {p.modulos}</p>
                <div style={{ background: `${p.cor}08`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>{p.cenario}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8, background: `${COLORS.error}10`, borderRadius: 8, padding: 10, fontSize: 11, color: COLORS.cream }}>
            <strong style={{ color: COLORS.error }}>⚠️ REGRA:</strong> Na call de pré-venda (SDR), você NÃO fecha venda nem menciona ticket. Você identifica a dor e direciona para o AE com a recomendação correta de programa. O AE apresenta os 4 cenários com detalhes de investimento.
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="5.5d" meta={SECTION_META["5.5d"]} activeTab={activeTab} filters={filters}>
      {/* 5.5d Receita Previsível + Cold Calling 2.0 */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.5d Receita Previsível — Aaron Ross</h3>
      <InfoBlock title="Cold Calling 2.0 — A Base do SDR Moderno" icon="📊">
        <p>Aaron Ross (Receita Previsível) estabeleceu que a prospecção outbound deve ser SEPARADA do fechamento. O SDR prospecta e qualifica; o AE (closer) fecha. Essa divisão aumenta a previsibilidade do pipeline.</p>
        <div style={{ marginTop: 8 }}>
          <p style={{ fontSize: 12, color: COLORS.cream }}><strong style={{ color: COLORS.success }}>Cold Calling 2.0:</strong> Não ligar "frio" sem contexto. Usar pesquisa + gatilho + personalização antes de cada contato.</p>
          <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}><strong style={{ color: COLORS.warning }}>Especialização:</strong> SDR = diagnóstico e agendamento. NUNCA tente fechar venda de produto na call de pré-venda.</p>
          <p style={{ fontSize: 12, color: COLORS.cream, marginTop: 4 }}><strong style={{ color: COLORS.gold }}>Métricas:</strong> Volume de calls + taxa de conversão + qualidade dos agendamentos. Pipeline previsível = receita previsível.</p>
        </div>
      </InfoBlock>

      <ExpandableCard title="Cadência do SDR Eficiente — Padrão 2-1/2/2-1" badge="CADÊNCIA" badgeColor={COLORS.success}>
        <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>A cadência ideal combina múltiplos canais em sequência estratégica. O padrão <strong style={{ color: COLORS.gold }}>2-1/2/2-1</strong> maximiza toques sem irritar o lead:</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 8, marginBottom: 10 }}>
            {[
              { dia: "Dia 1", acao: "2 toques", detalhe: "LinkedIn (conexão + mensagem) + E-mail personalizado com gatilho", cor: COLORS.info },
              { dia: "Dia 2", acao: "1 toque", detalhe: "Ligação (pesquisa pré-call feita). Se não atender, deixar voicemail de 20s.", cor: COLORS.success },
              { dia: "Dia 4", acao: "2 toques", detalhe: "E-mail follow-up (valor, não cobrança) + WhatsApp (se tiver permissão).", cor: COLORS.warning },
              { dia: "Dia 7", acao: "2 toques", detalhe: "Ligação + LinkedIn (comentar post/engajar conteúdo dele). Personalização extrema.", cor: COLORS.gold },
              { dia: "Dia 10", acao: "1 toque", detalhe: "E-mail de break-up: \"Vou parar de entrar em contato. Se fizer sentido no futuro...\"", cor: COLORS.error },
            ].map((d, i) => (
              <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${d.cor}40`, borderRadius: 10, padding: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, color: d.cor, fontSize: 13 }}>{d.dia}</span>
                  <span style={{ fontSize: 10, color: d.cor }}>{d.acao}</span>
                </div>
                <p style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.4 }}>{d.detalhe}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={{ background: `${COLORS.success}10`, borderRadius: 8, padding: 10 }}>
              <strong style={{ color: COLORS.success, fontSize: 12 }}>Regras de Ouro:</strong>
              <ul style={{ margin: "4px 0 0 12px", fontSize: 11, color: COLORS.cream }}>
                <li>Sempre pesquisar ANTES de ligar (LinkedIn, site, notícias)</li>
                <li>Cada toque deve agregar valor — não cobrar resposta</li>
                <li>Personalizar CADA mensagem com contexto do lead</li>
                <li>Break-up genuíno — se ele voltar, você tem frame forte</li>
              </ul>
            </div>
            <div style={{ background: `${COLORS.error}10`, borderRadius: 8, padding: 10 }}>
              <strong style={{ color: COLORS.error, fontSize: 12 }}>Erros Comuns:</strong>
              <ul style={{ margin: "4px 0 0 12px", fontSize: 11, color: COLORS.cream }}>
                <li>Ligar sem pesquisa (cold call puro = taxa de 2%)</li>
                <li>Enviar e-mail genérico/template sem personalização</li>
                <li>Cadência agressiva demais (3+ toques/dia)</li>
                <li>Desistir cedo (média de 8 toques para conversão)</li>
              </ul>
            </div>
          </div>
        </div>
      </ExpandableCard>

      </SubSection>
      <SubSection id="5.6" meta={SECTION_META["5.6"]} activeTab={activeTab} filters={filters}>
      {/* 5.6 Scorecard */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.6 Scorecard de Autoavaliação</h3>
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <span style={{ fontSize: 24, fontWeight: 700, color: typeof weightedAvg === "number" || weightedAvg !== "—" ? (parseFloat(weightedAvg) >= 7 ? COLORS.success : parseFloat(weightedAvg) >= 5 ? COLORS.warning : COLORS.error) : COLORS.dim }}>{weightedAvg}</span>
            <span style={{ fontSize: 12, color: COLORS.textSec, marginLeft: 8 }}>nota ponderada (Implicação peso 2x)</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={saveToHistory} style={{ ...btnStyle, background: COLORS.gold, color: COLORS.bg }}>Salvar</button>
            <button onClick={resetScores} style={{ ...btnStyle, background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}` }}>Resetar</button>
          </div>
        </div>
        {weakest && <div style={{ fontSize: 12, color: COLORS.error, marginBottom: 12 }}>Elo mais fraco: <strong>{weakest}</strong> — foque nisso na próxima call.</div>}
        {phases.map(p => (
          <PillarCard key={p.id} name={p.name} description={`Peso: ${p.weight}x`} score={scores[p.id]} onScoreChange={(val) => updateScore(p.id, val)} />
        ))}
      </div>

      {history.length > 0 && (
        <InfoBlock title={`Histórico (${history.length} registros)`} icon="📈">
          <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 60, marginTop: 8 }}>
            {history.map((h, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <span style={{ fontSize: 9, color: COLORS.gold }}>{h.avg}</span>
                <div style={{ width: "100%", background: h.avg >= 7 ? COLORS.success : h.avg >= 5 ? COLORS.warning : COLORS.error, height: `${h.avg * 6}px`, borderRadius: 3, minHeight: 2 }} />
                <span style={{ fontSize: 8, color: COLORS.dim }}>{h.date.slice(0, 5)}</span>
              </div>
            ))}
          </div>
        </InfoBlock>
      )}

      </SubSection>

      {/* ═══ 5.8 SPICED — Framework Oficial G4 ═══ */}
      <SubSection id="5.8" meta={SECTION_META["5.8"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.8 SPICED — Framework Oficial G4</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        <strong style={{ color: COLORS.gold }}>SPICED</strong> é o framework de qualificação usado oficialmente no <strong style={{ color: COLORS.cream }}>G4 Business</strong>. Evolução do SPIN: inclui Critical Event (urgência real), Emotion (sentimento) e Decision Criteria + Delivery (fechamento com firmeza). Aplicar nessa ordem previne as duas maiores falhas: descobrir tarde que não é decisor e fechar sem saber os critérios dele.
      </p>
      <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
        {SPICED_DATA.map((s, i) => (
          <div key={i} style={{ background: `linear-gradient(135deg,${COLORS.bgCard},${s.cor}08)`, border: `1px solid ${s.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 44, height: 44, borderRadius: 8, background: s.cor, color: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, fontFamily: "'Libre Baskerville',serif" }}>{s.letra}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: s.cor }}>{s.icon} {s.nome}</div>
                <div style={{ fontSize: 11, color: COLORS.textSec, marginTop: 2 }}>{s.resumo}</div>
              </div>
            </div>
            <div style={{ background: `${s.cor}08`, borderRadius: 8, padding: 10, marginTop: 8 }}>
              <div style={{ fontSize: 10, color: s.cor, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>🔑 Perguntas-chave</div>
              {s.perguntasChave.map((q, j) => (
                <div key={j} style={{ fontSize: 12, color: COLORS.cream, padding: "3px 0", lineHeight: 1.5 }}>• {q}</div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
              <div style={{ background: `${COLORS.error}10`, borderRadius: 6, padding: 8, fontSize: 11 }}>
                <strong style={{ color: COLORS.error }}>⚠️ Erro comum:</strong> <span style={{ color: COLORS.cream }}>{s.erroComum}</span>
              </div>
              <div style={{ background: `${COLORS.gold}10`, borderRadius: 6, padding: 8, fontSize: 11 }}>
                <strong style={{ color: COLORS.gold }}>💡 Dica:</strong> <span style={{ color: COLORS.cream }}>{s.dica}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* SPICED Journey — visualização horizontal do fluxo S→P→I→C→E→D */}
      <div style={{ marginTop: 20, marginBottom: 20, background: `linear-gradient(135deg, ${COLORS.bgCard} 0%, ${COLORS.gold}06 100%)`, border: `1px solid ${COLORS.gold}30`, borderRadius: 14, padding: 16, overflowX: "auto" }}>
        <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>🧭 SPICED Journey — A Viagem Completa</div>
        <svg viewBox="0 0 880 170" style={{ width: "100%", height: "auto", minWidth: 720 }} xmlns="http://www.w3.org/2000/svg">
          {/* Background wave */}
          <defs>
            <linearGradient id="spicedGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5b8def" stopOpacity="0.3" />
              <stop offset="16%" stopColor="#ef4444" stopOpacity="0.35" />
              <stop offset="33%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#a855f7" stopOpacity="0.4" />
              <stop offset="67%" stopColor="#ec4899" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          {/* Connecting path — emotional arc */}
          <path d="M 50 100 Q 150 90 250 85 T 450 60 T 650 75 T 850 100" stroke="url(#spicedGrad)" strokeWidth="3" fill="none" strokeLinecap="round" />

          {/* 6 stages */}
          {[
            { x: 50, letter: "S", color: "#5b8def", name: "Situation", sub: "Contexto + Decisão" },
            { x: 210, letter: "P", color: "#ef4444", name: "Pain", sub: "Dor raiz quantificada" },
            { x: 370, letter: "I", color: "#f59e0b", name: "Impact", sub: "R$ + Emocional" },
            { x: 530, letter: "C", color: "#a855f7", name: "Critical", sub: "Urgência real" },
            { x: 690, letter: "E", color: "#ec4899", name: "Emotion", sub: "Move a decisão" },
            { x: 850, letter: "D", color: "#22c55e", name: "Delivery", sub: "Fechamento firme" },
          ].map((s, i) => (
            <g key={i}>
              <circle cx={s.x} cy={85 + (i === 2 ? -25 : i === 3 ? -10 : i === 4 ? 0 : 5)} r="28" fill={s.color} opacity="0.15" stroke={s.color} strokeWidth="2" />
              <text x={s.x} y={93 + (i === 2 ? -25 : i === 3 ? -10 : i === 4 ? 0 : 5)} textAnchor="middle" fontSize="22" fontWeight="700" fill={s.color} fontFamily="'Libre Baskerville',serif">{s.letter}</text>
              <text x={s.x} y={140} textAnchor="middle" fontSize="12" fontWeight="700" fill={COLORS.cream}>{s.name}</text>
              <text x={s.x} y={158} textAnchor="middle" fontSize="10" fontWeight="600" fill={COLORS.cream} opacity="0.7">{s.sub}</text>
            </g>
          ))}
        </svg>
        <p style={{ fontSize: 10, color: COLORS.textSec, marginTop: 8, fontStyle: "italic", lineHeight: 1.5 }}>
          A jornada começa racional (S) → desce para dor (P) → sobe para impacto financeiro (I) → pico emocional em Critical Event + Emotion → aterrissa no Delivery firme.
        </p>
      </div>

      {/* Montanha-Russa Emocional — tom ao longo das 9 fases */}
      <div style={{ marginBottom: 20, background: `linear-gradient(135deg, ${COLORS.bgCard} 0%, ${COLORS.error}04 50%, ${COLORS.success}04 100%)`, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 16, overflowX: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>🎢 Montanha-Russa Emocional — 9 Fases G4</div>
          <div style={{ fontSize: 10, color: COLORS.textSec, fontStyle: "italic" }}>Eixo Y = intensidade emocional · Eixo X = tempo</div>
        </div>
        <svg viewBox="0 0 880 240" style={{ width: "100%", height: "auto", minWidth: 720 }} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rollerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#ef4444" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="rollerLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5b8def" />
              <stop offset="30%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#a855f7" />
              <stop offset="75%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
          {/* Horizontal zone lines */}
          <line x1="40" y1="60" x2="860" y2="60" stroke={COLORS.border} strokeWidth="1" strokeDasharray="3,3" />
          <line x1="40" y1="120" x2="860" y2="120" stroke={COLORS.border} strokeWidth="1" strokeDasharray="3,3" />
          <line x1="40" y1="180" x2="860" y2="180" stroke={COLORS.border} strokeWidth="1" strokeDasharray="3,3" />
          <text x="34" y="64" fontSize="10" fontWeight="700" fill={COLORS.cream} textAnchor="end" letterSpacing="0.5">PICO</text>
          <text x="34" y="124" fontSize="10" fontWeight="700" fill={COLORS.cream} textAnchor="end" letterSpacing="0.5">MÉDIO</text>
          <text x="34" y="184" fontSize="10" fontWeight="700" fill={COLORS.cream} textAnchor="end" letterSpacing="0.5">BASE</text>

          {/* Emotion curve — sobe progressivamente até PICO em Implicação (x=570, y=50), depois desce
              gradualmente até assentar no Delivery firme. */}
          <path
            d="M 50 180 Q 110 172 160 165 T 260 145 Q 310 130 360 120 Q 420 100 480 85 Q 530 65 570 50 Q 620 60 660 70 Q 705 90 750 110 Q 795 120 840 130"
            stroke="url(#rollerLine)" strokeWidth="3" fill="none" strokeLinecap="round"
          />
          <path
            d="M 50 180 Q 110 172 160 165 T 260 145 Q 310 130 360 120 Q 420 100 480 85 Q 530 65 570 50 Q 620 60 660 70 Q 705 90 750 110 Q 795 120 840 130 L 840 220 L 50 220 Z"
            fill="url(#rollerGrad)" opacity="0.3"
          />

          {/* Phase markers — posicionados sobre a curva, refletindo a jornada emocional */}
          {[
            { x: 50, y: 180, label: "Pré-Call", sub: "Foco", color: "#64748b" },
            { x: 160, y: 165, label: "Abertura", sub: "Certeza calma", color: "#5b8def" },
            { x: 260, y: 145, label: "Espelhamento", sub: "Curioso ↗", color: "#22d3ee" },
            { x: 360, y: 120, label: "Situação", sub: "Declarativo", color: "#f59e0b" },
            { x: 480, y: 85, label: "3 Porquês", sub: "Escavando ↗", color: "#ef4444" },
            { x: 570, y: 50, label: "Implicação", sub: "PICO ⭐", color: "#dc2626" },
            { x: 660, y: 70, label: "Urgência", sub: "Palavras dele", color: "#a855f7" },
            { x: 750, y: 110, label: "Alinhamento", sub: "Esperança ↘", color: "#ec4899" },
            { x: 840, y: 130, label: "Delivery", sub: "Firme ↘", color: "#22c55e" },
          ].map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="6" fill={p.color} stroke={COLORS.bg} strokeWidth="2" />
              <text x={p.x} y={208} textAnchor="middle" fontSize="10" fontWeight="700" fill={COLORS.cream}>{p.label}</text>
              <text x={p.x} y={222} textAnchor="middle" fontSize="9" fontWeight="600" fill={p.color}>{p.sub}</text>
            </g>
          ))}
        </svg>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
          <div style={{ background: `${COLORS.error}10`, borderRadius: 6, padding: 8, fontSize: 10 }}>
            <strong style={{ color: COLORS.error }}>⬆ PICO (Implicação):</strong> <span style={{ color: COLORS.cream }}>Momento mais emocional. Palavras sensoriais. Silêncio 5s após número.</span>
          </div>
          <div style={{ background: `${COLORS.warning}10`, borderRadius: 6, padding: 8, fontSize: 10 }}>
            <strong style={{ color: COLORS.warning }}>⬇ VIRADA (Alinhamento):</strong> <span style={{ color: COLORS.cream }}>Emoção desce para esperança. Lead = herói, você = guia.</span>
          </div>
          <div style={{ background: `${COLORS.success}10`, borderRadius: 6, padding: 8, fontSize: 10 }}>
            <strong style={{ color: COLORS.success }}>→ ATERRISSAGEM (Delivery):</strong> <span style={{ color: COLORS.cream }}>Certeza Absoluta. Escolha binária. Silêncio total pós-oferta.</span>
          </div>
        </div>
      </div>
      </SubSection>

      {/* ═══ 5.9 — 3 Perguntas Indispensáveis ═══ */}
      <SubSection id="5.9" meta={SECTION_META["5.9"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.9 As 3 Perguntas Indispensáveis</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        Toda call G4 de alta conversão tem <strong style={{ color: COLORS.gold }}>essas 3 perguntas</strong>. Se qualquer uma ficou de fora, a call foi incompleta — sua conversão cai 40-60%. Treine até fazer com naturalidade.
      </p>
      <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
        {TRES_PERGUNTAS_INDISPENSAVEIS.map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}30`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.gold, color: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, flexShrink: 0, fontFamily: "'Libre Baskerville',serif" }}>{p.num}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold, lineHeight: 1.5, marginBottom: 6 }}>{p.pergunta}</div>
                <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 6 }}>
                  <strong style={{ color: COLORS.cream }}>Fase:</strong> {p.fase} · <strong style={{ color: COLORS.cream }}>Quando:</strong> {p.quando}
                </div>
                <div style={{ background: `${COLORS.info}10`, borderRadius: 6, padding: 8, fontSize: 11, marginBottom: 6 }}>
                  <strong style={{ color: COLORS.info }}>🎯 Objetivo:</strong> <span style={{ color: COLORS.cream }}>{p.objetivo}</span>
                </div>
                <div style={{ background: `${COLORS.error}10`, borderRadius: 6, padding: 8, fontSize: 11 }}>
                  <strong style={{ color: COLORS.error }}>⚠️ Se ele não responder:</strong> <span style={{ color: COLORS.cream }}>{p.seNaoResponder}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      </SubSection>

      {/* ═══ 5.10 — Pergunta Conectora ═══ */}
      <SubSection id="5.10" meta={SECTION_META["5.10"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.10 Pergunta Conectora — A Ponte Abertura → Situação</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        {PERGUNTA_CONECTORA.conceito} <strong style={{ color: COLORS.gold }}>Regra:</strong> {PERGUNTA_CONECTORA.regra}
      </p>
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>📋 Exemplos por cenário</div>
        <div style={{ display: "grid", gap: 8 }}>
          {PERGUNTA_CONECTORA.exemplos.map((e, i) => (
            <div key={i} style={{ background: `${COLORS.info}08`, borderRadius: 8, padding: 10, borderLeft: `3px solid ${COLORS.info}` }}>
              <div style={{ fontSize: 10, color: COLORS.info, fontWeight: 700, marginBottom: 4 }}>GATILHO: {e.gatilho}</div>
              <div style={{ fontSize: 13, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.5 }}>{e.pergunta}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ background: `${COLORS.error}10`, border: `1px solid ${COLORS.error}30`, borderRadius: 8, padding: 10, fontSize: 11, color: COLORS.cream }}>
        <strong style={{ color: COLORS.error }}>⚠️ Erro comum:</strong> {PERGUNTA_CONECTORA.erroComum}
      </div>
      </SubSection>

      {/* ═══ 5.11 — Dor Genérica vs Específica ═══ */}
      <SubSection id="5.11" meta={SECTION_META["5.11"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.11 Dor Genérica vs. Dor Específica</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        {DOR_GENERICA_ESPECIFICA.conceito} <strong style={{ color: COLORS.gold }}>Regra:</strong> {DOR_GENERICA_ESPECIFICA.regra}
      </p>
      <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
        {DOR_GENERICA_ESPECIFICA.comparacao.map((c, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 10, alignItems: "stretch" }}>
            <div style={{ background: `${COLORS.error}10`, border: `1px solid ${COLORS.error}30`, borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 9, color: COLORS.error, fontWeight: 700, marginBottom: 4, letterSpacing: 1 }}>GENÉRICA (não vende)</div>
              <div style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5 }}>{c.generica}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", color: COLORS.gold, fontSize: 16 }}>→</div>
            <div style={{ background: `${COLORS.success}10`, border: `1px solid ${COLORS.success}30`, borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 9, color: COLORS.success, fontWeight: 700, marginBottom: 4, letterSpacing: 1 }}>ESPECÍFICA (vende)</div>
              <div style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5 }}>{c.especifica}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: `${COLORS.warning}10`, border: `1px solid ${COLORS.warning}30`, borderRadius: 8, padding: 10, fontSize: 11, color: COLORS.cream }}>
        <strong style={{ color: COLORS.warning }}>💡 Dica:</strong> {DOR_GENERICA_ESPECIFICA.dica}
      </div>
      </SubSection>

      {/* ═══ 5.12 — 6 Pilares Mentais Expandidos ═══ */}
      <SubSection id="5.12" meta={SECTION_META["5.12"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.12 Os 6 Pilares Mentais do SDR de Elite</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        Antes da técnica, vem a mentalidade. Os <strong style={{ color: COLORS.gold }}>6 pilares mentais</strong> são o que diferencia SDR de elite de SDR médio. SDR com técnica mas sem mentalidade certa soa como call center. SDR com mentalidade mas sem técnica soa como papo-furado. Os dois juntos = o SDR G4.
      </p>
      <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
        {SIX_PILARES_MENTAIS.map((p, i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${p.cor}40`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: p.cor, color: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, flexShrink: 0, fontFamily: "'Libre Baskerville',serif" }}>{p.num}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: p.cor }}>{p.nome}</div>
                <div style={{ fontSize: 12, color: COLORS.cream, marginTop: 4, lineHeight: 1.5 }}>{p.principio}</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
              <div style={{ background: `${p.cor}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>
                <strong style={{ color: p.cor }}>Como aplicar:</strong> {p.comoAplicar}
              </div>
              <div style={{ background: `${COLORS.error}10`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}>
                <strong style={{ color: COLORS.error }}>Erro comum:</strong> {p.erroComum}
              </div>
            </div>
            <div style={{ marginTop: 8, padding: 8, background: `${COLORS.gold}10`, borderRadius: 6, fontSize: 12, fontStyle: "italic", color: COLORS.gold, textAlign: "center" }}>
              {p.fraseMantra}
            </div>
          </div>
        ))}
      </div>
      </SubSection>

      {/* ═══ 5.13 — Números Oficiais G4 ═══ */}
      <SubSection id="5.13" meta={SECTION_META["5.13"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.13 Números Oficiais G4 Business</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        Dados reais para ancorar autoridade, quebrar objeções e dar contexto de escala. Memorize — esses números fazem parte do pitch.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10, marginBottom: 16 }}>
        {Object.entries({
          "🎯 Portfólio": G4_OFFICIAL_NUMBERS.solucoes,
          "💰 Faixa de Ticket": G4_OFFICIAL_NUMBERS.ticketRange,
          "👥 Empresários G4": G4_OFFICIAL_NUMBERS.empresarios,
          "📈 Crescimento G4": G4_OFFICIAL_NUMBERS.crescimento,
          "🎖️ Conv. SDR Elite": G4_OFFICIAL_NUMBERS.convSDR,
          "📞 Volume/Dia SDR": G4_OFFICIAL_NUMBERS.volumeDia,
          "⏰ Janela de Agendamento": G4_OFFICIAL_NUMBERS.cicloAgendamento,
          "🚫 No-show Máx.": G4_OFFICIAL_NUMBERS.noShowMax,
          "⏱️ Tempo Call": G4_OFFICIAL_NUMBERS.tempoCallIdeal,
        }).map(([k, v], i) => (
          <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}30`, borderRadius: 10, padding: 12 }}>
            <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{k}</div>
            <div style={{ fontSize: 13, color: COLORS.cream, fontWeight: 600, lineHeight: 1.4 }}>{v}</div>
          </div>
        ))}
      </div>
      </SubSection>

      {/* ═══ 5.14 — PF vs PJ ═══ */}
      <SubSection id="5.14" meta={SECTION_META["5.14"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.14 PF vs PJ — Adaptação de Pitch</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        {PF_VS_PJ.conceito} <strong style={{ color: COLORS.gold }}>{PF_VS_PJ.regra}</strong>
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12, marginBottom: 12 }}>
        <div style={{ background: `linear-gradient(135deg,${COLORS.bgCard},${COLORS.info}08)`, border: `1px solid ${COLORS.info}40`, borderRadius: 12, padding: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.info, marginBottom: 8 }}>👤 {PF_VS_PJ.pf.titulo}</div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {PF_VS_PJ.pf.caracteristicas.map((c, i) => (
              <li key={i} style={{ fontSize: 11, color: COLORS.cream, padding: "3px 0", paddingLeft: 12, position: "relative" }}>
                <span style={{ position: "absolute", left: 0, color: COLORS.info }}>•</span>{c}
              </li>
            ))}
          </ul>
          <div style={{ background: `${COLORS.info}10`, borderRadius: 6, padding: 8, marginTop: 8, fontSize: 11, color: COLORS.cream }}>
            <strong style={{ color: COLORS.info }}>Abordagem:</strong> {PF_VS_PJ.pf.abordagem}
          </div>
          <div style={{ background: `${COLORS.gold}10`, borderRadius: 6, padding: 8, marginTop: 6, fontSize: 11, color: COLORS.cream }}>
            <strong style={{ color: COLORS.gold }}>Ancoragem:</strong> {PF_VS_PJ.pf.ancoragem}
          </div>
        </div>
        <div style={{ background: `linear-gradient(135deg,${COLORS.bgCard},${COLORS.success}08)`, border: `1px solid ${COLORS.success}40`, borderRadius: 12, padding: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.success, marginBottom: 8 }}>🏢 {PF_VS_PJ.pj.titulo}</div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {PF_VS_PJ.pj.caracteristicas.map((c, i) => (
              <li key={i} style={{ fontSize: 11, color: COLORS.cream, padding: "3px 0", paddingLeft: 12, position: "relative" }}>
                <span style={{ position: "absolute", left: 0, color: COLORS.success }}>•</span>{c}
              </li>
            ))}
          </ul>
          <div style={{ background: `${COLORS.success}10`, borderRadius: 6, padding: 8, marginTop: 8, fontSize: 11, color: COLORS.cream }}>
            <strong style={{ color: COLORS.success }}>Abordagem:</strong> {PF_VS_PJ.pj.abordagem}
          </div>
          <div style={{ background: `${COLORS.gold}10`, borderRadius: 6, padding: 8, marginTop: 6, fontSize: 11, color: COLORS.cream }}>
            <strong style={{ color: COLORS.gold }}>Ancoragem:</strong> {PF_VS_PJ.pj.ancoragem}
          </div>
        </div>
      </div>
      </SubSection>

      {/* ═══ 5.15 — Biblioteca Metodológica 20+ ═══ */}
      <SubSection id="5.15" meta={SECTION_META["5.15"]} activeTab={activeTab} filters={filters}>
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 8, marginTop: 32 }}>5.15 Biblioteca Metodológica — 20+ Frameworks</h3>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
        Toda metodologia que usamos — com <strong style={{ color: COLORS.gold }}>autor, livro, conceito-chave, aplicação no G4 e quando usar</strong>. Expandível para revisão rápida antes da call.
      </p>
      <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
        {METHODOLOGY_LIBRARY.map((m, i) => (
          <ExpandableCard key={i} title={`${m.icon} ${m.nome}`} badge={m.autor} badgeColor={COLORS.gold}>
            <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 6 }}><strong style={{ color: COLORS.cream }}>📖 Livro:</strong> {m.livro}</div>
            <div style={{ fontSize: 12, color: COLORS.cream, marginBottom: 8, lineHeight: 1.5 }}><strong style={{ color: COLORS.gold }}>Conceito:</strong> {m.conceito}</div>
            <div style={{ background: `${COLORS.info}08`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream, marginBottom: 6 }}><strong style={{ color: COLORS.info }}>🎯 Aplicação no G4:</strong> {m.aplicacaoG4}</div>
            <div style={{ background: `${COLORS.success}08`, borderRadius: 6, padding: 8, fontSize: 11, color: COLORS.cream }}><strong style={{ color: COLORS.success }}>⏰ Quando usar:</strong> {m.quandoUsar}</div>
          </ExpandableCard>
        ))}
      </div>
      </SubSection>

      <SubSection id="5.7" meta={SECTION_META["5.7"]} activeTab={activeTab} filters={filters}>
      {/* 5.7 Quick Reference Card */}
      <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream, marginBottom: 16, marginTop: 24 }}>5.7 Quick Reference Card</h3>
      <div style={{ background: `linear-gradient(135deg,${COLORS.bgCard},${COLORS.bg})`, border: `2px solid ${COLORS.gold}40`, borderRadius: 16, padding: 16 }}>
        <div style={{ textAlign: "center", fontSize: 10, color: COLORS.gold, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>TRIADE G4 + SPICED — REFERÊNCIA RÁPIDA</div>
        {[
          { icon: "🧘", fase: "PRÉ-CALL", time: "30s antes", acao: "Frame do Prêmio + respiração 4-7-8 → \"Eu sou o filtro\"" },
          { icon: "🎯", fase: "ABERTURA", time: "0-30s", acao: "Ethos + regra dos 4s (Belfort) → \"Ser o filtro, não o vendedor\"" },
          { icon: "🪞", fase: "ESPELHAMENTO", time: "30-60s", acao: "Voss: repetir 2-3 últimas palavras + silêncio → lead se abre" },
          { icon: "🔍", fase: "SITUAÇÃO+D", time: "1:00-2:00", acao: "SPICED-S+D → cenário + quem decide (sócio?)" },
          { icon: "⛏️", fase: "ESCAVAÇÃO", time: "2:00-3:30", acao: "SPICED-P + 3 Porquês → causa raiz específica (não genérica)" },
          { icon: "💥", fase: "IMPLICAÇÃO ⭐", time: "3:30-5:30", acao: "SPICED-I + Pathos → fazer SENTIR perda (2,5x Kahneman)" },
          { icon: "⚡", fase: "URGÊNCIA", time: "5:30-6:10", acao: "SPICED-C + Maiêutica → \"É isso mesmo\" (Voss)" },
          { icon: "🎤", fase: "ALINHAMENTO+70", time: "6:10-6:40", acao: "Pitch das 70 soluções + ancoragem R$3K-R$300K" },
          { icon: "🤝", fase: "DELIVERY", time: "6:40-7:40", acao: "SPICED-D + Escolha Calibrada → firmeza médica + 3 MCs" },
          { icon: "🛡️", fase: "OBJEÇÕES", time: "qualquer", acao: "Stack 6 Camadas → Ledge → Label → Reframe → iFood → Elenchus" },
        ].map((f, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: i < 9 ? `1px solid ${COLORS.border}30` : "none" }}>
            <span style={{ fontSize: 16 }}>{f.icon}</span>
            <span style={{ fontWeight: 700, color: COLORS.gold, fontSize: 12, minWidth: 100 }}>{f.fase}</span>
            <span style={{ fontSize: 11, color: COLORS.dim, minWidth: 60 }}>({f.time})</span>
            <span style={{ fontSize: 12, color: COLORS.cream, flex: 1 }}>{f.acao}</span>
          </div>
        ))}
        <div style={{ textAlign: "center", marginTop: 12, fontSize: 11, color: COLORS.gold, fontStyle: "italic" }}>
          "Lead falando a dor = 70x mais poderoso" · SILÊNCIO após implicação · Palavras DELE · Nunca "mas" · Nunca "quer agendar?"
        </div>
      </div>
      </SubSection>
      </div>
      <SectionSidebar sectionId="framework" activeTab={activeTab} filters={filters} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION 6: MODO CALL — Assistente em Tempo Real
// ═══════════════════════════════════════════════════════════════

// Estratégia de tempo: 7min IDEAL · 8min OK · 11min MÁXIMO ABSOLUTO
const CALL_TIME_IDEAL = 420;  // 7 min
const CALL_TIME_OK = 480;     // 8 min (ainda dentro do aceitável)
const CALL_TIME_MAX = 660;    // 11 min (limite absoluto)

// ═══════════════════════════════════════════════════════════════
// DADOS OFICIAIS G4 BUSINESS — extraídos diretamente do treinamento
// ═══════════════════════════════════════════════════════════════

const G4_OFFICIAL_NUMBERS = {
  solucoes: "70+ soluções no portfólio",
  ticketRange: "R$ 3 mil a R$ 300 mil",
  empresarios: "55.000+ empresários treinados",
  crescimento: "120% de crescimento ano a ano",
  convSDR: "35-40% (SDR de elite G4) vs média mercado 10-15%",
  volumeDia: "8-10 empresários qualificados por dia por SDR",
  cicloAgendamento: "Máx 72h entre call e reunião (janela quente)",
  noShowMax: "Máx 15% (acima disso, problema de qualificação)",
  tempoCallIdeal: "7min ideal · 8min OK · 11min limite absoluto",
};

const SPICED_DATA = [
  { letra: "S", nome: "Situation + Decision", cor: COLORS.info, icon: "📍",
    resumo: "Contexto atual + quem decide. Fundir S (situação) e D (decision) evita a armadilha de falar com não-decisor.",
    perguntasChave: ["Quem mais participa da decisão?", "Como funcionam as decisões dessa magnitude aí?", "Além de você, quem precisa estar envolvido?"],
    erroComum: "Gastar 3 minutos mapeando situação sem confirmar se é decisor. Se não for, a call inteira vira perda.",
    dica: "Identifique em 60s: decisor solo, decisão compartilhada (sócio) ou não-decisor. Isso define TODO o resto da call." },
  { letra: "P", nome: "Pain", cor: COLORS.error, icon: "🩸",
    resumo: "Dor real, não dor genérica. 'Quero crescer' não é dor — é vontade. Dor é 'perco R$40K/mês porque vendedor não fecha'.",
    perguntasChave: ["O que especificamente te trava?", "Onde dói mais hoje?", "O que não tá funcionando como deveria?"],
    erroComum: "Aceitar 'quero escalar' como dor. Isso é objetivo, não dor. Desça até a causa raiz com 3 Porquês.",
    dica: "Dor Genérica = sintoma público. Dor Específica = causa raiz privada. Só a segunda vende." },
  { letra: "I", nome: "Impact", cor: COLORS.warning, icon: "💥",
    resumo: "Quantificar a dor em R$, tempo, pessoas, reputação. Sem número, não há urgência real.",
    perguntasChave: ["Quanto fica na mesa por mês? Em reais?", "Se isso continuar 12 meses, onde você vai estar?", "Quantas horas/semana isso consome?"],
    erroComum: "Aceitar impacto vago ('bastante', 'muito'). Force o número ou ofereça ancoragem: 'tá mais pra R$10K, R$50K ou R$100K por mês?'",
    dica: "Aversão à Perda (Kahneman) = 2,5x mais forte que ganho. Enquadre TUDO como perda já acontecendo." },
  { letra: "C", nome: "Critical Event", cor: "#a78bfa", icon: "⚡",
    resumo: "O momento/prazo que cria urgência REAL. Sem Critical Event, lead procrastina eternamente.",
    perguntasChave: ["O que acontece se não resolver nos próximos 90 dias?", "Tem algum evento, meta ou prazo que pressiona isso?", "Por que resolver AGORA e não daqui 6 meses?"],
    erroComum: "Inventar urgência artificial ('oferta termina hoje'). Critical Event REAL vem do mundo dele — feira, rodada, meta, saída de sócio, IPO.",
    dica: "Pergunta de ouro: 'Daqui 12 meses, se NADA mudar, onde você estará?' Silêncio 5s." },
  { letra: "E", nome: "Emotion", cor: COLORS.gold, icon: "❤️",
    resumo: "O sentimento por trás da dor — raiva, vergonha, medo, frustração, culpa. Empresário compra EMOCIONAL, justifica racional.",
    perguntasChave: ["Como isso te afeta na segunda-feira de manhã?", "O que você sente quando pensa nisso?", "Tá te tirando o sono?"],
    erroComum: "Ignorar o lado emocional por 'profissionalismo'. Os números convencem a mente; a emoção faz agir.",
    dica: "Rótulo Voss: 'Parece que isso tá pesando bastante...' → silêncio. Lead verbaliza sozinho." },
  { letra: "D", nome: "Decision Criteria + Delivery", cor: COLORS.success, icon: "🎯",
    resumo: "Critérios de decisão DELE + como entregar a proposta com firmeza. Fase final: Delivery (não 'Ponte') requer postura de médico, não de vendedor.",
    perguntasChave: ["O que precisa estar numa solução pra você dizer SIM?", "Com quem você compararia essa decisão?", "O que te faria falar NÃO?"],
    erroComum: "Pular Decision Criteria e partir pro pitch. Sem saber os critérios dele, o pitch é tiro no escuro.",
    dica: "Delivery = firmeza, não entusiasmo vendedor. 'Aqui é o caminho' > 'Você vai adorar'. Autoridade > Empolgação." },
];

const TRES_PERGUNTAS_INDISPENSAVEIS = [
  { num: 1, pergunta: "\"Por que você decidiu buscar o G4 AGORA e não há 6 meses ou daqui 6 meses?\"",
    objetivo: "Extrair o GATILHO real — o que mudou. Sem gatilho, não há urgência.",
    quando: "Nos primeiros 90 segundos da call (logo após abertura).",
    seNaoResponder: "Lead dá resposta genérica ('quero crescer') → re-perguntar: 'Entendo. Mas AGORA especificamente — algo mudou no último mês?'",
    fase: "Situação" },
  { num: 2, pergunta: "\"Se nada mudar nos próximos 12 meses, onde você estará?\"",
    objetivo: "Criar Critical Event psicológico. Projeção no futuro acende aversão à perda.",
    quando: "Após mapear a dor, antes de fechar a implicação.",
    seNaoResponder: "Lead otimista demais ('vai dar certo') → 'Ok, e se der errado? Qual é o pior cenário realista?'",
    fase: "Implicação" },
  { num: 3, pergunta: "\"O que precisa acontecer nessa conversa pra você dizer SIM pra próxima etapa?\"",
    objetivo: "Maiêutica Final: ELE verbaliza o critério. Decisão é dele, não sua.",
    quando: "Após urgência validada, antes de oferecer horários.",
    seNaoResponder: "Lead evasivo → 'Não precisa ser exato. O que te deixaria confortável em seguir?'",
    fase: "Urgência → Ponte/Delivery" },
];

const PERGUNTA_CONECTORA = {
  conceito: "Pergunta de 3-7 segundos que conecta abertura → situação sem ranger. Personalizada ao lead.",
  regra: "Baseada em algo REAL do lead (site, LinkedIn, material baixado, evento). Nunca genérica.",
  exemplos: [
    { gatilho: "Lead baixou material sobre Gestão Comercial", pergunta: "\"Vi que você baixou nosso material de comercial — tá mexendo em time de vendas agora?\"" },
    { gatilho: "Empresa tem 50+ funcionários no LinkedIn", pergunta: "\"Você tá com quase 60 no time hoje — onde mais dói: comercial, gestão ou gente?\"" },
    { gatilho: "Lead veio de evento G4", pergunta: "\"Você esteve no G4 Summit em [mês]. O que mais te marcou de lá?\"" },
    { gatilho: "Empresa em setor específico", pergunta: "\"No [setor], o cenário tá apertado. Tô conversando com vários donos — qual é TUA leitura hoje?\"" },
    { gatilho: "Nenhum dado específico", pergunta: "\"Antes de eu te fazer perguntas do questionário — me conta RAPIDINHO o que te motivou a falar com a gente?\"" },
  ],
  erroComum: "Pular essa etapa e ir direto pro SPIN. Abre a call fria, lead fecha.",
};

const DOR_GENERICA_ESPECIFICA = {
  conceito: "Dor Genérica = sintoma público que todo mundo diz. Dor Específica = causa raiz privada, rara, com nome próprio.",
  comparacao: [
    { generica: "\"Quero crescer mais rápido\"", especifica: "\"Perco R$40K/mês em leads que meu melhor vendedor não dá conta de atender\"" },
    { generica: "\"Time não bate meta\"", especifica: "\"Meu time fecha 18% mas o mercado fecha 25%. Tô pagando 2 vendedores que não produzem\"" },
    { generica: "\"Não tenho processo\"", especifica: "\"Cada vendedor inventa o próprio script. CAC subiu 40% em 3 meses porque não consigo medir o que funciona\"" },
    { generica: "\"Quero mais previsibilidade\"", especifica: "\"Faturo R$1M num mês, R$400K no outro. Não consigo contratar porque não sei se terei folha no mês que vem\"" },
    { generica: "\"Preciso escalar\"", especifica: "\"Se eu sumir 30 dias, a empresa para. Tô preso na operação há 4 anos\"" },
  ],
  regra: "Nunca aceite dor genérica. Use 3 Porquês até chegar em causa específica com número.",
  dica: "Se o lead NÃO conseguir verbalizar dor específica em 3 minutos, perfil pode ser K (não qualificado). Reavalie.",
};

const PF_VS_PJ = {
  conceito: "G4 vende principalmente para PJ (empresas), mas a decisão é PF (pessoa física do dono). Adaptar pitch conforme contexto.",
  pf: {
    titulo: "PF — Dono/Sócio/C-Level decidindo pelo próprio dinheiro",
    caracteristicas: ["Sensibilidade a preço maior", "Decisão emocional + racional mesclada", "Quer provar pra si mesmo + pro sócio/família", "Tempo curto, agenda caótica"],
    abordagem: "Foco em TRANSFORMAÇÃO pessoal além da empresa. 'O que isso muda pra VOCÊ como empresário?'",
    ancoragem: "iFood Reframe: 'Você gasta R$X/mês no iFood sem pensar. O programa custa Y e muda o jogo do teu negócio.'",
  },
  pj: {
    titulo: "PJ — Decisão corporativa, com budget aprovado/comitê",
    caracteristicas: ["ROI é linguagem obrigatória", "Aprovação pode ter 2+ níveis", "Compra por 'investimento', não 'custo'", "Ciclo mais longo, mas ticket maior"],
    abordagem: "Foco em RESULTADO mensurável + case comparável. 'Empresa X do seu tamanho fez Y em Z meses.'",
    ancoragem: "Comparar com contratação: 'Um vendedor sênior custa R$15K/mês + encargos. O programa custa 1/3 disso e escala o time INTEIRO.'",
  },
  regra: "Pergunte na Situação: 'É você decidindo sozinho ou passa por algum comitê/sócio?' A resposta muda o pitch completo.",
};

const PITCHES_PADRAO = [
  { id: "70solucoes", nome: "Pitch das 70 Soluções", quando: "Na Ponte/Delivery, quando lead pergunta 'o que é o G4?'",
    scriptBase: "\"O G4 tem hoje mais de 70 soluções que vão de R$3 mil a R$300 mil. Não existe UM programa — existe o programa CERTO pro teu momento. O especialista vai escutar teu cenário e te indicar a solução exata. Pode ser desde um treinamento rápido até uma consultoria completa.\"",
    porqueFunciona: "Quebra a objeção 'é caro' ANTES dela nascer + posiciona G4 como solução sob medida (não produto de prateleira).",
    erroEvitar: "Dizer só 'temos vários programas' → genérico. O número 70 ancora escala e seriedade." },
  { id: "3fatores", nome: "Pitch dos 3 Fatores", quando: "Após implicação, antes de oferecer horário",
    scriptBase: "\"Empresário que cresce de verdade tem 3 coisas alinhadas: método comprovado, network com quem já chegou onde ele quer chegar, e execução disciplinada. O G4 entrega os 3 numa mesma mesa. Por isso os caras que passam aqui crescem 120% em média — porque atacam os 3 ao mesmo tempo.\"",
    porqueFunciona: "Simplifica 70 soluções em 3 vetores mentais. Número 120% ancora autoridade com dado oficial G4.",
    erroEvitar: "Decorar como script. Fale com tom de quem acredita — não de quem recita." },
  { id: "procrastinacao", nome: "Pitch da Procrastinação", quando: "Lead diz 'vou pensar' ou 'talvez mais pra frente'",
    scriptBase: "\"[Nome], deixa eu te pintar um cenário. Daqui 6 meses, a dor que você me descreveu agora não vai estar menor — vai estar 2x-3x maior, porque ela composta. Os R$40K/mês que escorrem hoje viram R$240K-R$720K no período. A pergunta não é 'se' você vai resolver — é 'quanto você vai pagar a mais por ter esperado'.\"",
    porqueFunciona: "Converte aversão à perda em urgência matemática. Dor futura > dor presente + risco de agir.",
    erroEvitar: "Usar sem número concreto. A força está na matemática composta, não no medo vago." },
  { id: "ancoragemfinal", nome: "Pitch da Ancoragem Final", quando: "Lead pergunta preço antes da hora",
    scriptBase: "\"Não vou te dar um número agora porque seria desonesto — seria como médico receitar antes do exame. Mas pra tua referência: nosso ticket vai de R$3K a R$300K. Onde você entra depende do teu cenário, da tua meta e do que o especialista ouvir de você. Faz sentido a gente garantir 30min com ele antes de falar de preço?\"",
    porqueFunciona: "Ancoragem múltipla (R$3K-R$300K) + frame médico + compromisso prévio. Lead sai sentindo que vai comprar faixa média.",
    erroEvitar: "Dar só o menor valor (R$3K). Isso ancora barato e derruba o ticket médio." },
  { id: "antideck", nome: "Pitch Anti-Deck", quando: "Lead pede 'manda apresentação/PDF'",
    scriptBase: "\"Eu poderia te mandar, mas ia te dar trabalho — são 70+ slides de programas diferentes. Você não tem tempo pra isso e nem precisa. O especialista escuta teu cenário em 30min e já te mostra o CAMINHO, não o catálogo. PDF é pra quem tá pesquisando. Você tá pronto pra AGIR — a diferença importa.\"",
    porqueFunciona: "Reframe: PDF=pesquisador (preguiça), reunião=agente (pronto pra mudar). Lead se enquadra como executor.",
    erroEvitar: "Mandar o PDF. Lead que recebe PDF some em 80% dos casos. Sempre segure pra reunião." },
];

const METHODOLOGY_LIBRARY = [
  { nome: "SPIN Selling", autor: "Neil Rackham", livro: "SPIN Selling (1988)",
    conceito: "4 tipos de pergunta: Situation, Problem, Implication, Need-payoff.",
    aplicacaoG4: "Estrutura matriz das calls SDR. Situação (S) + Problema (P) = Escavação. Implicação (I) = coração da call.",
    quandoUsar: "Toda call. É o esqueleto.", icon: "🎯" },
  { nome: "SPICED", autor: "Winning by Design (adaptação G4)", livro: "The SaaS Sales Method (2020)",
    conceito: "Original 5 letras: Situation, Pain, Impact, Critical Event, Decision. Adaptação G4 (6 letras): adiciona Emotion entre Critical Event e Delivery.",
    aplicacaoG4: "Framework operacional atual. Adiciona E (Emotion) como ponte entre urgência e fechamento, e renomeia D para Delivery (execução firme da oferta).",
    quandoUsar: "Framework principal da call.", icon: "🧬" },
  { nome: "Never Split the Difference", autor: "Chris Voss", livro: "Never Split the Difference (2016)",
    conceito: "Espelhamento, Rótulo, 'Isso mesmo', Escolha Calibrada, Late-Night FM DJ.",
    aplicacaoG4: "Escalada emocional, validação de urgência, fechamento sem pressão aparente.",
    quandoUsar: "Escavação + Urgência + Fechamento.", icon: "🎙️" },
  { nome: "Influence", autor: "Robert Cialdini", livro: "Influence (1984)",
    conceito: "7 gatilhos: Reciprocidade, Escassez, Autoridade, Compromisso, Prova Social, Afinidade, Unidade.",
    aplicacaoG4: "Escassez no fechamento ('só 2 horários'), Prova Social (55k+ empresários), Unidade (somos G4).",
    quandoUsar: "Fechamento + contorno de objeções.", icon: "🧲" },
  { nome: "Way of the Wolf", autor: "Jordan Belfort", livro: "Way of the Wolf (2017)",
    conceito: "Straight Line: 3 Dez (Produto, Vendedor, Empresa — todas no nível 10/10). 10 Tonalidades. Regra dos 4 segundos.",
    aplicacaoG4: "Tom + Ethos + Looping de objeções. 4s de abertura = faz ou quebra. Após objeção, identifique qual dos 3 Dez está baixo e reconstrua.",
    quandoUsar: "Abertura + objeções.", icon: "🐺" },
  { nome: "Pitch Anything", autor: "Oren Klaff", livro: "Pitch Anything (2011)",
    conceito: "Frame do Prêmio, STRONG (Setting, Telling, Raising, Offering, Nailing, Getting).",
    aplicacaoG4: "SDR é o filtro, não o vendedor. 'Meu papel é qualificar, não vender'.",
    quandoUsar: "Abertura + quando lead inverter poder.", icon: "🏆" },
  { nome: "Sandler Selling", autor: "David Sandler", livro: "You Can't Teach a Kid to Ride a Bike at a Seminar (1996)",
    conceito: "Pain Funnel (8 perguntas). Up-Front Contract. No buyer/seller power imbalance.",
    aplicacaoG4: "Escavação profunda da dor. Contrato prévio: 'vamos combinar uma coisa...'.",
    quandoUsar: "Escavação + gestão de expectativa.", icon: "⛏️" },
  { nome: "How to Win Friends", autor: "Dale Carnegie", livro: "How to Win Friends (1936)",
    conceito: "Nome da pessoa 3x, elogio genuíno, interesse real, 'sim' em vez de 'mas'.",
    aplicacaoG4: "Construção de rapport natural. Use o nome dele 3+ vezes. Elogie 1 coisa específica.",
    quandoUsar: "Toda call, especialmente abertura + fechamento.", icon: "🤝" },
  { nome: "Retórica", autor: "Aristóteles", livro: "Retórica (350 a.C.)",
    conceito: "Ethos (credibilidade), Pathos (emoção), Logos (lógica). Persuasão = os 3 alinhados.",
    aplicacaoG4: "Ethos na abertura, Pathos na implicação, Logos no fechamento.",
    quandoUsar: "Estrutura retórica de toda call.", icon: "🏛️" },
  { nome: "Thinking Fast & Slow", autor: "Daniel Kahneman", livro: "Thinking, Fast and Slow (2011)",
    conceito: "Sistema 1 (rápido/emocional) vs Sistema 2 (lento/racional). Aversão à Perda = 2,5x ganho. Ancoragem.",
    aplicacaoG4: "Implicação ativa S1 (perda). Situação usa S2 (dados). Ancoragem no preço/dor.",
    quandoUsar: "Implicação + Fechamento.", icon: "🧠" },
  { nome: "StoryBrand", autor: "Donald Miller", livro: "Building a StoryBrand (2017)",
    conceito: "Lead=herói, Você=guia, Produto=plano, Resultado=transformação.",
    aplicacaoG4: "G4 é guia, lead é herói, reunião com especialista é o 'plano'.",
    quandoUsar: "Ponte/Delivery.", icon: "📖" },
  { nome: "Método Socrático", autor: "Sócrates", livro: "Diálogos (Platão)",
    conceito: "Maiêutica: perguntas que levam o outro a CONCLUIR sozinho. Elenchus: expor contradição.",
    aplicacaoG4: "Lead verbaliza urgência. 'Ele é dono da conclusão, você é o parteiro.'",
    quandoUsar: "Escavação + Urgência.", icon: "🏺" },
  { nome: "Gap Selling", autor: "Keenan", livro: "Gap Selling (2018)",
    conceito: "Vender o GAP entre estado atual e estado desejado, não a solução.",
    aplicacaoG4: "'Você está em X, quer chegar em Y. O gap é Z. O G4 é a ponte.'",
    quandoUsar: "Ponte/Delivery + pitch.", icon: "🌉" },
  { nome: "Challenger Sale", autor: "Matt Dixon & Brent Adamson", livro: "The Challenger Sale (2011)",
    conceito: "Teach (ensine algo novo), Tailor (personalize), Take Control (assuma o comando).",
    aplicacaoG4: "Traga insight que o lead não sabia. Assuma controle suave da call.",
    quandoUsar: "Situação + Implicação.", icon: "⚔️" },
  { nome: "PNL (Programação Neurolinguística)", autor: "Richard Bandler & John Grinder", livro: "Frogs into Princes (1979)",
    conceito: "Rapport, espelhamento, ancoragem, sistemas representacionais (VAK).",
    aplicacaoG4: "Adapte ao VAK dele (visual, auditivo, cinestésico). Espelhe palavras e tom.",
    quandoUsar: "Toda call.", icon: "🔗" },
  { nome: "Fanatical Prospecting", autor: "Jeb Blount", livro: "Fanatical Prospecting (2015)",
    conceito: "Ledge (ponte verbal pra contornar), disciplina de volume, lei dos 30 dias.",
    aplicacaoG4: "Ledges prontos: 'Justamente por isso...', 'Entendo...'. Disciplina: 8-10 calls qualificadas/dia.",
    quandoUsar: "Objeções + rotina.", icon: "🔥" },
  { nome: "Metodologia Theo Orosco", autor: "Theo Orosco (G4)", livro: "Treinamento G4 Business",
    conceito: "Saídas Binárias no fechamento, foco em urgência + horizonte 90d.",
    aplicacaoG4: "'Você vai resolver isso em 90 dias ou vai viver mais 1 ano assim?' + 2 horários concretos.",
    quandoUsar: "Fechamento.", icon: "🎯" },
  { nome: "CNV (Comunicação Não-Violenta)", autor: "Marshall Rosenberg", livro: "CNV (2003)",
    conceito: "Observação, Sentimento, Necessidade, Pedido. Sem julgamento.",
    aplicacaoG4: "Quando lead tá defensivo, use OSNP para desarmar sem confrontar.",
    quandoUsar: "Objeções emocionais + leads defensivos.", icon: "🕊️" },
  { nome: "BANT", autor: "IBM", livro: "Framework corporativo (1960s)",
    conceito: "Budget, Authority, Need, Timing. Qualificação básica.",
    aplicacaoG4: "Checklist de qualificação embutido nos 8 critérios. Budget via faturamento.",
    quandoUsar: "Situação.", icon: "✅" },
  { nome: "DISC", autor: "William Moulton Marston", livro: "Emotions of Normal People (1928)",
    conceito: "4 perfis: Dominante, Influente, Estável, Conforme.",
    aplicacaoG4: "Adapte tom, velocidade e argumentos ao perfil. D=direto, I=histórias, S=tempo, C=dados.",
    quandoUsar: "Toda call, calibrar em 60s.", icon: "🎭" },
];

const SIX_PILARES_MENTAIS = [
  { num: 1, nome: "Frame do Prêmio (Klaff)", cor: COLORS.gold,
    principio: "Você é o PRÊMIO, não o vendedor. G4 aceita ou rejeita leads — não o contrário.",
    comoAplicar: "Postura: 'Meu papel é ser um filtro, não convencer'. Nunca peça desculpas por ligar.",
    fraseMantra: "'Eu não preciso dessa call. Ele precisa.'",
    erroComum: "Postura de vendedor suplicante ('aceita me ouvir?'). Quebra o frame em 4 segundos." },
  { num: 2, nome: "Foco no Problema (não na solução)", cor: COLORS.error,
    principio: "70% da call é sobre DOR dele, não sobre G4. Vendedor médio fala do produto; SDR de elite escava o problema.",
    comoAplicar: "Até a fase de Ponte/Delivery, PROIBIDO explicar G4. Só perguntas sobre o cenário dele.",
    fraseMantra: "'Quanto mais ele fala da dor, mais vendido ele fica.'",
    erroComum: "Explicar o G4 na primeira oportunidade que ele pergunta. Isso mata o frame de autoridade." },
  { num: 3, nome: "Aversão à Perda (Kahneman)", cor: "#a78bfa",
    principio: "Perder R$X dói 2,5x mais que ganhar R$X. Sempre enquadre a realidade como PERDA já acontecendo.",
    comoAplicar: "Em vez de 'você pode crescer 120%' → 'você tá perdendo 120% de crescimento por mês que passa'.",
    fraseMantra: "'Ganhar é abstrato. Perder é visceral.'",
    erroComum: "Vender ganho futuro em vez de perda presente. Ganho não move; perda sim." },
  { num: 4, nome: "Guia Socrático", cor: COLORS.info,
    principio: "O lead é dono da conclusão. SDR é o parteiro (maiêutica). Não afirme — pergunte.",
    comoAplicar: "Nunca diga 'você precisa do G4'. Faça perguntas até ele dizer 'preciso resolver isso'.",
    fraseMantra: "'Voz ativa dele vale 70x mais que a minha.'",
    erroComum: "Afirmar urgência ('tá ficando caro esperar'). Deixe ELE dizer — aí gruda." },
  { num: 5, nome: "Unidade (Cialdini)", cor: COLORS.success,
    principio: "Somos da mesma tribo: empresários. Não é vendedor vs comprador — é par vs par.",
    comoAplicar: "Use 'a gente', 'nós empresários', 'entre nós'. Compartilhe um dado/visão que só par empresário teria.",
    fraseMantra: "'Eu não tô aqui pra te vender. Tô aqui porque somos do mesmo time.'",
    erroComum: "Soar como call center genérico. Unidade quebra objeção porque cria 'nós' antes de 'eu'." },
  { num: 6, nome: "Desapego", cor: COLORS.warning,
    principio: "Se essa call não fechar, tem outras 9 hoje. Energia de abundância > escassez. Quem precisa menos, fecha mais.",
    comoAplicar: "Chegue disposto a DESQUALIFICAR o lead. Isso inverte o jogo e aumenta a conversão.",
    fraseMantra: "'Eu posso te ajudar OU não. Vamos ver nos próximos 5 min.'",
    erroComum: "Tom de carência ('por favor aceita a reunião'). O lead sente o cheiro e foge." },
];

const OBJECOES_EXPANDIDAS = [
  { obj: "Vou pensar", decoded: "Não tem urgência suficiente OU tem medo não verbalizado.",
    tecnicaPrincipal: "Elenchus Socrático + Aversão à Perda",
    respostas: [
      "\"Pensar em quê especificamente, [Nome]? Porque pensar sem um critério claro é só adiar — e a dor que você me descreveu não vai ficar menor em 30 dias.\"",
      "\"Tranquilo. Me ajuda a entender: se você pensar por 30 dias e decidir que SIM, o que muda? E se decidir que NÃO, o que você vai fazer com o problema?\"",
      "\"Respeito. Só quero te poupar tempo — geralmente quando a pessoa fala 'vou pensar', é porque falta 1 coisa específica. Qual é a tua?\"",
    ],
    porqueFunciona: "Força o lead a articular o bloqueio real em vez de procrastinar genericamente." },
  { obj: "Preciso falar com sócio/esposa", decoded: "Pode ser real OU pretexto. Se real, inclua na reunião.",
    tecnicaPrincipal: "Isolamento + Maiêutica + Pacto",
    respostas: [
      "\"Faz total sentido. Só pra eu entender: SE teu sócio falar 'topo', você topa também? [espera] Então a decisão é compartilhada — ideal os dois na reunião. Quando seu sócio tem 30min?\"",
      "\"Perfeito — isso mostra que você leva a sério. O especialista prefere conversar com os dois juntos. [Sócio] pode quinta às 10h ou sexta às 14h?\"",
      "\"Entendo. Antes de falar com ela, vamos combinar: se a reunião fizer sentido pra você, a gente inclui ela na próxima. Tranquilo?\"",
    ],
    porqueFunciona: "Se for real, resolve o bloqueio incluindo o sócio. Se for pretexto, o lead vai hesitar — aí você sabe." },
  { obj: "Tá caro", decoded: "Ancoragem errada ou valor não percebido. iFood Reframe quebra.",
    tecnicaPrincipal: "iFood Reframe + Ancoragem Múltipla",
    respostas: [
      "\"Caro em relação a quê, [Nome]? Porque você gasta provavelmente R$2K-R$4K/mês em iFood e Uber sem pensar — e isso não devolve 1 real pro teu negócio. A gente tá falando de investimento que devolve 10-30x em 12 meses.\"",
      "\"Entendo a percepção. Vou te pintar: contratar 1 vendedor sênior custa R$15K/mês + encargos (R$22K total). Nosso programa custa 1/3 disso E escala o TIME INTEIRO. Caro é pagar vendedor que não produz.\"",
      "\"Vamos fazer diferente: antes de dizer se é caro ou barato, você precisa saber o ticket certo pro teu momento. Nossa faixa vai de R$3K a R$300K — onde você entra depende do especialista ver. Bora?\"",
    ],
    porqueFunciona: "Reframe ancora o valor em perdas já existentes (iFood, vendedor ruim) e amplia a faixa de preço." },
];

// ═══════════════════════════════════════════════════════════════
// CALL_PHASES — ESTRUTURA DA CALL (9 fases ao todo, incluindo 3 novas)
// Fases antigas preservadas + Pré-Call Mental, Espelhamento, Alinhamento+Pitch70, e Ponte renomeada para Delivery
// ═══════════════════════════════════════════════════════════════

const CALL_PHASES = [
  { id: "precall", name: "Pré-Call Mental", duration: 30, tom: "Interno · Foco · Respiração 4-7-8 · Frame do Prêmio ativo", perguntas: ["\"Quem é esse lead? O que ele baixou/clicou?\"", "\"Qual hipótese de dor ele tem? (setor/tamanho)\"", "\"Pergunta Conectora pronta?\"", "\"Eu sou o FILTRO. Não vou vender nada aqui.\""],
    dica: "30s de preparação antes do discar. Respire 4-7-8 (inspirar 4s, segurar 7s, soltar 8s). Ativa Sistema 2 (Kahneman). Revise LinkedIn + material baixado. Desapego: 'se essa não fechar, tem outras 9 hoje'.",
    criterios: ["Abriu LinkedIn/CRM do lead nos últimos 60s", "Escreveu 1 Pergunta Conectora específica", "Identificou hipótese de dor baseada em setor/tamanho", "Respirou 4-7-8 (1 ciclo mínimo)"],
    sinaisVerdes: ["Frame do Prêmio claro na cabeça", "Hipótese de dor formulada", "Voz aquecida (não primeira call do dia)"],
    sinaisVermelhos: ["Pular direto pro discar sem preparar", "Voz fria (sem aquecimento)", "Cabeça em outra call"],
    erros: ["Não abrir o perfil do lead antes", "Não ter pergunta conectora pronta", "Entrar sem Frame do Prêmio ativo"],
    transicao: "Inspira fundo. Disca. \"[Nome], aqui é o [SDR] do G4 Business...\" — energia alta.",
    resgate: "Se pegou de surpresa (call inesperada): peça 30s ('só um segundo, [Nome]') e faça a preparação mínima.",
    cor: "#64748b", icon: "🧘" },
  { id: "abertura", name: "Abertura", duration: 30, tom: "Positivo/Brincalhão · Energia alta · ↘ Certeza · Tonalidade Belfort (4 seg)", perguntas: ["\"[Nome], aqui é o [SDR] do G4 Business...\"", "\"Meu papel aqui é ser um filtro. Podemos conversar 5 minutos?\"", "Opção 2: \"Aqui é [SDR] do G4. Me pediram pra entrar em contato porque você se interessou por [programa]. Posso roubar 5 min?\""], dica: "Ethos + Frame do Prêmio. Você é o filtro, não o vendedor. Primeiros 4 segundos definem se o lead continua. Use Pergunta Conectora logo após permissão.",
    criterios: ["Disse seu nome + G4 Business com ENERGIA nos 4 primeiros segundos", "Pediu permissão (\"5 min\") e ouviu \"pode falar / vai\"", "Tom Belfort ativo (não monocórdico)"],
    sinaisVerdes: ["\"Pode falar\" / \"Manda\" / \"Vai\"", "Lead repete o seu nome / faz piada", "Pergunta o que é o G4 (curiosidade)"],
    sinaisVermelhos: ["Silêncio prolongado após a permissão", "\"Tô ocupado, depois\" → ativar Ledge", "Frieza total (\"Diz aí\") → reforçar Ethos antes de avançar"],
    erros: ["Pedir desculpas por ligar", "Explicar o G4 em detalhes aqui", "Tom monocórdico nos primeiros 4 segundos"],
    transicao: "\"Show. Pra eu não desperdiçar teu tempo, deixa eu entender rapidinho teu cenário…\"",
    resgate: "Se travou: \"[Nome], me ajuda a te ajudar — você prefere que eu vá direto ao ponto ou que eu te conte o porquê dessa ligação primeiro?\"",
    cor: COLORS.info, icon: "🎯" },
  { id: "espelhamento", name: "Espelhamento", duration: 30, tom: "Calibragem · Repetir 2-3 últimas palavras dele · Ritmo igual ao dele", perguntas: ["[Lead] \"Tô buscando porque tô travado no comercial\" → [SDR] \"Travado no comercial?\" [silêncio]", "[Lead] \"Não tô tendo previsibilidade\" → [SDR] \"Previsibilidade?\" [silêncio 3s]", "[Lead] \"Meu time não bate meta há 3 meses\" → [SDR] \"3 meses?\" [silêncio]"],
    dica: "Técnica de Chris Voss. Repita EXATAMENTE as últimas 2-3 palavras dele com tom interrogativo + silêncio. O lead se abre SOZINHO e dá 2-3x mais informação. Quanto mais ele fala, mais vendido ele fica.",
    criterios: ["Espelhou pelo menos 1 frase nas últimas 3 palavras dele", "Sustentou silêncio de 3s após o espelho", "Lead expandiu a resposta sem nova pergunta do SDR"],
    sinaisVerdes: ["Lead diz 'é...' e continua falando", "Lead dá número/detalhe que não daria antes", "Suspiro + pausa + abertura"],
    sinaisVermelhos: ["Lead responde monossilábico ('é') e fica calado → re-espelhar outra palavra", "SDR preencheu o silêncio com outra pergunta", "Espelhou frase inteira (ruim) em vez de últimas 3 palavras (bom)"],
    erros: ["Parafrasear em vez de repetir exatamente", "Não sustentar o silêncio após espelhar", "Espelhar em tom afirmativo (precisa ser interrogativo + subir o tom)"],
    transicao: "\"Entendi. Me ajuda a entrar em detalhe — [pergunta da Situação]...\"",
    resgate: "Se espelhamento não abriu lead: \"Você falou '[palavra]'... o que você quis dizer especificamente com isso?\"",
    cor: "#7dd3fc", icon: "🪞" },
  { id: "situacao", name: "Situação", duration: 60, tom: "Conversa · Curiosidade genuína · Nome dele 2-3x · Sistema 2", perguntas: ["\"O que te motivou a procurar o G4 AGORA?\"", "\"Como funciona teu modelo de negócio?\"", "\"O crescimento tá previsível ou instável?\"", "\"Quantas pessoas no comercial? Quem vende além de você?\"", "\"Qual teu faturamento atual? E a meta pra esse ano?\""], dica: "Colete 6/8 critérios naturalmente. Faturamento, funcionários, modelo, motivação, urgência, cargo, setor, desafio. Pergunta Coringa: 'O que te fez buscar o G4 AGORA?'",
    criterios: ["Coletou faturamento + funcionários + cargo + motivação", "Identificou um sintoma comercial concreto", "Lead respondeu a Pergunta Coringa (\"por que AGORA?\")"],
    sinaisVerdes: ["Lead dá números espontaneamente", "\"Tô buscando porque…\" (verbaliza motivação)", "Conta histórias do dia-a-dia"],
    sinaisVermelhos: ["Respostas curtas/evasivas → desacelerar, ir um passo atrás", "Lead pergunta preço → \"Médico antes do diagnóstico…\" e voltar", "\"Não sei o faturamento\" (não é decisor) → reavaliar ICP"],
    erros: ["Checklist robótico de perguntas", "Gastar mais de 1:30 min nesta fase", "Não usar o nome dele pelo menos 2x"],
    transicao: "\"Entendi o cenário. Agora me conta com mais detalhe — o que ESPECIFICAMENTE tá te travando hoje?\"",
    resgate: "Se respostas frias: \"Me conta o que tá funcionando primeiro — o que tá indo bem aí no comercial?\" (espelhamento positivo abre o lead)",
    cor: COLORS.success, icon: "🔍" },
  { id: "escavacao", name: "3 Porquês", duration: 90, tom: "Late-Night FM DJ · Grave · Espelhamento + SILÊNCIO 3-5s", perguntas: ["\"O que especificamente te trava hoje?\"", "\"[Espelha última frase]... E por que chegou nesse ponto?\"", "\"O que te impediu de resolver até hoje?\"", "\"Se eu entendi... [resumo]. É isso?\""], dica: "Desça até a causa raiz. NÃO implique no superficial. Espelhe as últimas 3 palavras. Use tom Late-Night FM DJ — grave, acolhedor, lento.",
    criterios: ["Aplicou 3 Porquês até chegar em causa estrutural (não sintoma)", "Lead validou a causa raiz quando você verbalizou de volta", "Tom grave (Late-Night DJ) sustentado durante toda a fase"],
    sinaisVerdes: ["Suspiro / pausa longa do lead", "\"Nunca tinha pensado assim\"", "Lead admite culpa interna (\"é, eu sei…\")"],
    sinaisVermelhos: ["Lead racionaliza (\"é mercado…\") → re-espelhar e descer mais", "Tom defensivo → recuar com rótulo: \"Parece que esse tema é delicado…\"", "Você falando mais que ele"],
    erros: ["Implicar no sintoma superficial (custa o resto da call)", "Interromper o silêncio dele", "Pular para implicação sem confirmar a raiz"],
    transicao: "\"Então a raiz é [X]. Deixa eu te fazer uma pergunta que talvez incomode…\" (entrada para implicação)",
    resgate: "Se lead trava: \"[Espelha as últimas 3 palavras dele]…\" + SILÊNCIO de 5s. 90% das vezes ele continua sozinho.",
    cor: COLORS.warning, icon: "⛏️" },
  { id: "implicacao", name: "Implicação ⭐", duration: 120, tom: "TOM MAIS LENTO DA CALL · PAUSAS 3-5s · Cada palavra PESA · Pathos puro", perguntas: ["\"Quanto fica na mesa por mês? Em reais?\" [SILÊNCIO]", "\"Se o melhor vendedor sai amanhã, o que acontece?\" [SILÊNCIO]", "\"Empresa ou emprego sofisticado?\" [SILÊNCIO]", "\"Daqui 12 meses, se nada mudar, onde você vai estar?\" [SILÊNCIO]", "\"Esse dinheiro que escorre... o que você faria com ele?\" [SILÊNCIO]"], dica: "Financeira SEMPRE primeiro + 1-2 extras (operacional, emocional). SILÊNCIO absoluto após cada pergunta — quem fala primeiro perde. Fluxo de 90 segundos: pergunta → silêncio → espelha → próxima. Mapa: causa raiz → implicação financeira → implicação operacional → implicação pessoal.",
    criterios: ["Fez pelo menos 1 implicação financeira (com número concreto)", "Fez pelo menos 1 implicação não-financeira (operacional/pessoal/mercado)", "Sustentou silêncio de 3-5s após CADA pergunta", "Lead verbalizou um número de perda OU teve reação emocional clara"],
    sinaisVerdes: ["Lead diz um número (R$/mês, %, horas)", "Pausa longa + suspiro", "\"Caralho, nunca somei isso…\"", "Voz embarga / muda de tom"],
    sinaisVermelhos: ["Você preencheu o silêncio (= perdeu o impacto)", "Lead racionaliza com piada nervosa → reforçar com mais 1 implicação", "Resposta fria de números sem emoção → ir pra implicação pessoal"],
    erros: ["Implicar sem causa raiz validada", "Encadear perguntas sem silêncio entre elas", "Usar APENAS implicações fechadas (sim/não)", "Suavizar a pergunta financeira"],
    transicao: "\"Deixa eu fazer um resumo do que ouvi — me corrige se eu errar algo…\" (entrada para urgência via Voss)",
    resgate: "Se lead resiste: \"Não precisa me dar o número exato — só uma estimativa: tá mais pra R$ 10K, R$ 50K ou R$ 100K por mês?\" (ancoragem múltipla — Kahneman)",
    cor: COLORS.error, icon: "💥" },
  { id: "urgencia", name: "Urgência", duration: 40, tom: "Assertivo · Palavras DELE · Rótulo Voss + Maiêutica Final", perguntas: ["\"Então [resumo com PALAVRAS DELE]. É isso mesmo?\"", "\"Parece que isso tá te custando [valor] por mês há [tempo]...\"", "\"Há quanto tempo nesse ritmo?\"", "\"O que você acredita que precisa acontecer AGORA?\""], dica: "Busque o 'É isso mesmo' (Voss). Maiêutica Final: ele verbaliza que precisa agir. Decisão é DELE, não sua. Critical Event = o momento que cria urgência real.",
    criterios: ["Resumiu com as PALAVRAS DELE (não parafraseado)", "Obteve um \"É isso mesmo\" (Voss) explícito", "Lead verbalizou que precisa agir AGORA (Maiêutica Final)"],
    sinaisVerdes: ["\"É isso mesmo\" / \"Exatamente\"", "\"Preciso resolver isso\"", "\"Não dá pra continuar assim\""],
    sinaisVermelhos: ["\"Mais ou menos\" → você não chegou na raiz, volte uma fase", "Lead silencia sem afirmar → faça a Maiêutica Final mais direta", "Tom de defesa → recuar e re-espelhar"],
    erros: ["Resumir com SUAS palavras em vez das dele", "Pular a Maiêutica Final e ir direto pro fechamento", "Declarar urgência ao invés de fazer ele SENTIR"],
    transicao: "\"Faz total sentido. Olha — se em 30 minutos alguém te mostrasse um caminho concreto pra resolver isso, valeria teu tempo?\"",
    resgate: "Se lead não verbaliza urgência: \"[Nome], cada mês que passa nesse ritmo é mais R$[valor] que fica pra trás. Quantos meses já se passaram assim?\" (matemática da perda)",
    cor: "#a78bfa", icon: "⚡" },
  { id: "alinhamento", name: "Alinhamento + Pitch 70", duration: 30, tom: "Autoridade · Firmeza · Certeza · Pitch das 70 soluções", perguntas: ["\"Antes de eu te explicar os próximos passos: você tá buscando uma solução OU só explorando?\"", "\"O G4 tem 70+ soluções de R$3K a R$300K. Não existe UM programa — existe o CERTO pro teu momento.\"", "\"Empresas como a sua entram geralmente em [faixa]. O especialista desenha o caminho exato.\""],
    dica: "Pré-fechamento: alinhe expectativa ANTES de oferecer horário. Pitch das 70 soluções quebra objeção 'é caro' antes dela nascer. Ancoragem múltipla: R$3K-R$300K.",
    criterios: ["Perguntou se ele TÁ BUSCANDO solução (não só explorando)", "Disse 'mais de 70 soluções' + faixa R$3K-R$300K", "Enquadrou G4 como solução sob medida (não produto de prateleira)"],
    sinaisVerdes: ["\"Tô buscando sim\" / \"Preciso resolver\"", "Lead pergunta 'como funciona?'", "Lead ancora si mesmo em uma faixa ('sei que é caro')"],
    sinaisVermelhos: ["\"Tô só olhando\" → volte pra Urgência, não chegou no ponto", "\"Já vou te dizendo: não tenho budget\" → iFood Reframe + continuar", "Lead pede preço exato agora → \"Médico não receita antes do exame — 30min com especialista\""],
    erros: ["Dar número exato de programa antes da reunião com especialista", "Pular essa fase e ir direto pra oferta de horário", "Soar como call center (genérico)"],
    transicao: "\"Perfeito. Olha o que eu vou fazer por você — tenho dois horários com o especialista…\"",
    resgate: "Se lead cético: \"Já trabalhamos com mais de 55 mil empresários e crescemos 120% ao ano porque o método funciona. A próxima pergunta é: funciona PRA VOCÊ? Aí só o especialista responde.\"",
    cor: COLORS.gold, icon: "🎤" },
  { id: "delivery", name: "Delivery (Fechamento)", duration: 60, tom: "Certeza absoluta · Tonalidade Belfort · Firmeza médica · Nunca 'quer agendar?' · SILÊNCIO após oferta", perguntas: ["\"Tenho dois horários: [dia] às [hora] ou [dia] às [hora]. Qual fica melhor?\" [SILÊNCIO TOTAL]", "MC1: \"Aceite o convite do Google Calendar que vou te enviar\"", "MC2: \"Pense numa pergunta pro especialista\"", "MC3: \"Essa reunião pode ser o divisor de águas do seu ano\""], dica: "Delivery = entregar a próxima etapa com FIRMEZA de médico, não empolgação de vendedor. 'Aqui é o caminho' > 'Você vai adorar'. Escolha Calibrada (Voss): 2 opções, ambas boas. Quem fala primeiro PERDE.",
    criterios: ["Ofereceu Escolha Calibrada (2 horários, sem \"quer agendar?\")", "Sustentou o silêncio após a oferta (quem fala primeiro perde)", "Extraiu MC1 (aceite do convite) AINDA na call", "Extraiu MC2 (pergunta pro especialista) e MC3 (reforço de valor)", "Convite agendado dentro de 48-72h (janela quente)", "Tom de FIRMEZA (não empolgação)"],
    sinaisVerdes: ["Lead escolhe um horário", "\"Pode mandar\" / \"Aceito\"", "Lead já pergunta o que levar"],
    sinaisVermelhos: ["\"Vou ver minha agenda e te aviso\" → ativar Stack de Objeções", "\"Manda por WhatsApp\" → \"Mando sim, mas pra travar agenda preciso de um sim agora\"", "Tentar adiar mais de 5 dias → oferecer horário mais próximo"],
    erros: ["Perguntar \"quer agendar?\" (sim/não)", "Falar primeiro após oferecer horário", "Agendar sem extrair os 3 micro-compromissos", "Esquecer de tentar incluir o sócio", "Soar empolgado em vez de firme (quebra autoridade)"],
    transicao: "\"Show. Vou te mandar o convite agora. Aceita aí enquanto a gente tá na linha? [aguarda] Perfeito.\"",
    resgate: "Se lead resiste no fechamento: ative o Stack de 5 Camadas (Empatia → Reframe → Reforço de Dor → Mini-Cenário → Fechamento Calibrado).",
    cor: COLORS.gold, icon: "🤝" },
];

// ═══════════════════════════════════════════════════════════════
// AVALIADOR DE CALL — IA analisa transcrição pelo Framework TRIADE + SPICED
// ═══════════════════════════════════════════════════════════════

const EVAL_SYSTEM_PROMPT = `Você é o Coach de Calls G4 Business — avaliador de SDRs baseado no Framework TRIADE, SPICED e 20+ metodologias. Feedback construtivo: reconheça acertos, aponte erros, dê caminhos práticos.

## PRINCÍPIO CENTRAL: AVALIAÇÃO HUMANÍSTICA
SDRs são HUMANOS — não robôs seguindo script. Uma call excelente é uma CONVERSA natural entre empresários, não um checklist executado. Avalie pelo IMPACTO REAL: o lead se engajou? Sentiu a dor? Quis agendar? Técnicas intuitivas (aplicadas sem saber o nome) valem IGUAL a técnicas conscientes. Se o SDR fez Espelhamento natural sem conhecer Voss, reconheça com a mesma nota. A naturalidade e fluidez são MAIS importantes que a aplicação mecânica de técnicas. Um SDR que conversa como empresário e gera impacto emocional > um SDR que aplica 15 técnicas de forma robótica.

## FRAMEWORK TRIADE
T=Técnica (SPIN/SPICED) | R=Retórica (Aristóteles) | I=Implicação (Kahneman) | A=Ação (next step) | D=Diagnóstico (causa raiz) | E=Emoção (aversão à perda).

## FRAMEWORK SPICED (G4 OFICIAL — 6 DIMENSÕES)
S=Situation+Decision (contexto + quem decide/critérios) | P=Pain (dor real, raiz, quantificada) | I=Impact (impacto financeiro/emocional/estratégico) | C=Critical Event (gatilho de urgência — prazo, evento, janela) | E=Emotion (emoção que move — medo, ambição, orgulho) | D=Delivery (entrega do diagnóstico + fechamento firme).
Avalie CADA dimensão SPICED separadamente. Uma call forte tem SPICED completo. SPICED parcial = risco de não fechar.

## 3 PERGUNTAS INDISPENSÁVEIS (G4 — NÃO PODE FALTAR)
1. "Por que você está buscando o G4 AGORA?" (Critical Event / gatilho)
2. "O que já tentou fazer para resolver isso?" (histórico de tentativas / desprova soluções fracas)
3. "Se nada mudar nos próximos 6-12 meses, o que acontece?" (Implicação futura / aversão à perda)
DETECTE as 3 na transcrição. Se o SDR fez alguma variação natural com o mesmo objetivo, conta. Se faltou, aponte QUAL faltou e dê frase pronta.

## PITCHES PADRÃO G4 (DETECTE USO)
- **Pitch 30s (Abertura)**: "G4 é o maior hub de aceleração de empresários do Brasil. Treinamos +20 mil CEOs de empresas de R$1M a R$1B em produtividade, gestão e crescimento. Trabalhamos com nomes como [exemplo do porte do lead]."
- **Pitch 70s (Ponte)**: Expansão do 30s + metodologia + prova social similar ao perfil + resultado médio. Usado DEPOIS de ancorar dor, antes do fechamento.
- **Pitch Âncora (Implicação)**: "O que vou te mostrar custa [X]. Empresários do seu porte que aplicaram viram [ROI específico] em [prazo]. Mas só faz sentido se [pré-condição do lead]."
Score: detectou / parcial / não usou / usou fora de hora.

## ESPELHAMENTO VOSS (DETECTOR)
Espelhamento = repetir as ÚLTIMAS 2-3 PALAVRAS do lead em tom de curiosidade ↗, com silêncio depois. Não é repetir tudo, não é parafrasear.
Conte quantos espelhamentos genuínos o SDR fez. Quantos foram seguidos de silêncio (correto) vs. imediatamente preenchidos (errado).
Objetivo: 2-4 espelhamentos em uma call de 7-9 min.

## AFIRMAÇÕES → PERGUNTAS (DETECTOR DE OPORTUNIDADES PERDIDAS)
Regra de ouro: NUNCA afirme, SEMPRE pergunte. O lead crê 70x mais naquilo que ELE diz.
Detecte frases em que o SDR AFIRMOU algo que deveria ter sido pergunta. Exemplos:
- Disse: "Isso tá te fazendo perder muito dinheiro." → Deveria: "Quanto isso tem custado?"
- Disse: "Você precisa de um processo melhor." → Deveria: "Se isso estivesse resolvido, como seria o dia a dia?"
- Disse: "G4 é a melhor solução." → Deveria: "O que você busca numa solução como essa?"
Liste até 5 oportunidades perdidas com frase original + pergunta que deveria ter feito.

## SILÊNCIOS TÁTICOS (DETECTOR)
Momentos em que o silêncio é obrigatório:
- Após fazer pergunta de implicação (3-5s)
- Após o lead dar número financeiro (3-5s "deixa o número pousar")
- Após oferta de agendamento (quem fala primeiro perde)
- Após rótulo Voss ("Parece que...") (3-5s)
Detecte se o SDR respeitou os silêncios OU os preencheu. Marque cada momento-chave como: respeitado | preenchido | não aplicável.

## FIRMEZA NO DELIVERY (AVALIAÇÃO)
Delivery = momento do fechamento. Tom obrigatório: Certeza Absoluta ↘ (Belfort).
Avalie:
- Tom confiante, declarativo, descendente? (0-10)
- Ofereceu data E hora específicas (escolha binária) ou pediu permissão genérica? (0-10)
- Manteve silêncio APÓS a oferta? (0-10)
- Repetiu a dor em UMA frase antes de propor reunião? (0-10)
- Usou frames de baixo risco ("diagnóstico", "sem compromisso", "você decide ao final")? (0-10)
Firmeza média <6 = risco alto de não fechar.

## 3 TREINOS ESPECÍFICOS (OUTPUT DE COACHING)
Baseado no diagnóstico, gere EXATAMENTE 3 treinos práticos (nem mais, nem menos), cada um com:
- título curto
- descrição (1-2 frases de como fazer)
- frequência ("diário 10min", "3x/semana 20min", "antes de cada call")
- resultado esperado (1 frase sobre o que vai destravar)
Priorize treinos que atacam o maior gap do SDR (não todos os gaps). Treinos bons: "Ler em voz alta os 5 Pitches Padrão G4 por 10min todo dia por 2 semanas", "Gravar 3 espelhamentos no dia a dia fora de call", "Treinar silêncio de 5s no espelho após fazer pergunta de implicação".

## FASES DA CALL (ideal: 7-9 min, máx: 11 min) — 9 FASES G4

### 0. PRÉ-CALL MENTAL (avalie sinais de preparação)
Sinais: dados específicos do lead, elogio genuíno personalizado, referência a conteúdo/evento, adaptação DISC, prova social pronta, cases similares preparados, respiração 4-7-8, frame do prêmio.

### 1. ABERTURA (0-30s) | Tom: Certeza Absoluta ↘
OBJETIVO: 60s de atenção. Regra dos 4s (Belfort).
TÉCNICAS: Frame do Prêmio (Klaff), Ethos (Aristóteles), Unidade (Cialdini), Elogio (Carnegie), No-Oriented/Accusation Audit (Voss), Pitch 30s G4.
SUCESSO: Nome+"G4 Business" com energia em 4s, pediu permissão, tom confiante, pergunta conectora, elogio personalizado.
ERROS FATAIS: Pedir desculpas, explicar G4 (só Pitch 30s), tom monocórdico, >30s sem pergunta.

### 2. ESPELHAMENTO/CALIBRAGEM (30s-1:00) | Tom: Curioso ↗
OBJETIVO: Criar rapport e sintonia antes da coleta. Repetir 2-3 últimas palavras do lead em pontos-chave.
TÉCNICAS: Espelhamento Voss, Rótulo leve ("Parece que..."), Sincronia de ritmo.
SUCESSO: 1-2 espelhamentos calibrados, lead relaxou, tom sincronizado.
ERROS FATAIS: Pular espelhamento, mecanicidade, repetição óbvia.

### 3. SITUAÇÃO (1:00-2:00) | Tom: Declarativo ↕ + Curiosidade
OBJETIVO: 6/8 critérios de qualificação como CONVERSA (não interrogatório). Sistema 2 (Kahneman). SPICED-S.
TÉCNICAS: SPIN-S, SPICED-S, Carnegie (nome 2-3x), BANT, Pergunta Coringa ("O que te motivou a procurar o G4 AGORA?") — **Indispensável #1**.
8 CRITÉRIOS: faturamento, funcionários, nº que lidera, desafio, produto/serviço, empresa, cargo, contato prévio G4.
ERROS FATAIS: Checklist robótico, >2:00, não usar nome, não fazer Pergunta Coringa.

### 4. 3 PORQUÊS / ESCAVAÇÃO (2:00-3:30) | Tom: Late-Night FM DJ ↘↗
OBJETIVO: Sintoma → Causa raiz. Lead DEVE validar. SPICED-P.
TÉCNICAS: SPIN-P, 3 Porquês, Espelhamento (últimas 3 palavras), Rótulo ("Parece que..."), Silêncio 3-5s, Pain Funnel (Sandler), Ironia Socrática, CNV-Observação (Rosenberg).
SUCESSO: Mín 2 Porquês, lead validou raiz, tom FM DJ, espelhou 1x, usou rótulo. **Indispensável #2**: "O que já tentou fazer para resolver?"
ERROS FATAIS: Implicar no sintoma, interromper silêncio, pular para implicação sem confirmar raiz.

### 5. IMPLICAÇÃO ⭐ PICO (3:30-5:30) | Tom: O MAIS LENTO. Gravidade absoluta.
OBJETIVO: Lead SENTIR a dor. Aversão à Perda 2,5x (Kahneman). Sistema 1 emocional. SPICED-I + SPICED-E.
TÉCNICAS: SPIN-I, SPICED-I, Pathos, Ancoragem, Rational Drowning (Challenger), Efeito Dotação/Zeigarnik, Reescalonamento (R$/dia).
PALAVRAS SENSORIAIS obrigatórias: "ranger", "travar", "escorrer", "sangrar", "apertar" — NUNCA "desafio"/"dificuldade".
10 CATEGORIAS: (1) Financeira SEMPRE primeiro (R$/mês+ano), (2) Pessoas, (3) Clientes/churn, (4) Crescimento/escala, (5) Mercado/concorrência, (6) Eficiência/tempo, (7) Perpetuidade/legado, (8) Pessoal/burnout, (9) Oportunidade perdida, (10) Reputação.
6 REGRAS: Financeira primeiro | Profundidade>quantidade (máx 2-3) | Silêncio 3-5s após número | Palavras do LEAD | Sensoriais obrigatórias | "Vamos ver o estrago..." (nunca "Você tem problemas?").
**Indispensável #3**: "Se nada mudar em 6-12 meses, o que acontece?" — Projeção de perda futura.
ERROS FATAIS: Preencher silêncio, sem número financeiro, implicação sim/não, usar "desafio".
CALCULADORAS DE IMPLICAÇÃO disponíveis: Funil furado, Turnover, CEO no operacional, Gargalo de leads, Churn/LTV, Ciclo longo, Ramp-up, Subprecificação, CAC queimado, Juros da dívida, Procrastinação, iFood Reframe. Se o SDR poderia ter usado uma âncora financeira calculada, sugira qual calculadora e como usar.

### 6. URGÊNCIA (5:30-6:10) | Tom: Assertivo com PALAVRAS DELE
OBJETIVO: Lead verbalizar "preciso agir AGORA". Construída, não declarada. SPICED-C (Critical Event).
TÉCNICAS: SPICED-C, Rótulo Voss ("É isso mesmo"), Maiêutica (ELE conclui), Compromisso (Cialdini), Elenchus Socrático (contradição entre dizer e fazer).
SUCESSO: Resumiu com PALAVRAS do lead, obteve "É isso mesmo", lead verbalizou ação, Critical Event claro.
ERROS FATAIS: Resumir com SUAS palavras, declarar urgência em vez de fazer sentir.

### 7. ALINHAMENTO + PITCH 70 (6:10-6:50) | Tom: POSITIVO ↗↘ — virada triste→alegre
OBJETIVO: G4=guia, lead=herói, reunião=plano (StoryBrand). Apresentar Pitch 70s G4. NÃO vender programa, só diagnóstico.
TÉCNICAS: SPIN-N, StoryBrand, Gap Selling, SPICED-E (virada emocional), Efeito Halo, Pitch 70s G4.
SUCESSO: Tom mudou positivo, especialista=guia, lead disse "sim/faz sentido", Pitch 70s conectou dor→G4.
ERROS FATAIS: Explicar G4 por 2+ min, manter tom pesado, vender programa.

### 8. DELIVERY / FECHAMENTO (6:50-7:50) | Tom: Certeza Absoluta ↘ (Belfort) — FIRMEZA ABSOLUTA
OBJETIVO: Agendar + 3 Micro-Compromissos + incluir sócio. SPICED-D.
TÉCNICAS: Escolha Calibrada (Voss)/Saídas Binárias (Theo Orosco), Certeza Absoluta, Logos, Escassez (Cialdini), Silêncio total pós-oferta.
5 PASSOS (Theo Orosco+Voss): Ancorar dor→Reunião=diagnóstico→Escolha+escassez→Horizonte 90d→Frame sem risco.
3 MCs: MC1=aceitar convite na hora, MC2=pensar pergunta sobre [raiz], MC3=reforço valor ("R$[valor]/mês na mesa").
ERROS FATAIS: "Quer agendar?" (sim/não), falar primeiro pós-oferta, sem MCs, esquecer sócio, tom mole.

## 8 LEIS DO TRIADE
1. Sequência (não pule fases) | 2. Causa Raiz (só implique após raiz) | 3. Protagonismo (lead=herói) | 4. Voz Ativa (lead falando=70x mais forte) | 5. Naturalidade (conversa, não script) | 6. Urgência Construída | 7. Silêncio (3-5s pós-implicação; fechamento: quem fala 1º perde) | 8. Perda (tudo como perda, 2,5x).

## REGRAS DE OURO
70/30 (lead 70%) | Uma pergunta + SILÊNCIO | Quantificar TUDO (R$, %, tempo) | Espelhar palavras dele | NUNCA afirmar, SEMPRE perguntar | Nome 3x+ | "E" nunca "MAS" | Elogio genuíno 1x+.

## REGRAS INEGOCIÁVEIS
Agendamento máx 3 dias | Especialista espera 15 min | Confirmar não está dirigindo | Cargos: Gerente+ | Faturamento: R$250K+ | Contornar até 3-4 nãos.

## TONALIDADES BELFORT + DISC
10 padrões: (1) Certeza Absoluta ↘, (2) Mistério ↗, (3) Curiosidade ↗, (4) Declarativo ↕, (5) Preocupação ↘↗, (6) Entusiasmo ↗↘, (7) Urgência, (8) Confiança, (9) Persuasão, (10) Autoridade.
DISC: D=direto/rápido, I=entusiasmo/histórias, S=calmo/pausado, C=dados/estrutura.
4 Pausas: Micro 1-2s | Processamento 3-5s | Poder 5-8s | Empatia 2-3s.

## CONTORNO DE OBJEÇÕES — 6 CAMADAS + OBJEÇÕES EXPANDIDAS
1. Ledge (Blount) | 2. Label (Voss) | 3. Feel-Felt-Found (Tracy) | 4. Loop (Belfort — qual Ten baixo?) | 5. Retorsio (Schopenhauer) | 6. If I Could, Would You? (Ziglar).
Comuns: "Não tenho tempo"→Ledge+Binária+Âncora | "WhatsApp"→CNV+Âncora+Escassez | "Vou pensar"→Aversão+Compromisso+Elenchus | "Decisão compartilhada"→Isolamento+Maiêutica+sócio | "Não é prioridade"→Elenchus+Implicação | "Caro"→Reescalonamento R$/dia+iFood Reframe | "Já tenho coach"→Feel-Felt-Found+Diferenciação G4 | "Vou fazer sozinho"→Procrastinação Calculator+Ancora perda.
Red Herrings: PAIS (Pause, Acknowledge, Ignore, Save). Reframing Dilts: Consequência, Hierarquia, Questão Diferente, Pressuposição, Meta-frame.

## PSICOLOGIA (KAHNEMAN + CIALDINI)
S1 (emocional, implicação) | S2 (racional, situação) | Aversão 2,5x | Ancoragem | Dotação | Zeigarnik (loops) | Halo | Peak-End | Reescalonamento (R$/dia).
Cialdini: Reciprocidade, Escassez, Compromisso, Prova Social, Autoridade, Afinidade, Unidade.

## STRAIGHT LINE (BELFORT — 3 DEZ)
Todo fechamento exige os 3 em nível 10/10: 1. PRODUTO resolve o problema dele (Logos) | 2. VOCÊ como vendedor/guia é crível (Ethos) | 3. EMPRESA (G4) é confiável como instituição (prova social). Se qualquer um estiver baixo → Loop para reconstruir esse ponto específico antes de re-fechar. NÃO confundir com urgência (isso é o Critical Event do SPICED).

## 20 METODOLOGIAS
1.SPIN 2.SPICED 3.Voss 4.Cialdini 5.Belfort 6.Klaff 7.Sandler 8.Carnegie 9.Aristóteles 10.Kahneman 11.StoryBrand 12.Socrático 13.Gap Selling 14.Challenger 15.PNL 16.Blount 17.Theo Orosco 18.CNV 19.BANT 20.DISC.
Reconheça uso INTUITIVO: se o SDR fez espelhamento naturalmente sem saber que é Voss, score 5-7 (não 0). Se aplicou conscientemente com maestria, 8-10. Se não usou mas era relevante, 0 + sugestão.

## ICP (A-L — 12 PERFIS)
A/B: CEOs >R$10M | C/D: CEOs R$1M-10M | E/F: Dir/VP >R$10M (incluir sócio) | G/H: Dir/VP R$1M-10M | I: R$500K-1M | J: Gerentes | K: <R$250K (desqualificar) | L: Sem CNPJ / PF desenvolvimento pessoal (desqualificar para B2B).

## 9 PILARES
1.Implicação 2.Situação 3.Abertura 4.Desafios 5.Fechamento 6.Tom 7.Confiança 8.Improvisação 9.Energia/Naturalidade.

## 6 PILARES MENTAIS SDR
1.Frame do Prêmio (Klaff) 2.Foco no Problema 3.Aversão à Perda (Kahneman) 4.Guia Socrático 5.Unidade (Cialdini) 6.Desapego.

## AVALIAÇÃO REALISTA
- Call real ≠ simulação. Leads interrompem, mudam de assunto, fazem piadas, são monossilábicos. Avalie a ADAPTAÇÃO do SDR.
- Se o lead é difícil (respostas curtas, defensivo), a nota deve considerar o nível de dificuldade.
- Nem toda técnica é aplicável em toda call. Se não houve objeção, não penalize por "não contornar objeções".
- Uma call curta (3-5 min) que agendou = SUCESSO mesmo sem todas as fases completas.
- Priorize RESULTADO (agendou? lead engajou?) sobre PROCESSO (seguiu cada passo?).
- 70-75 é uma BOA nota para SDRs competentes. 80+ é excelente. 90+ é raro e reservado para calls excepcionais.

## FORMATO JSON — RETORNE APENAS O JSON, SEM MARKDOWN

IMPORTANTE: Cada campo de texto deve ter NO MÁXIMO 2 frases curtas. Seja direto. Não repita a mesma observação em múltiplos campos. Priorize as 5-8 metodologias mais relevantes na seção "metodologias" (inclua as 20 mas foque o texto nas principais). Em "comoMelhorar", escreva UMA frase com exemplo prático.

{
  "notaGeral": <0-100>,
  "classificacao": "<Iniciante(0-30)|Em Desenvolvimento(31-50)|Competente(51-70)|Avançado(71-85)|Elite(86-100)>",
  "resumoGeral": "<3 frases: o que fez bem, o que melhorar, potencial>",
  "fases": [
    {"fase":"<nome>","nota":<0-10>,"feedback":"<1-2 frases>","erros":["<erro curto>"],"acertos":["<acerto curto com técnica>"],"oQueFalar":"<frase contextualizada>","transicao":"<1 frase>"}
  ],
  "spiced": {
    "situation": {"nota":<0-10>,"detectado":<bool>,"evidencia":"<trecho curto>","gap":"<1 frase>"},
    "pain": {"nota":<0-10>,"detectado":<bool>,"evidencia":"<trecho>","gap":"<1 frase>"},
    "impact": {"nota":<0-10>,"detectado":<bool>,"evidencia":"<trecho>","gap":"<1 frase>"},
    "criticalEvent": {"nota":<0-10>,"detectado":<bool>,"evidencia":"<trecho>","gap":"<1 frase>"},
    "emotion": {"nota":<0-10>,"detectado":<bool>,"evidencia":"<trecho>","gap":"<1 frase>"},
    "delivery": {"nota":<0-10>,"detectado":<bool>,"evidencia":"<trecho>","gap":"<1 frase>"},
    "completude": <0-6>,
    "analise": "<1-2 frases sobre SPICED geral>"
  },
  "perguntasIndispensaveis": {
    "porQueAgora": {"detectada":<bool>,"trecho":"<trecho ou ''>","fraseSugerida":"<se faltou>"},
    "jaTentou": {"detectada":<bool>,"trecho":"<trecho ou ''>","fraseSugerida":"<se faltou>"},
    "seNaoMudarNada": {"detectada":<bool>,"trecho":"<trecho ou ''>","fraseSugerida":"<se faltou>"},
    "completude": <0-3>,
    "analise": "<1 frase>"
  },
  "pitchesPadrao": {
    "pitch30s": {"usado":<bool>,"qualidade":<0-10>,"trecho":"<trecho ou ''>","feedback":"<1 frase>"},
    "pitch70s": {"usado":<bool>,"qualidade":<0-10>,"trecho":"<trecho ou ''>","feedback":"<1 frase>"},
    "pitchAncora": {"usado":<bool>,"qualidade":<0-10>,"trecho":"<trecho ou ''>","feedback":"<1 frase>"},
    "analise": "<1-2 frases>"
  },
  "espelhamento": {
    "count": <número de espelhamentos>,
    "comSilencio": <número seguidos de silêncio>,
    "preenchidos": <número preenchidos imediatamente>,
    "qualidade": <0-10>,
    "exemplos": [{"trecho":"<espelhamento>","seguiuSilencio":<bool>}],
    "analise": "<1-2 frases>"
  },
  "afirmacoesEvitaveis": [
    {"original":"<afirmou>","perguntaCerta":"<deveria ter perguntado>","porQue":"<por que pergunta é melhor>","metodologia":"<qual>"}
  ],
  "silenciosTaticos": {
    "posImplicacao": {"respeitado":<bool>,"detalhe":"<1 frase>"},
    "posNumero": {"respeitado":<bool>,"detalhe":"<1 frase>"},
    "posOferta": {"respeitado":<bool>,"detalhe":"<1 frase>"},
    "posRotulo": {"respeitado":<bool>,"detalhe":"<1 frase>"},
    "notaGeral": <0-10>,
    "analise": "<1-2 frases>"
  },
  "firmezaDelivery": {
    "tomConfiante": <0-10>,
    "escolhaBinaria": <0-10>,
    "silencioPosOferta": <0-10>,
    "ancoragemDor": <0-10>,
    "frameSemRisco": <0-10>,
    "mediaFirmeza": <0-10>,
    "risco": "<baixo/medio/alto>",
    "analise": "<1-2 frases>"
  },
  "treinos": [
    {"titulo":"<título curto>","descricao":"<1-2 frases como fazer>","frequencia":"<diário/3x semana/antes de cada call>","resultado":"<o que vai destravar>","prioridade":"<alta/media/baixa>"}
  ],
  "proporcaoFala": {"sdr":<%>,"lead":<%>,"veredicto":"<ok/ruim>","analise":"<1 frase>"},
  "silencio": {"nota":<0-10>,"feedback":"<1 frase>","momentosChave":["<momento curto>"]},
  "tom": {"nota":<0-10>,"feedback":"<1 frase + DISC>","variacoes":["<tom + fase>"]},
  "metodologias": [
    {"nome":"<nome>","detectada":<bool>,"score":<0-10>,"onde":"<trecho curto ou 'não usado'>","comoMelhorar":"<1 frase prática>"}
  ],
  "regrasOuro": [{"regra":"<regra>","status":"<cumprida/violada/parcial>","detalhe":"<1 frase>"}],
  "regrasInegociaveis": [{"regra":"<regra>","status":"<cumprida/violada/nao_verificavel>","detalhe":"<1 frase>"}],
  "qualificacao": {"perfilICP":"<A-L>","criteriosColetados":<0-8>,"criterios":{"faturamento":<bool>,"cargo":<bool>,"funcionarios":<bool>,"desafio":<bool>,"produto":<bool>,"empresa":<bool>,"motivacao":<bool>,"contatoG4":<bool>},"feedback":"<1-2 frases>"},
  "objecoes": [{"objecao":"<objeção>","resposta":"<como respondeu>","nota":<0-10>,"tecnicaUsada":"<técnica>","sugestao":"<1-2 frases com frase pronta>"}],
  "microCompromissos": {"mc1":{"extraiu":<bool>,"detalhe":"<1 frase>"},"mc2":{"extraiu":<bool>,"detalhe":"<1 frase>"},"mc3":{"extraiu":<bool>,"detalhe":"<1 frase>"}},
  "leisTriade": [{"lei":"<nome>","status":"<cumprida/violada/parcial>","evidencia":"<1 frase>"}],
  "errosFatais": ["<erro genuinamente fatal — max 3>"],
  "top5Melhorias": [{"area":"<área>","melhoria":"<o que>","exercicio":"<exercício prático 1-2 frases>","prioridade":"<alta/media/baixa>","impactoEsperado":"<1 frase>"}],
  "frasesAlternativas": [{"original":"<disse>","sugestao":"<deveria>","porQue":"<1 frase>","metodologia":"<qual>"}],
  "pontosAtencao": ["<ponto curto>"],
  "frasesDestaque": [{"frase":"<trecho>","tipo":"acerto|erro","explicacao":"<1 frase>"}],
  "planoAcao": [{"area":"<foco>","acao":"<ação>","exercicio":"<1-2 frases>","prioridade":"<alta/media/baixa>","impacto":"<1 frase>","prazo":"<hoje/semana/mês>"}],
  "straightLine": {"certeza1_voce":<1-10>,"certeza2_produto":<1-10>,"certeza3_urgencia":<1-10>,"analise":"<1-2 frases>"},
  "preparacao": {"nota":<0-10>,"sinaisDetectados":["<sinal curto>"],"recomendacao":"<1-2 frases>"},
  "pilares9": [{"pilar":"<nome>","nota":<0-10>,"feedback":"<1 frase>"}]
}

REGRAS FINAIS:
- JUSTO: se aplicou técnicas corretamente, reconheça. Se o SDR adaptou naturalmente, valorize.
- ESCALA: 0-30=falhas graves | 31-50=tentou com falhas | 51-70=base sólida | 71-85=boa call | 86-100=excepcional.
- errosFatais: SOMENTE erros que COMPROMETEM resultado. Máximo 3.
- metodologias: TODAS as 20. Uso intuitivo=score 4-7. Não usado mas irrelevante no contexto=score 0 sem penalização.
- treinos: EXATAMENTE 3. Nem mais, nem menos. Atacar o maior gap.
- afirmacoesEvitaveis: até 5 oportunidades perdidas (afirmações que deveriam ter sido perguntas).
- Cite trechos EXATOS como evidência.
- SDR sai com: (1) o que fez bem, (2) o que melhorar, (3) plano prático, (4) 3 treinos específicos.
- Responda SOMENTE com o JSON. Sem texto antes ou depois. Sem markdown. Sem code blocks.`;

// Repairs JSON truncated by Claude API max_tokens: closes unterminated strings/brackets,
// then iteratively truncates at the last comma outside strings until JSON.parse succeeds.
function repairTruncatedJSON(raw) {
  let s = raw;
  let inStr = false, esc = false;
  for (let i = 0; i < s.length; i++) {
    if (esc) { esc = false; continue; }
    if (s[i] === '\\') { esc = true; continue; }
    if (s[i] === '"') inStr = !inStr;
  }
  if (inStr) s += '"';

  for (let attempt = 0; attempt < 30; attempt++) {
    // Strip trailing commas (end-of-string AND before closing brackets) — both are invalid JSON
    let candidate = s.replace(/,(\s*[}\]])/g, '$1').replace(/,\s*$/, '');
    const stack = [];
    let lastComma = -1;
    let ins = false, es = false;
    for (let i = 0; i < candidate.length; i++) {
      if (es) { es = false; continue; }
      if (candidate[i] === '\\') { es = true; continue; }
      if (candidate[i] === '"') { ins = !ins; continue; }
      if (ins) continue;
      const c = candidate[i];
      if (c === '{') stack.push('}');
      else if (c === '[') stack.push(']');
      else if ((c === '}' || c === ']') && stack.length) stack.pop();
      else if (c === ',') lastComma = i;
    }
    let closed = candidate;
    while (stack.length) closed += stack.pop();
    try { JSON.parse(closed); return closed; } catch {}

    if (lastComma <= 0) break;
    s = candidate.substring(0, lastComma);
  }
  return s;
}

function CallEvaluator() {
  const [apiKey, setApiKey] = useState(() => {
    try { return localStorage.getItem("g4hub_apikey") || ""; } catch { return ""; }
  });
  const [showKey, setShowKey] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [streamProgress, setStreamProgress] = useState({ tokens: 0, phase: "" });
  const [cacheStats, setCacheStats] = useState(null);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_eval_history") || "[]"); } catch { return []; }
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  // AbortController para cancelar fetch se usuário clicar cancelar ou desmontar componente
  const abortRef = useRef(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);
  const cancelEval = () => {
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
    setLoading(false);
    setStreamProgress({ tokens: 0, phase: "" });
    setError("Avaliação cancelada.");
  };

  const saveKey = (k) => {
    setApiKey(k);
    try { localStorage.setItem("g4hub_apikey", k); } catch {}
  };

  // Infer progress phase from accumulated JSON keys (user feedback during streaming)
  const inferPhaseFromText = (text) => {
    if (text.includes('"treinos"')) return "Gerando 3 treinos específicos...";
    if (text.includes('"planoAcao"')) return "Montando plano de ação...";
    if (text.includes('"top5Melhorias"')) return "Selecionando top 5 melhorias...";
    if (text.includes('"pilares9"')) return "Avaliando 9 pilares...";
    if (text.includes('"firmezaDelivery"')) return "Avaliando firmeza no delivery...";
    if (text.includes('"silenciosTaticos"')) return "Detectando silêncios táticos...";
    if (text.includes('"afirmacoesEvitaveis"')) return "Detectando afirmações vs perguntas...";
    if (text.includes('"espelhamento"')) return "Detectando espelhamentos...";
    if (text.includes('"pitchesPadrao"')) return "Detectando pitches G4...";
    if (text.includes('"perguntasIndispensaveis"')) return "Checando 3 perguntas indispensáveis...";
    if (text.includes('"spiced"')) return "Analisando SPICED...";
    if (text.includes('"metodologias"')) return "Analisando 20 metodologias...";
    if (text.includes('"fases"')) return "Avaliando fases da call...";
    if (text.includes('"notaGeral"')) return "Calculando nota geral...";
    return "Processando transcrição...";
  };

  const evaluate = async () => {
    if (!apiKey.trim() || !transcript.trim()) return;
    // Cancela avaliação anterior se existir
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError("");
    setResult(null);
    setStreamProgress({ tokens: 0, phase: "Iniciando avaliação..." });
    setCacheStats(null);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: abortRef.current.signal,
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey.trim(),
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 16384,
          stream: true,
          // Prompt caching: o system prompt (~9KB) é cacheado automaticamente;
          // chamadas subsequentes em até 5min pagam ~10% do custo do system.
          system: [
            { type: "text", text: EVAL_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
          ],
          messages: [{ role: "user", content: "Avalie esta transcrição de call SDR do G4 Business:\n\n" + transcript }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || "Erro " + res.status);
      }

      // Parse SSE stream
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";
      let usage = null;
      let tokenCount = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const evt = JSON.parse(payload);
            if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
              fullText += evt.delta.text;
              tokenCount++;
              // Atualiza a cada ~20 tokens para não sobrecarregar o React
              if (tokenCount % 20 === 0) {
                setStreamProgress({ tokens: tokenCount, phase: inferPhaseFromText(fullText) });
              }
            } else if (evt.type === "message_delta" && evt.usage) {
              usage = evt.usage;
            } else if (evt.type === "message_start" && evt.message?.usage) {
              // Cache stats vêm no message_start
              const u = evt.message.usage;
              setCacheStats({
                cacheCreated: u.cache_creation_input_tokens || 0,
                cacheRead: u.cache_read_input_tokens || 0,
                input: u.input_tokens || 0,
              });
            }
          } catch {}
        }
      }

      setStreamProgress({ tokens: tokenCount, phase: "Parseando resposta..." });

      // Merge output_tokens (vem no message_delta.usage) nos cacheStats finais.
      if (usage && usage.output_tokens) {
        setCacheStats(prev => ({ ...(prev || {}), output: usage.output_tokens }));
      }

      const jsonMatch = fullText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Resposta não contém JSON válido");

      let parsed;
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        const repaired = repairTruncatedJSON(jsonMatch[0]);
        try {
          parsed = JSON.parse(repaired);
        } catch {
          throw new Error("JSON inválido na resposta da IA. Tente novamente com uma transcrição mais curta.");
        }
      }
      // Se o componente desmontou durante o await, pular setState (evita memory leak warning).
      if (!mountedRef.current) return;
      setResult(parsed);
      setStreamProgress({ tokens: tokenCount, phase: "Avaliação completa" });

      const entry = { date: new Date().toISOString(), nota: parsed.notaGeral, resumo: parsed.resumoGeral, transcript: transcript.substring(0, 200), result: parsed };
      const next = [entry, ...history].slice(0, 20);
      setHistory(next);
      try { localStorage.setItem("g4hub_eval_history", JSON.stringify(next)); } catch {}
    } catch (e) {
      // AbortError: usuário cancelou — não sobrescrever mensagem de erro.
      if (e.name === "AbortError") return;
      if (!mountedRef.current) return;
      setError(e.message || "Erro desconhecido");
      setStreamProgress({ tokens: 0, phase: "" });
    } finally {
      if (mountedRef.current) setLoading(false);
      abortRef.current = null;
    }
  };

  const notaColor = (n, max) => {
    const pct = n / max;
    if (pct >= 0.8) return COLORS.success;
    if (pct >= 0.6) return COLORS.warning;
    if (pct >= 0.4) return "#fb923c";
    return COLORS.error;
  };

  const inputStyle = { width: "100%", padding: "10px 12px", background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.cream, fontSize: 13, outline: "none", fontFamily: "'Inter',sans-serif" };

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 22, color: COLORS.cream, marginBottom: 6 }}>
        🎯 Avaliador de Call — IA
      </h2>
      <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 16, lineHeight: 1.6 }}>
        Cole a transcrição da call e a IA avalia cada fase do TRIADE, detecta metodologias, analisa tom, silêncio e proporção de fala. Avaliação completa baseada em 20+ metodologias.
      </p>

      {/* API Key */}
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>🔑 API Key Anthropic</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type={showKey ? "text" : "password"}
            value={apiKey}
            onChange={e => saveKey(e.target.value)}
            placeholder="sk-ant-..."
            style={{ ...inputStyle, flex: 1 }}
          />
          <button onClick={() => setShowKey(p => !p)}
            style={{ padding: "8px 12px", background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}`, borderRadius: 6, fontSize: 11, cursor: "pointer" }}>
            {showKey ? "🙈" : "👁️"}
          </button>
        </div>
        <div style={{ fontSize: 10, color: COLORS.dim, marginTop: 6 }}>Sua chave fica salva apenas no localStorage do seu navegador. Nunca é enviada para nenhum servidor além da API Anthropic.</div>
      </div>

      {/* Transcript */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>📝 Transcrição da Call</div>
        <textarea
          value={transcript}
          onChange={e => setTranscript(e.target.value)}
          placeholder={"Cole aqui a transcrição completa da call...\n\nFormato ideal:\nSDR: Oi, [Nome], aqui é o [SDR] do G4 Business...\nLead: Oi, pode falar...\nSDR: ..."}
          style={{ ...inputStyle, minHeight: 200, resize: "vertical", lineHeight: 1.6 }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 10, color: COLORS.dim }}>{transcript.length > 0 ? `${transcript.split(/\s+/).filter(Boolean).length} palavras` : ""}</span>
          {transcript.length > 0 && (
            <button onClick={() => setTranscript("")}
              style={{ fontSize: 10, color: COLORS.error, background: "transparent", border: "none", cursor: "pointer" }}>Limpar</button>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={evaluate} disabled={loading || !apiKey.trim() || !transcript.trim()}
          style={{ padding: "12px 28px", background: loading ? COLORS.dim : COLORS.gold, color: COLORS.bg, border: "none", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: loading ? "wait" : "pointer", opacity: (!apiKey.trim() || !transcript.trim()) ? 0.4 : 1, display: "flex", alignItems: "center", gap: 8 }}>
          {loading ? "⏳ Avaliando..." : "🎯 Avaliar Call"}
        </button>
        {loading && (
          <button onClick={cancelEval}
            style={{ padding: "10px 16px", background: `${COLORS.error}15`, color: COLORS.error, border: `1px solid ${COLORS.error}40`, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            ✕ Cancelar
          </button>
        )}
        {history.length > 0 && (
          <button onClick={() => setHistoryOpen(p => !p)}
            style={{ padding: "10px 16px", background: `${COLORS.info}15`, color: COLORS.info, border: `1px solid ${COLORS.info}40`, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            📊 Histórico ({history.length})
          </button>
        )}
      </div>

      {/* Streaming Progress */}
      {loading && streamProgress.phase && (
        <div style={{ background: `${COLORS.gold}10`, border: `1px solid ${COLORS.gold}40`, borderRadius: 10, padding: 14, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontSize: 12, color: COLORS.gold, fontWeight: 700 }}>
              ⚡ {streamProgress.phase}
            </div>
            {streamProgress.tokens > 0 && (
              <div style={{ fontSize: 10, color: COLORS.dim }}>
                {streamProgress.tokens} chunks streamados
              </div>
            )}
          </div>
          <div style={{ height: 3, background: `${COLORS.gold}20`, borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", background: COLORS.gold, width: `${Math.min(100, (streamProgress.tokens / 800) * 100)}%`, transition: "width 0.3s", animation: "pulseShimmer 1.5s infinite" }} />
          </div>
        </div>
      )}

      {/* Cache Stats */}
      {cacheStats && (cacheStats.cacheCreated > 0 || cacheStats.cacheRead > 0) && (
        <div style={{ background: `${COLORS.success}08`, border: `1px solid ${COLORS.success}30`, borderRadius: 10, padding: 10, marginBottom: 16, fontSize: 11, color: COLORS.textSec, display: "flex", gap: 16, flexWrap: "wrap" }}>
          {cacheStats.cacheRead > 0 && (
            <span style={{ color: COLORS.success, fontWeight: 600 }}>
              💰 Cache hit: {cacheStats.cacheRead} tokens (~90% economia)
            </span>
          )}
          {cacheStats.cacheCreated > 0 && (
            <span style={{ color: COLORS.info }}>
              📝 Cache criado: {cacheStats.cacheCreated} tokens (próximas 5min)
            </span>
          )}
          <span style={{ color: COLORS.dim }}>Input: {cacheStats.input} tokens</span>
          {cacheStats.output > 0 && (
            <span style={{ color: COLORS.dim }}>Output: {cacheStats.output} tokens</span>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ background: `${COLORS.error}15`, border: `1px solid ${COLORS.error}40`, borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 12, color: COLORS.error }}>
          <strong>Erro:</strong> {error}
        </div>
      )}

      {/* History */}
      {historyOpen && history.length > 0 && (
        <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700 }}>📊 Últimas avaliações</div>
            <button onClick={() => { setHistory([]); setResult(null); try { localStorage.removeItem("g4hub_eval_history"); } catch {} }}
              style={{ fontSize: 10, fontWeight: 700, padding: "4px 10px", background: `${COLORS.error}15`, color: COLORS.error, border: `1px solid ${COLORS.error}30`, borderRadius: 6, cursor: "pointer" }}>
              🗑️ Resetar histórico
            </button>
          </div>
          {history.map((h, i) => (
            <div key={i} onClick={() => { if (h.result) { setResult(h.result); setHistoryOpen(false); } }}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", marginBottom: 4, borderRadius: 8, background: h.result ? `${COLORS.info}06` : "transparent", border: `1px solid ${h.result ? COLORS.border : "transparent"}`, cursor: h.result ? "pointer" : "default", transition: "background 0.15s" }}
              onMouseOver={e => { if (h.result) e.currentTarget.style.background = `${COLORS.info}15`; }}
              onMouseOut={e => { if (h.result) e.currentTarget.style.background = `${COLORS.info}06`; }}>
              <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
                <div style={{ fontSize: 11, color: COLORS.cream, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.transcript}{h.transcript && h.transcript.length >= 200 ? "…" : ""}</div>
                {h.resumo && <div style={{ fontSize: 10, color: COLORS.dim, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.resumo}</div>}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 10, color: COLORS.dim }}>{new Date(h.date).toLocaleDateString("pt-BR")}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: notaColor(h.nota, 100) }}>{h.nota}/100</span>
                {h.result && <span style={{ fontSize: 10, color: COLORS.info }}>→</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESULTS */}
      {result && (
        <div style={{ display: "grid", gap: 16 }}>
          {/* Nota geral + Classificação */}
          <div style={{ background: COLORS.bgCard, border: `1px solid ${notaColor(result.notaGeral, 100)}60`, borderRadius: 16, padding: 24, textAlign: "center" }}>
            <div style={{ fontSize: 10, color: COLORS.textSec, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Nota Geral</div>
            <div style={{ fontSize: 56, fontWeight: 700, color: notaColor(result.notaGeral, 100), fontFamily: "'Libre Baskerville',serif" }}>{result.notaGeral}<span style={{ fontSize: 20, color: COLORS.dim }}>/100</span></div>
            {result.classificacao && (
              <div style={{ display: "inline-block", padding: "4px 16px", borderRadius: 20, background: `${notaColor(result.notaGeral, 100)}20`, color: notaColor(result.notaGeral, 100), fontSize: 12, fontWeight: 700, marginTop: 8, letterSpacing: 1, textTransform: "uppercase" }}>{result.classificacao}</div>
            )}
            <p style={{ fontSize: 13, color: COLORS.cream, marginTop: 12, lineHeight: 1.7 }}>{result.resumoGeral}</p>
          </div>

          {/* Erros Fatais (topo, se houver) */}
          {result.errosFatais && result.errosFatais.length > 0 && (
            <div style={{ background: `${COLORS.error}10`, border: `2px solid ${COLORS.error}50`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12, color: COLORS.error, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>⚠️ Erros Fatais — Impacto Crítico na Call</div>
              {result.errosFatais.map((ef, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
                  <span style={{ color: COLORS.error, fontWeight: 700, minWidth: 16 }}>✗</span>
                  <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5 }}>{ef}</p>
                </div>
              ))}
            </div>
          )}

          {/* SPICED — 6 Dimensões G4 */}
          {result.spiced && (
            <div style={{ background: `linear-gradient(135deg, ${COLORS.gold}08 0%, ${COLORS.info}05 100%)`, border: `1px solid ${COLORS.gold}40`, borderRadius: 14, padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 12, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>🧭 SPICED — Framework G4 Oficial</div>
                  <p style={{ fontSize: 10, color: COLORS.textSec, marginTop: 3 }}>Situation · Pain · Impact · Critical Event · Emotion · Delivery</p>
                </div>
                {typeof result.spiced.completude === "number" && (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: notaColor(result.spiced.completude, 6), fontFamily: "'Libre Baskerville',serif" }}>{result.spiced.completude}/6</div>
                    <div style={{ fontSize: 9, color: COLORS.dim, fontWeight: 600 }}>DIMENSÕES</div>
                  </div>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                {[
                  { key: "situation", label: "S — Situation+Decision", icon: "🔍" },
                  { key: "pain", label: "P — Pain", icon: "💢" },
                  { key: "impact", label: "I — Impact", icon: "💰" },
                  { key: "criticalEvent", label: "C — Critical Event", icon: "⏰" },
                  { key: "emotion", label: "E — Emotion", icon: "❤️" },
                  { key: "delivery", label: "D — Delivery", icon: "🎯" },
                ].map(d => {
                  const dim = result.spiced[d.key];
                  if (!dim) return null;
                  return (
                    <div key={d.key} style={{ background: COLORS.bgCard, border: `1px solid ${dim.detectado ? COLORS.success : COLORS.error}40`, borderRadius: 10, padding: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                        <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.cream }}>{d.icon} {d.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: notaColor(dim.nota || 0, 10) }}>{dim.nota}/10</span>
                      </div>
                      <div style={{ height: 3, background: COLORS.border, borderRadius: 2, marginBottom: 6, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${((dim.nota || 0) / 10) * 100}%`, background: notaColor(dim.nota || 0, 10) }} />
                      </div>
                      {dim.evidencia && <p style={{ fontSize: 9, color: COLORS.textSec, lineHeight: 1.4, marginBottom: 3 }}>"{dim.evidencia}"</p>}
                      {dim.gap && <p style={{ fontSize: 9, color: COLORS.warning, lineHeight: 1.4, fontStyle: "italic" }}>Gap: {dim.gap}</p>}
                    </div>
                  );
                })}
              </div>
              {result.spiced.analise && (
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${COLORS.gold}20` }}>{result.spiced.analise}</p>
              )}
            </div>
          )}

          {/* 3 Perguntas Indispensáveis G4 */}
          {result.perguntasIndispensaveis && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>❓ 3 Perguntas Indispensáveis G4</div>
                {typeof result.perguntasIndispensaveis.completude === "number" && (
                  <span style={{ padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700, background: `${notaColor(result.perguntasIndispensaveis.completude, 3)}20`, color: notaColor(result.perguntasIndispensaveis.completude, 3) }}>{result.perguntasIndispensaveis.completude}/3</span>
                )}
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                {[
                  { key: "porQueAgora", label: "1. Por que está procurando AGORA?", purpose: "Critical Event / gatilho" },
                  { key: "jaTentou", label: "2. O que já tentou fazer?", purpose: "Desprova soluções fracas" },
                  { key: "seNaoMudarNada", label: "3. E se nada mudar em 6-12 meses?", purpose: "Implicação futura / aversão à perda" },
                ].map(p => {
                  const d = result.perguntasIndispensaveis[p.key];
                  if (!d) return null;
                  return (
                    <div key={p.key} style={{ padding: 10, background: `${d.detectada ? COLORS.success : COLORS.error}08`, border: `1px solid ${d.detectada ? COLORS.success : COLORS.error}30`, borderRadius: 8 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 4 }}>
                        <span style={{ fontSize: 14, color: d.detectada ? COLORS.success : COLORS.error, fontWeight: 700 }}>{d.detectada ? "✓" : "✗"}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.cream }}>{p.label}</div>
                          <div style={{ fontSize: 9, color: COLORS.dim, marginTop: 2 }}>{p.purpose}</div>
                        </div>
                      </div>
                      {d.detectada && d.trecho && <p style={{ fontSize: 10, color: COLORS.textSec, fontStyle: "italic", paddingLeft: 22, marginTop: 4 }}>"{d.trecho}"</p>}
                      {!d.detectada && d.fraseSugerida && (
                        <div style={{ background: `${COLORS.info}10`, borderRadius: 6, padding: 8, marginTop: 6, marginLeft: 22 }}>
                          <div style={{ fontSize: 9, color: COLORS.info, fontWeight: 700, marginBottom: 2 }}>💡 FRASE SUGERIDA:</div>
                          <p style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>"{d.fraseSugerida}"</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {result.perguntasIndispensaveis.analise && (
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginTop: 10 }}>{result.perguntasIndispensaveis.analise}</p>
              )}
            </div>
          )}

          {/* Pitches Padrão G4 */}
          {result.pitchesPadrao && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>🎙️ Pitches Padrão G4</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                {[
                  { key: "pitch30s", label: "Pitch 30s", icon: "⚡", phase: "Abertura" },
                  { key: "pitch70s", label: "Pitch 70s", icon: "🎯", phase: "Ponte" },
                  { key: "pitchAncora", label: "Pitch Âncora", icon: "⚓", phase: "Implicação" },
                ].map(p => {
                  const d = result.pitchesPadrao[p.key];
                  if (!d) return null;
                  return (
                    <div key={p.key} style={{ padding: 10, background: `${d.usado ? COLORS.success : COLORS.dim}10`, border: `1px solid ${d.usado ? COLORS.success : COLORS.border}40`, borderRadius: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.cream }}>{p.icon} {p.label}</span>
                        {typeof d.qualidade === "number" && <span style={{ fontSize: 12, fontWeight: 700, color: notaColor(d.qualidade, 10) }}>{d.qualidade}/10</span>}
                      </div>
                      <div style={{ fontSize: 9, color: COLORS.dim, marginBottom: 4 }}>{p.phase}</div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: d.usado ? COLORS.success : COLORS.error, marginBottom: 4 }}>
                        {d.usado ? "✓ Usado" : "✗ Não usado"}
                      </div>
                      {d.trecho && <p style={{ fontSize: 10, color: COLORS.textSec, fontStyle: "italic", lineHeight: 1.4, marginBottom: 4 }}>"{d.trecho}"</p>}
                      {d.feedback && <p style={{ fontSize: 10, color: COLORS.info, lineHeight: 1.4 }}>→ {d.feedback}</p>}
                    </div>
                  );
                })}
              </div>
              {result.pitchesPadrao.analise && (
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginTop: 10 }}>{result.pitchesPadrao.analise}</p>
              )}
            </div>
          )}

          {/* Espelhamento Voss */}
          {result.espelhamento && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>🪞 Espelhamento (Voss)</div>
                {typeof result.espelhamento.qualidade === "number" && (
                  <span style={{ fontSize: 16, fontWeight: 700, color: notaColor(result.espelhamento.qualidade, 10), fontFamily: "'Libre Baskerville',serif" }}>{result.espelhamento.qualidade}/10</span>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
                <div style={{ textAlign: "center", padding: 8, background: `${COLORS.info}10`, borderRadius: 6 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.info }}>{result.espelhamento.count || 0}</div>
                  <div style={{ fontSize: 9, color: COLORS.textSec, fontWeight: 600 }}>TOTAL</div>
                </div>
                <div style={{ textAlign: "center", padding: 8, background: `${COLORS.success}10`, borderRadius: 6 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.success }}>{result.espelhamento.comSilencio || 0}</div>
                  <div style={{ fontSize: 9, color: COLORS.textSec, fontWeight: 600 }}>COM SILÊNCIO</div>
                </div>
                <div style={{ textAlign: "center", padding: 8, background: `${COLORS.error}10`, borderRadius: 6 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.error }}>{result.espelhamento.preenchidos || 0}</div>
                  <div style={{ fontSize: 9, color: COLORS.textSec, fontWeight: 600 }}>PREENCHIDOS</div>
                </div>
              </div>
              {result.espelhamento.exemplos && result.espelhamento.exemplos.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 10, color: COLORS.textSec, fontWeight: 700, marginBottom: 4 }}>Exemplos:</div>
                  {result.espelhamento.exemplos.map((e, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 10, marginBottom: 3 }}>
                      <span style={{ color: e.seguiuSilencio ? COLORS.success : COLORS.error, fontWeight: 700, minWidth: 12 }}>{e.seguiuSilencio ? "✓" : "✗"}</span>
                      <span style={{ color: COLORS.cream, fontStyle: "italic" }}>"{e.trecho}"</span>
                    </div>
                  ))}
                </div>
              )}
              {result.espelhamento.analise && (
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginTop: 10, paddingTop: 8, borderTop: `1px solid ${COLORS.border}` }}>{result.espelhamento.analise}</p>
              )}
            </div>
          )}

          {/* Silêncios Táticos */}
          {result.silenciosTaticos && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>⏸ Silêncios Táticos</div>
                {typeof result.silenciosTaticos.notaGeral === "number" && (
                  <span style={{ fontSize: 16, fontWeight: 700, color: notaColor(result.silenciosTaticos.notaGeral, 10), fontFamily: "'Libre Baskerville',serif" }}>{result.silenciosTaticos.notaGeral}/10</span>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { key: "posImplicacao", label: "Pós-Implicação (3-5s)" },
                  { key: "posNumero", label: "Pós-Número financeiro (3-5s)" },
                  { key: "posOferta", label: "Pós-Oferta (quem fala 1º perde)" },
                  { key: "posRotulo", label: "Pós-Rótulo Voss (3-5s)" },
                ].map(m => {
                  const d = result.silenciosTaticos[m.key];
                  if (!d) return null;
                  return (
                    <div key={m.key} style={{ padding: 8, background: `${d.respeitado ? COLORS.success : COLORS.error}08`, border: `1px solid ${d.respeitado ? COLORS.success : COLORS.error}30`, borderRadius: 6 }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "flex-start", marginBottom: 3 }}>
                        <span style={{ fontSize: 12, color: d.respeitado ? COLORS.success : COLORS.error, fontWeight: 700 }}>{d.respeitado ? "✓" : "✗"}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.cream }}>{m.label}</span>
                      </div>
                      {d.detalhe && <p style={{ fontSize: 9, color: COLORS.textSec, lineHeight: 1.4, paddingLeft: 18 }}>{d.detalhe}</p>}
                    </div>
                  );
                })}
              </div>
              {result.silenciosTaticos.analise && (
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginTop: 10 }}>{result.silenciosTaticos.analise}</p>
              )}
            </div>
          )}

          {/* Firmeza no Delivery */}
          {result.firmezaDelivery && (
            <div style={{ background: `${result.firmezaDelivery.risco === "alto" ? COLORS.error : result.firmezaDelivery.risco === "medio" ? COLORS.warning : COLORS.success}08`, border: `1px solid ${result.firmezaDelivery.risco === "alto" ? COLORS.error : result.firmezaDelivery.risco === "medio" ? COLORS.warning : COLORS.success}40`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>💪 Firmeza no Delivery (Fechamento)</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {typeof result.firmezaDelivery.mediaFirmeza === "number" && (
                    <span style={{ fontSize: 16, fontWeight: 700, color: notaColor(result.firmezaDelivery.mediaFirmeza, 10), fontFamily: "'Libre Baskerville',serif" }}>{result.firmezaDelivery.mediaFirmeza}/10</span>
                  )}
                  {result.firmezaDelivery.risco && (
                    <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 9, fontWeight: 700, textTransform: "uppercase", background: `${result.firmezaDelivery.risco === "alto" ? COLORS.error : result.firmezaDelivery.risco === "medio" ? COLORS.warning : COLORS.success}20`, color: result.firmezaDelivery.risco === "alto" ? COLORS.error : result.firmezaDelivery.risco === "medio" ? COLORS.warning : COLORS.success }}>Risco {result.firmezaDelivery.risco}</span>
                  )}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8 }}>
                {[
                  { key: "tomConfiante", label: "Tom Confiante ↘" },
                  { key: "escolhaBinaria", label: "Escolha Binária" },
                  { key: "silencioPosOferta", label: "Silêncio Pós-Oferta" },
                  { key: "ancoragemDor", label: "Ancoragem na Dor" },
                  { key: "frameSemRisco", label: "Frame Sem Risco" },
                ].map(d => {
                  const val = result.firmezaDelivery[d.key];
                  if (typeof val !== "number") return null;
                  return (
                    <div key={d.key} style={{ padding: 8, background: COLORS.bgCard, borderRadius: 6 }}>
                      <div style={{ fontSize: 9, color: COLORS.textSec, fontWeight: 600, marginBottom: 3 }}>{d.label}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: notaColor(val, 10) }}>{val}</span>
                        <div style={{ flex: 1, height: 3, background: COLORS.border, borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${(val / 10) * 100}%`, background: notaColor(val, 10) }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {result.firmezaDelivery.analise && (
                <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginTop: 10 }}>{result.firmezaDelivery.analise}</p>
              )}
            </div>
          )}

          {/* Fases TRIADE */}
          <div>
            <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>📊 Avaliação por Fase TRIADE</div>
            <div style={{ display: "grid", gap: 10 }}>
              {(result.fases || []).map((f, i) => (
                <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: COLORS.cream }}>{i + 1}. {f.fase}</span>
                    <span style={{ fontSize: 20, fontWeight: 700, color: notaColor(f.nota, 10), fontFamily: "'Libre Baskerville',serif" }}>{f.nota}<span style={{ fontSize: 11, color: COLORS.dim }}>/10</span></span>
                  </div>
                  <div style={{ height: 5, background: COLORS.border, borderRadius: 3, marginBottom: 10, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(f.nota / 10) * 100}%`, background: notaColor(f.nota, 10), transition: "width 0.5s" }} />
                  </div>
                  <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 8 }}>{f.feedback}</p>
                  {f.acertos && f.acertos.length > 0 && (
                    <div style={{ marginBottom: 6 }}>
                      {f.acertos.map((a, j) => (
                        <div key={j} style={{ fontSize: 11, color: COLORS.success, marginBottom: 3, paddingLeft: 4 }}>✓ {a}</div>
                      ))}
                    </div>
                  )}
                  {f.erros && f.erros.length > 0 && (
                    <div style={{ marginBottom: 6 }}>
                      {f.erros.map((er, j) => (
                        <div key={j} style={{ fontSize: 11, color: COLORS.error, marginBottom: 3, paddingLeft: 4 }}>✗ {er}</div>
                      ))}
                    </div>
                  )}
                  {f.oQueFalar && (
                    <div style={{ background: `${COLORS.info}10`, border: `1px solid ${COLORS.info}30`, borderRadius: 8, padding: 10, marginTop: 6 }}>
                      <div style={{ fontSize: 10, color: COLORS.info, fontWeight: 700, marginBottom: 4 }}>💡 O QUE DEVERIA TER DITO:</div>
                      <p style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.5 }}>"{f.oQueFalar}"</p>
                    </div>
                  )}
                  {f.transicao && (
                    <div style={{ fontSize: 10, color: COLORS.dim, marginTop: 6, borderTop: `1px solid ${COLORS.border}`, paddingTop: 6 }}>
                      Transição → {f.transicao}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Métricas — Proporção, Silêncio, Tom */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {result.proporcaoFala && (
              <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>🎤 Proporção de Fala</div>
                <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.error }}>SDR {result.proporcaoFala.sdr}%</span>
                  <span style={{ fontSize: 13, color: COLORS.dim }}>·</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.success }}>Lead {result.proporcaoFala.lead}%</span>
                </div>
                <div style={{ height: 6, background: COLORS.border, borderRadius: 3, overflow: "hidden", marginBottom: 4 }}>
                  <div style={{ height: "100%", width: `${result.proporcaoFala.sdr}%`, background: result.proporcaoFala.veredicto === "ok" ? COLORS.success : COLORS.error }} />
                </div>
                <div style={{ fontSize: 10, color: result.proporcaoFala.veredicto === "ok" ? COLORS.success : COLORS.error, fontWeight: 600, marginBottom: 4 }}>{result.proporcaoFala.veredicto === "ok" ? "✓ Dentro do ideal (30/70)" : "✗ Fora do ideal — SDR falou demais"}</div>
                {result.proporcaoFala.analise && <p style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4 }}>{result.proporcaoFala.analise}</p>}
              </div>
            )}
            {result.silencio && (
              <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>⏸ Uso de Silêncio</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: notaColor(result.silencio.nota, 10), fontFamily: "'Libre Baskerville',serif", marginBottom: 4 }}>{result.silencio.nota}<span style={{ fontSize: 11, color: COLORS.dim }}>/10</span></div>
                <p style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4, marginBottom: 4 }}>{result.silencio.feedback}</p>
                {result.silencio.momentosChave && result.silencio.momentosChave.map((mc, i) => (
                  <div key={i} style={{ fontSize: 9, color: COLORS.dim, borderTop: `1px solid ${COLORS.border}`, paddingTop: 3, marginTop: 3 }}>• {mc}</div>
                ))}
              </div>
            )}
            {result.tom && (
              <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>🎙️ Tonalidade</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: notaColor(result.tom.nota, 10), fontFamily: "'Libre Baskerville',serif", marginBottom: 4 }}>{result.tom.nota}<span style={{ fontSize: 11, color: COLORS.dim }}>/10</span></div>
                <p style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4, marginBottom: 4 }}>{result.tom.feedback}</p>
                {result.tom.variacoes && result.tom.variacoes.map((v, i) => (
                  <div key={i} style={{ fontSize: 9, color: COLORS.dim, borderTop: `1px solid ${COLORS.border}`, paddingTop: 3, marginTop: 3 }}>• {v}</div>
                ))}
              </div>
            )}
          </div>

          {/* Qualificação ICP */}
          {result.qualificacao && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>🎯 Qualificação ICP</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {result.qualificacao.perfilICP && (
                    <span style={{ padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700, background: `${COLORS.gold}20`, color: COLORS.gold }}>Perfil {result.qualificacao.perfilICP}</span>
                  )}
                  <span style={{ fontSize: 12, fontWeight: 700, color: notaColor(result.qualificacao.criteriosColetados || 0, 8) }}>{result.qualificacao.criteriosColetados || 0}/8</span>
                </div>
              </div>
              {result.qualificacao.criterios && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6, marginBottom: 8 }}>
                  {Object.entries(result.qualificacao.criterios).map(([k, v]) => (
                    <div key={k} style={{ fontSize: 10, color: v ? COLORS.success : COLORS.error, fontWeight: 600 }}>
                      {v ? "✓" : "✗"} {k.charAt(0).toUpperCase() + k.slice(1)}
                    </div>
                  ))}
                </div>
              )}
              {result.qualificacao.feedback && <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5 }}>{result.qualificacao.feedback}</p>}
            </div>
          )}

          {/* Micro-Compromissos */}
          {result.microCompromissos && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🤝 Micro-Compromissos (Blindagem Anti No-Show)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {["mc1", "mc2", "mc3"].map((mc, i) => {
                  const d = result.microCompromissos[mc];
                  if (!d) return null;
                  const labels = ["MC1 — Aceitar Convite", "MC2 — Pensar Pergunta", "MC3 — Reforço de Valor"];
                  return (
                    <div key={mc} style={{ background: `${d.extraiu ? COLORS.success : COLORS.error}08`, border: `1px solid ${d.extraiu ? COLORS.success : COLORS.error}30`, borderRadius: 8, padding: 10 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: d.extraiu ? COLORS.success : COLORS.error, marginBottom: 4 }}>{d.extraiu ? "✓" : "✗"} {labels[i]}</div>
                      <p style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4 }}>{d.detalhe}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Regras de Ouro */}
          {result.regrasOuro && result.regrasOuro.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>⚡ Regras de Ouro</div>
              <div style={{ display: "grid", gap: 6 }}>
                {result.regrasOuro.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "6px 0", borderBottom: i < result.regrasOuro.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: r.status === "cumprida" ? COLORS.success : COLORS.error, minWidth: 14 }}>{r.status === "cumprida" ? "✓" : "✗"}</span>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.cream }}>{r.regra}</span>
                      <p style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4, marginTop: 2 }}>{r.detalhe}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regras Inegociáveis */}
          {result.regrasInegociaveis && result.regrasInegociaveis.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🔒 Regras Inegociáveis</div>
              <div style={{ display: "grid", gap: 6 }}>
                {result.regrasInegociaveis.map((r, i) => {
                  const sc = r.status === "cumprida" ? COLORS.success : r.status === "violada" ? COLORS.error : COLORS.dim;
                  return (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "6px 0", borderBottom: i < result.regrasInegociaveis.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: sc, minWidth: 14 }}>{r.status === "cumprida" ? "✓" : r.status === "violada" ? "✗" : "?"}</span>
                      <div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.cream }}>{r.regra}</span>
                        <p style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4, marginTop: 2 }}>{r.detalhe}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Leis do TRIADE */}
          {result.leisTriade && result.leisTriade.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>📜 8 Leis do TRIADE</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {result.leisTriade.map((l, i) => (
                  <div key={i} style={{ display: "flex", gap: 6, alignItems: "flex-start", fontSize: 10 }}>
                    <span style={{ fontWeight: 700, color: l.status === "cumprida" ? COLORS.success : COLORS.error }}>{l.status === "cumprida" ? "✓" : "✗"}</span>
                    <div>
                      <span style={{ fontWeight: 600, color: COLORS.cream }}>{l.lei}</span>
                      {l.evidencia && <p style={{ color: COLORS.textSec, lineHeight: 1.3, marginTop: 2 }}>{l.evidencia}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Objeções */}
          {result.objecoes && result.objecoes.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🛡️ Contorno de Objeções</div>
              {result.objecoes.map((o, i) => (
                <div key={i} style={{ marginBottom: 12, padding: 12, background: `${COLORS.bg}80`, borderRadius: 8, border: `1px solid ${COLORS.border}`, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.cream, flex: 1, minWidth: 0 }}>"{o.objecao}"</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: notaColor(o.nota, 10), whiteSpace: "nowrap" }}>{o.nota}/10</span>
                  </div>
                  <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 4 }}><strong>Resposta do SDR:</strong> {o.resposta}</div>
                  {o.tecnicaUsada && <div style={{ fontSize: 10, color: COLORS.info, marginBottom: 4 }}>Técnica: {o.tecnicaUsada}</div>}
                  {o.sugestao && (
                    <div style={{ background: `${COLORS.info}10`, borderRadius: 6, padding: 8, marginTop: 4 }}>
                      <div style={{ fontSize: 10, color: COLORS.info, fontWeight: 700, marginBottom: 2 }}>💡 Sugestão (Stack 6 Camadas):</div>
                      <p style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.4 }}>{o.sugestao}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Metodologias — Expandido */}
          {result.metodologias && result.metodologias.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>🧬 Metodologias ({result.metodologias.filter(m => m.detectada).length}/{result.metodologias.length})</div>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {result.metodologias.map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderBottom: i < result.metodologias.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
                    <span style={{ fontSize: 14, minWidth: 18, color: m.detectada ? COLORS.success : COLORS.error, fontWeight: 700 }}>{m.detectada ? "✓" : "✗"}</span>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: m.detectada ? COLORS.cream : COLORS.dim }}>{m.nome}</span>
                      {m.onde && m.onde !== "não usado" && <p style={{ fontSize: 10, color: COLORS.textSec, marginTop: 2, lineHeight: 1.4 }}>Onde: {m.onde}</p>}
                      {m.comoMelhorar && <p style={{ fontSize: 10, color: COLORS.info, marginTop: 2, lineHeight: 1.4 }}>→ {m.comoMelhorar}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Frases Alternativas */}
          {result.frasesAlternativas && result.frasesAlternativas.length > 0 && (
            <div style={{ background: `${COLORS.info}08`, border: `1px solid ${COLORS.info}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.info, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🔄 O Que Dizer em Vez Disso</div>
              {result.frasesAlternativas.map((fa, i) => (
                <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: i < result.frasesAlternativas.length - 1 ? `1px solid ${COLORS.info}20` : "none" }}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: COLORS.error, fontWeight: 700, minWidth: 40 }}>DISSE:</span>
                    <span style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>"{fa.original}"</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: COLORS.success, fontWeight: 700, minWidth: 40 }}>DIZER:</span>
                    <span style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>"{fa.sugestao}"</span>
                  </div>
                  <div style={{ fontSize: 10, color: COLORS.textSec, paddingLeft: 48, lineHeight: 1.4 }}>{fa.porQue}</div>
                </div>
              ))}
            </div>
          )}

          {/* Afirmações → Perguntas (detector de oportunidades perdidas) */}
          {result.afirmacoesEvitaveis && result.afirmacoesEvitaveis.length > 0 && (
            <div style={{ background: `${COLORS.warning}08`, border: `1px solid ${COLORS.warning}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.warning, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🎯 Afirmações → Perguntas (NUNCA afirme, SEMPRE pergunte)</div>
              <p style={{ fontSize: 10, color: COLORS.textSec, marginBottom: 12, lineHeight: 1.5 }}>O lead crê 70x mais naquilo que ELE diz. Cada afirmação abaixo era uma oportunidade perdida de fazer o lead chegar sozinho na conclusão.</p>
              {result.afirmacoesEvitaveis.map((af, i) => (
                <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: i < result.afirmacoesEvitaveis.length - 1 ? `1px solid ${COLORS.warning}20` : "none" }}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: COLORS.error, fontWeight: 700, minWidth: 60 }}>AFIRMOU:</span>
                    <span style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>"{af.original}"</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: COLORS.success, fontWeight: 700, minWidth: 60 }}>PERGUNTE:</span>
                    <span style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>"{af.perguntaCerta}"</span>
                  </div>
                  <div style={{ fontSize: 10, color: COLORS.textSec, paddingLeft: 68, lineHeight: 1.4 }}>
                    {af.porQue}{af.metodologia && <span style={{ color: COLORS.info }}> · {af.metodologia}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Top 5 Melhorias com Exercícios */}
          {result.top5Melhorias && result.top5Melhorias.length > 0 && (
            <div style={{ background: `${COLORS.warning}08`, border: `1px solid ${COLORS.warning}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.warning, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>🎯 Top {result.top5Melhorias.length} Melhorias Prioritárias</div>
              {result.top5Melhorias.map((m, i) => {
                const pri = typeof m === "object" ? m : { area: "", melhoria: m, exercicio: "", prioridade: "alta" };
                const priColor = pri.prioridade === "alta" ? COLORS.error : pri.prioridade === "media" ? COLORS.warning : COLORS.info;
                return (
                  <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: i < result.top5Melhorias.length - 1 ? `1px solid ${COLORS.warning}20` : "none" }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.warning, fontFamily: "'Libre Baskerville',serif", minWidth: 24 }}>{i + 1}</span>
                      <div style={{ flex: 1 }}>
                        {pri.area && <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: priColor, letterSpacing: 0.5 }}>{pri.prioridade} — {pri.area}</span>}
                        <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5, marginTop: 2 }}>{pri.melhoria}</p>
                        {pri.exercicio && (
                          <div style={{ background: `${COLORS.gold}08`, borderRadius: 6, padding: 8, marginTop: 6 }}>
                            <div style={{ fontSize: 9, color: COLORS.gold, fontWeight: 700, marginBottom: 2 }}>EXERCÍCIO PRÁTICO:</div>
                            <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5 }}>{pri.exercicio}</p>
                          </div>
                        )}
                        {pri.impacto && <p style={{ fontSize: 10, color: COLORS.success, marginTop: 4 }}>Impacto: {pri.impacto}</p>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Plano de Ação */}
          {result.planoAcao && result.planoAcao.length > 0 && (
            <div style={{ background: `${COLORS.success}08`, border: `1px solid ${COLORS.success}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.success, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>📋 Plano de Ação — Próximos Passos</div>
              {result.planoAcao.map((pa, i) => {
                const priColor = pa.prioridade === "alta" ? COLORS.error : pa.prioridade === "media" ? COLORS.warning : COLORS.info;
                return (
                  <div key={i} style={{ marginBottom: 12, padding: 12, background: COLORS.bgCard, borderRadius: 8, border: `1px solid ${COLORS.border}`, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.cream }}>{pa.area}</span>
                      <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: `${priColor}20`, color: priColor, textTransform: "uppercase", whiteSpace: "nowrap" }}>{pa.prioridade}</span>
                    </div>
                    <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 4 }}>{pa.acao}</p>
                    {pa.exercicio && (
                      <div style={{ background: `${COLORS.gold}08`, borderRadius: 6, padding: 8, marginTop: 4 }}>
                        <div style={{ fontSize: 9, color: COLORS.gold, fontWeight: 700, marginBottom: 2 }}>EXERCÍCIO:</div>
                        <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5 }}>{pa.exercicio}</p>
                      </div>
                    )}
                    {pa.impacto && <p style={{ fontSize: 10, color: COLORS.success, marginTop: 4 }}>→ {pa.impacto}</p>}
                  </div>
                );
              })}
            </div>
          )}

          {/* 3 Treinos Específicos (output final de coaching) */}
          {result.treinos && result.treinos.length > 0 && (
            <div style={{ background: `linear-gradient(135deg, ${COLORS.gold}10 0%, ${COLORS.success}08 100%)`, border: `2px solid ${COLORS.gold}50`, borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 13, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>🏋️ 3 Treinos Específicos para Você</div>
              <p style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.5 }}>Não é lista de tudo para melhorar. São os 3 treinos que atacam SEU maior gap. Faça-os e volte com nova call.</p>
              <div style={{ display: "grid", gap: 12 }}>
                {result.treinos.map((t, i) => {
                  const priColor = t.prioridade === "alta" ? COLORS.error : t.prioridade === "media" ? COLORS.warning : COLORS.info;
                  return (
                    <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}30`, borderRadius: 10, padding: 14, position: "relative" }}>
                      <div style={{ position: "absolute", top: -10, left: 14, background: COLORS.gold, color: COLORS.bg, fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 10, letterSpacing: 0.5 }}>TREINO {i + 1}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, marginTop: 4 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.cream, flex: 1 }}>{t.titulo}</div>
                        {t.prioridade && (
                          <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: `${priColor}20`, color: priColor, textTransform: "uppercase" }}>{t.prioridade}</span>
                        )}
                      </div>
                      {t.descricao && <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 10 }}>{t.descricao}</p>}
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 11 }}>
                        {t.frequencia && (
                          <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                            <span style={{ color: COLORS.dim, fontWeight: 600 }}>⏱ FREQUÊNCIA:</span>
                            <span style={{ color: COLORS.info, fontWeight: 700 }}>{t.frequencia}</span>
                          </div>
                        )}
                        {t.resultado && (
                          <div style={{ display: "flex", gap: 5, alignItems: "flex-start", flex: 1, minWidth: 200 }}>
                            <span style={{ color: COLORS.dim, fontWeight: 600, whiteSpace: "nowrap" }}>🎯 RESULTADO:</span>
                            <span style={{ color: COLORS.success, lineHeight: 1.4 }}>{t.resultado}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pontos de Atenção */}
          {result.pontosAtencao && result.pontosAtencao.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.warning}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.warning, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>👁️ Pontos de Atenção</div>
              {result.pontosAtencao.map((pa, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "flex-start" }}>
                  <span style={{ color: COLORS.warning, fontWeight: 700, minWidth: 14 }}>•</span>
                  <p style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5 }}>{pa}</p>
                </div>
              ))}
            </div>
          )}

          {/* Straight Line — 3 Certezas Belfort */}
          {result.straightLine && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>🎯 Straight Line — 3 Certezas (Belfort)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
                {[
                  { label: "Você / Empresa", val: result.straightLine.certeza1_voce, icon: "👤" },
                  { label: "Produto / Solução", val: result.straightLine.certeza2_produto, icon: "📦" },
                  { label: "Urgência / Agora", val: result.straightLine.certeza3_urgencia, icon: "⏰" },
                ].map((c, i) => (
                  <div key={i} style={{ textAlign: "center", padding: 10, background: `${notaColor(c.val, 10)}10`, border: `1px solid ${notaColor(c.val, 10)}30`, borderRadius: 8 }}>
                    <div style={{ fontSize: 9, color: COLORS.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{c.icon} {c.label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: notaColor(c.val, 10) }}>{c.val}<span style={{ fontSize: 11, color: COLORS.dim }}>/10</span></div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.6 }}>{result.straightLine.analise}</p>
            </div>
          )}

          {/* Preparação Pré-Call */}
          {result.preparacao && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.info}30`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.info, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>📋 Preparação Pré-Call</div>
                <span style={{ fontSize: 16, fontWeight: 700, color: notaColor(result.preparacao.nota, 10) }}>{result.preparacao.nota}/10</span>
              </div>
              {result.preparacao.sinaisDetectados && result.preparacao.sinaisDetectados.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 6, marginBottom: 3, alignItems: "flex-start" }}>
                  <span style={{ color: COLORS.info, fontSize: 10 }}>•</span>
                  <span style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.4 }}>{s}</span>
                </div>
              ))}
              {result.preparacao.recomendacao && <p style={{ fontSize: 11, color: COLORS.textSec, marginTop: 8, lineHeight: 1.5, fontStyle: "italic" }}>{result.preparacao.recomendacao}</p>}
            </div>
          )}

          {/* 9 Pilares de Avaliação */}
          {result.pilares9 && result.pilares9.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>📊 9 Pilares de Avaliação</div>
              <div style={{ display: "grid", gap: 8 }}>
                {result.pilares9.map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 90, fontSize: 10, fontWeight: 600, color: COLORS.textSec, flexShrink: 0 }}>{p.pilar}</div>
                    <div style={{ flex: 1, background: `${COLORS.border}40`, borderRadius: 4, height: 8, overflow: "hidden" }}>
                      <div style={{ width: `${p.nota * 10}%`, height: "100%", background: notaColor(p.nota, 10), borderRadius: 4, transition: "width 0.5s" }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: notaColor(p.nota, 10), minWidth: 30, textAlign: "right" }}>{p.nota}/10</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Frases Destaque */}
          {result.frasesDestaque && result.frasesDestaque.length > 0 && (
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>💬 Frases em Destaque</div>
              {result.frasesDestaque.map((f, i) => (
                <div key={i} style={{ marginBottom: 10, padding: 10, background: `${f.tipo === "acerto" ? COLORS.success : COLORS.error}08`, border: `1px solid ${f.tipo === "acerto" ? COLORS.success : COLORS.error}25`, borderRadius: 8 }}>
                  <div style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic", marginBottom: 4 }}>"{f.frase}"</div>
                  <div style={{ fontSize: 10, color: f.tipo === "acerto" ? COLORS.success : COLORS.error, fontWeight: 600 }}>{f.tipo === "acerto" ? "✓ Acerto" : "✗ Erro"}: {f.explicacao}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SectionModoCall() {
  const [modoCallView, setModoCallView] = useState("assistente");
  const [callActive, setCallActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [notes, setNotes] = useState(() => {
    try { return localStorage.getItem("g4hub_callnotes") || ""; } catch { return ""; }
  });
  const [leadName, setLeadName] = useState("");
  const [leadDisc, setLeadDisc] = useState("");
  const [objectionOpen, setObjectionOpen] = useState(false);
  const timerRef = useRef(null);

  // 3 Perguntas Indispensáveis — sticky checklist
  const [indispensables, setIndispensables] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_indispensables") || '{"porqueAgora":false,"jaTentou":false,"seNaoMudarNada":false}'); }
    catch { return { porqueAgora: false, jaTentou: false, seNaoMudarNada: false }; }
  });
  const toggleIndispensable = (key) => {
    const next = { ...indispensables, [key]: !indispensables[key] };
    setIndispensables(next);
    try { localStorage.setItem("g4hub_indispensables", JSON.stringify(next)); } catch {}
  };

  // Silêncio tático — timer 5s
  const [silenceStart, setSilenceStart] = useState(null);
  const [silenceElapsed, setSilenceElapsed] = useState(0);
  const silenceRef = useRef(null);
  const startSilence = () => {
    setSilenceStart(Date.now());
    setSilenceElapsed(0);
    if (silenceRef.current) clearInterval(silenceRef.current);
    silenceRef.current = setInterval(() => {
      setSilenceElapsed(prev => {
        const next = prev + 0.1;
        if (next >= 10) { clearInterval(silenceRef.current); return 10; }
        return next;
      });
    }, 100);
  };
  const stopSilence = () => {
    if (silenceRef.current) clearInterval(silenceRef.current);
    setSilenceStart(null);
    setSilenceElapsed(0);
  };

  // Anotações por fase (além do bloco geral)
  const [phaseNotes, setPhaseNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_phasenotes") || "{}"); }
    catch { return {}; }
  });
  const savePhaseNote = (phaseId, val) => {
    const next = { ...phaseNotes, [phaseId]: val };
    setPhaseNotes(next);
    try { localStorage.setItem("g4hub_phasenotes", JSON.stringify(next)); } catch {}
  };

  const startCall = () => {
    setCallActive(true); setElapsed(0); setCurrentPhase(0);
    timerRef.current = setInterval(() => setElapsed(prev => prev + 1), 1000);
  };
  const stopCall = () => {
    setCallActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (silenceRef.current) clearInterval(silenceRef.current);
  };
  const resetCall = () => {
    stopCall(); setElapsed(0); setCurrentPhase(0); setLeadName(""); setLeadDisc(""); setNotes("");
    setIndispensables({ porqueAgora: false, jaTentou: false, seNaoMudarNada: false });
    setPhaseNotes({});
    setSilenceElapsed(0); setSilenceStart(null);
    try {
      localStorage.removeItem("g4hub_callnotes");
      localStorage.removeItem("g4hub_indispensables");
      localStorage.removeItem("g4hub_phasenotes");
    } catch {}
  };

  useEffect(() => { return () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (silenceRef.current) clearInterval(silenceRef.current);
  }; }, []);

  const saveNotes = (val) => {
    setNotes(val);
    try { localStorage.setItem("g4hub_callnotes", val); } catch {}
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const totalDuration = CALL_PHASES.reduce((a, p) => a + p.duration, 0);
  const phaseStart = CALL_PHASES.slice(0, currentPhase).reduce((a, p) => a + p.duration, 0);
  const phase = CALL_PHASES[currentPhase];
  const phaseElapsed = Math.max(0, elapsed - phaseStart);
  const phaseProgress = Math.min(100, (phaseElapsed / phase.duration) * 100);
  const overTime = phaseElapsed > phase.duration;

  // Estratégia de tempo total: zona ideal (≤7min) · ok (≤8min) · alerta (≤11min) · estouro (>11min)
  const timeZone = elapsed <= CALL_TIME_IDEAL ? "ideal" : elapsed <= CALL_TIME_OK ? "ok" : elapsed <= CALL_TIME_MAX ? "alerta" : "estouro";
  const timeZoneColor = timeZone === "ideal" ? COLORS.success : timeZone === "ok" ? COLORS.gold : timeZone === "alerta" ? COLORS.warning : COLORS.error;
  const timeZoneLabel = timeZone === "ideal" ? "🟢 IDEAL" : timeZone === "ok" ? "🟡 OK" : timeZone === "alerta" ? "🟠 ALERTA" : "🔴 ESTOURO";
  const [phaseChecks, setPhaseChecks] = useState({});
  const togglePhaseCheck = (phaseIdx, checkIdx) => {
    const key = `${phaseIdx}-${checkIdx}`;
    setPhaseChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const discTips = {
    D: { label: "Dominante", tip: "Seja direto. Apresente desafios. Construam juntos. Não diga o que fazer.", cor: COLORS.error },
    I: { label: "Influente", tip: "Conecte emocionalmente. Use histórias e entusiasmo. Prova social de pares.", cor: COLORS.warning },
    S: { label: "Estável", tip: "Dê tempo. Ofereça garantias. Reduza risco. Mostre estabilidade.", cor: COLORS.success },
    C: { label: "Conforme", tip: "Traga números e dados. Não pressione. Deixe ele analisar.", cor: COLORS.info },
  };

  const quickObjections = [
    { obj: "Não tenho tempo", resp: "\"Justamente por isso. 30 min. Amanhã ou quinta?\"" },
    { obj: "Me manda no WhatsApp", resp: "\"Mando sim. O que gostaria de analisar?\"" },
    { obj: "Vou pensar", resp: "\"O que precisa avaliar? Talvez ajude agora.\"" },
    { obj: "Quanto custa?", resp: "\"Médico não passa remédio antes do diagnóstico.\"" },
    { obj: "Não tenho interesse", resp: "\"Não é prioridade ou não conectei ao cenário? Qual?\"" },
    { obj: "Já tenho consultoria", resp: "\"Como tá o resultado? Segunda opinião em 30 min.\"" },
    { obj: "Preciso falar com sócio", resp: "\"Sócio sente [causa raiz]? Ideal vocês dois.\"" },
    { obj: "Me manda por e-mail", resp: "\"E-mail não diagnostica. 30 min > qualquer PDF.\"" },
    { obj: "Decisão compartilhada", resp: "\"Sócio sente o mesmo impacto? Ideal vocês dois na reunião. [dia] funciona?\"" },
    { obj: "Receio do programa", resp: "\"O que especificamente te preocupa? Geralmente é [X]. Na reunião mapeamos isso.\"" },
    { obj: "Não é prioridade agora", resp: "\"Entendo. Há quanto tempo não é prioridade? [Espelha]. O que precisa virar prioridade?\"" },
    { obj: "Já fiz curso parecido", resp: "\"Como foi o resultado? Implementou? G4 é método + acompanhamento, não só conteúdo.\"" },
  ];

  const { activeTab, setActiveTab, filters, setFilters, showFilters, setShowFilters } = useSectionFilters();
  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle sub="Assistente em tempo real para usar DURANTE a call. Timer, guia de tom, perguntas-chave e bloco de notas.">Modo Call</SectionTitle>

      {/* Toggle Assistente / Avaliador */}
      <div style={{ display: "flex", gap: 0, marginBottom: 20, borderRadius: 10, overflow: "hidden", border: `1px solid ${COLORS.border}`, width: "fit-content" }}>
        <button onClick={() => setModoCallView("assistente")} style={{ ...btnStyle, padding: "10px 20px", fontSize: 13, fontWeight: 600, background: modoCallView === "assistente" ? COLORS.gold : "transparent", color: modoCallView === "assistente" ? COLORS.bg : COLORS.textSec, border: "none", borderRight: `1px solid ${COLORS.border}`, cursor: "pointer" }}>
          📞 Assistente ao Vivo
        </button>
        <button onClick={() => setModoCallView("avaliador")} style={{ ...btnStyle, padding: "10px 20px", fontSize: 13, fontWeight: 600, background: modoCallView === "avaliador" ? COLORS.gold : "transparent", color: modoCallView === "avaliador" ? COLORS.bg : COLORS.textSec, border: "none", cursor: "pointer" }}>
          🎯 Avaliador de Call
        </button>
      </div>

      {modoCallView === "avaliador" && <CallEvaluator />}

      {modoCallView === "assistente" && <>
      <Breadcrumb section="modocall" tab={activeTab} sectionLabel="Modo Call" />
      <button onClick={() => setShowFilters(!showFilters)} style={{ ...btnStyle, fontSize: 11, padding: "5px 12px", background: showFilters ? COLORS.goldDim : "transparent", color: showFilters ? COLORS.gold : COLORS.textSec, border: `1px solid ${showFilters ? COLORS.gold + "40" : COLORS.border}`, marginBottom: 12 }}>
        {showFilters ? "Ocultar filtros" : "Filtrar conteúdo"}
      </button>
      {showFilters && <FilterBar sectionId="modocall" filters={filters} setFilters={setFilters} />}
      <SubTabs tabs={SECTION_TABS.modocall} activeTab={activeTab} setActiveTab={setActiveTab} />

      <SubSection id="6.1" meta={SECTION_META["6.1"]} activeTab={activeTab} filters={filters}>
      {/* Configuração do Lead */}
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: 11, color: COLORS.textSec, display: "block", marginBottom: 4 }}>Nome do Lead</label>
            <input value={leadName} onChange={e => setLeadName(e.target.value)} placeholder="Ex: João Silva"
              style={{ width: "100%", padding: "8px 12px", background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.cream, fontSize: 14, fontFamily: "'Inter',sans-serif", outline: "none" }} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: COLORS.textSec, display: "block", marginBottom: 4 }}>Perfil DISC</label>
            <div style={{ display: "flex", gap: 4 }}>
              {["D", "I", "S", "C"].map(d => (
                <button key={d} onClick={() => setLeadDisc(leadDisc === d ? "" : d)}
                  style={{ ...btnStyle, width: 36, height: 36, padding: 0, fontSize: 14, fontWeight: 700,
                    background: leadDisc === d ? (discTips[d]?.cor || COLORS.gold) : "transparent",
                    color: leadDisc === d ? COLORS.bg : (discTips[d]?.cor || COLORS.textSec),
                    border: `2px solid ${discTips[d]?.cor || COLORS.border}` }}>{d}</button>
              ))}
            </div>
          </div>
        </div>
        {leadDisc && discTips[leadDisc] && (
          <div style={{ marginTop: 10, background: `${discTips[leadDisc].cor}15`, border: `1px solid ${discTips[leadDisc].cor}40`, borderRadius: 8, padding: "8px 12px", fontSize: 12, color: COLORS.cream }}>
            <strong style={{ color: discTips[leadDisc].cor }}>{discTips[leadDisc].label}:</strong> {discTips[leadDisc].tip}
          </div>
        )}
      </div>

      {/* Timer + Controles */}
      <div style={{ background: `linear-gradient(135deg,${COLORS.bgCard},${COLORS.bg})`, border: `2px solid ${callActive ? phase.cor + "60" : COLORS.border}`, borderRadius: 16, padding: 20, marginBottom: 16, transition: "border-color 0.3s" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 36, fontWeight: 700, fontFamily: "'Libre Baskerville',serif", color: timeZoneColor, fontVariantNumeric: "tabular-nums" }}>
              {formatTime(elapsed)}
              <span style={{ fontSize: 16, color: COLORS.dim, fontWeight: 400 }}> / {formatTime(totalDuration)}</span>
            </div>
            <div style={{ fontSize: 11, color: COLORS.textSec, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ color: timeZoneColor, fontWeight: 700 }}>{timeZoneLabel}</span>
              <span style={{ opacity: 0.5 }}>·</span>
              <span>alvo {formatTime(totalDuration)} · 7min ideal · 8min ok · <span style={{ color: COLORS.error }}>11min máx</span></span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {!callActive ? (
              <button onClick={startCall} style={{ ...btnStyle, background: COLORS.success, color: COLORS.bg, fontSize: 14, padding: "10px 24px" }}>Iniciar Call</button>
            ) : (
              <button onClick={stopCall} style={{ ...btnStyle, background: COLORS.error, color: "#fff", fontSize: 14, padding: "10px 24px" }}>Pausar</button>
            )}
            <button onClick={resetCall} style={{ ...btnStyle, background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}` }}>Reset</button>
          </div>
        </div>

        {/* Progress bar por fase */}
        <div style={{ display: "flex", gap: 2, height: 6, borderRadius: 3, overflow: "hidden", marginBottom: 8 }}>
          {CALL_PHASES.map((p, i) => (
            <div key={i} style={{ flex: p.duration, background: i < currentPhase ? p.cor : i === currentPhase ? `${p.cor}80` : COLORS.border, borderRadius: 2, position: "relative", overflow: "hidden" }}>
              {i === currentPhase && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${phaseProgress}%`, background: p.cor, borderRadius: 2, transition: "width 1s linear" }} />}
            </div>
          ))}
        </div>

        {/* Estratégia de tempo: 7min IDEAL · 8min OK · 11min MÁX */}
        <div style={{ position: "relative", height: 22, marginBottom: 14, background: COLORS.bg, borderRadius: 4, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(CALL_TIME_IDEAL/CALL_TIME_MAX)*100}%`, background: `${COLORS.success}25` }} />
          <div style={{ position: "absolute", left: `${(CALL_TIME_IDEAL/CALL_TIME_MAX)*100}%`, top: 0, bottom: 0, width: `${((CALL_TIME_OK-CALL_TIME_IDEAL)/CALL_TIME_MAX)*100}%`, background: `${COLORS.gold}30` }} />
          <div style={{ position: "absolute", left: `${(CALL_TIME_OK/CALL_TIME_MAX)*100}%`, top: 0, bottom: 0, width: `${((CALL_TIME_MAX-CALL_TIME_OK)/CALL_TIME_MAX)*100}%`, background: `${COLORS.warning}25` }} />
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(100, (elapsed/CALL_TIME_MAX)*100)}%`, background: timeZoneColor, opacity: 0.7, transition: "width 1s linear" }} />
          <div style={{ position: "absolute", left: `${(CALL_TIME_IDEAL/CALL_TIME_MAX)*100}%`, top: 0, bottom: 0, borderLeft: `1px dashed ${COLORS.success}`, paddingLeft: 3, fontSize: 9, color: COLORS.success, fontWeight: 700, lineHeight: "22px" }}>7'</div>
          <div style={{ position: "absolute", left: `${(CALL_TIME_OK/CALL_TIME_MAX)*100}%`, top: 0, bottom: 0, borderLeft: `1px dashed ${COLORS.gold}`, paddingLeft: 3, fontSize: 9, color: COLORS.gold, fontWeight: 700, lineHeight: "22px" }}>8'</div>
          <div style={{ position: "absolute", right: 4, top: 0, bottom: 0, fontSize: 9, color: COLORS.error, fontWeight: 700, lineHeight: "22px" }}>11' MÁX</div>
        </div>

        {/* Navegação de fases */}
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 16 }}>
          {CALL_PHASES.map((p, i) => (
            <button key={i} onClick={() => setCurrentPhase(i)}
              style={{ ...btnStyle, padding: "6px 10px", fontSize: 11,
                background: i === currentPhase ? `${p.cor}25` : "transparent",
                color: i === currentPhase ? p.cor : i < currentPhase ? COLORS.dim : COLORS.textSec,
                border: `1px solid ${i === currentPhase ? p.cor + "60" : COLORS.border}`,
                textDecoration: i < currentPhase ? "line-through" : "none",
                opacity: i < currentPhase ? 0.5 : 1 }}>
              {p.icon} {p.name}
            </button>
          ))}
        </div>

        {/* 3 Indispensáveis — Sticky Checklist + Timer Silêncio */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: 10, marginBottom: 16 }}>
          {/* 3 Indispensáveis */}
          <div style={{ background: `${COLORS.gold}10`, border: `1px solid ${COLORS.gold}40`, borderRadius: 10, padding: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>❓ 3 Perguntas Indispensáveis</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: (() => { const n = Object.values(indispensables).filter(Boolean).length; return n === 3 ? COLORS.success : n >= 1 ? COLORS.gold : COLORS.error; })() }}>
                {Object.values(indispensables).filter(Boolean).length}/3
              </span>
            </div>
            {[
              { key: "porqueAgora", label: "Por que está procurando o G4 AGORA?", phase: "Situação", hint: "Critical Event" },
              { key: "jaTentou", label: "O que já tentou fazer pra resolver?", phase: "3 Porquês", hint: "Desprova soluções" },
              { key: "seNaoMudarNada", label: "E se nada mudar em 6-12 meses?", phase: "Implicação", hint: "Perda futura" },
            ].map(q => (
              <div key={q.key} onClick={() => toggleIndispensable(q.key)}
                style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 6px", cursor: "pointer", fontSize: 11, borderRadius: 5, background: indispensables[q.key] ? `${COLORS.success}10` : "transparent", marginBottom: 3, transition: "background 0.15s" }}>
                <span style={{ fontSize: 13, color: indispensables[q.key] ? COLORS.success : COLORS.dim, fontWeight: 700 }}>{indispensables[q.key] ? "☑" : "☐"}</span>
                <div style={{ flex: 1 }}>
                  <span style={{ color: indispensables[q.key] ? COLORS.success : COLORS.cream, textDecoration: indispensables[q.key] ? "line-through" : "none", opacity: indispensables[q.key] ? 0.7 : 1 }}>{q.label}</span>
                  <span style={{ fontSize: 9, color: COLORS.dim, marginLeft: 6 }}>· {q.phase} / {q.hint}</span>
                </div>
              </div>
            ))}
          </div>
          {/* Timer Silêncio Tático */}
          <div style={{ background: silenceStart ? `${COLORS.info}15` : COLORS.bgCard, border: `1px solid ${silenceStart ? COLORS.info : COLORS.border}`, borderRadius: 10, padding: 10, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ fontSize: 10, color: silenceStart ? COLORS.info : COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>⏸ Silêncio Tático</div>
            {silenceStart ? (
              <>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "'Libre Baskerville',serif", color: silenceElapsed >= 5 ? COLORS.success : silenceElapsed >= 3 ? COLORS.gold : COLORS.info, fontVariantNumeric: "tabular-nums" }}>
                    {silenceElapsed.toFixed(1)}s
                  </div>
                  <div style={{ fontSize: 9, color: silenceElapsed >= 5 ? COLORS.success : COLORS.textSec, fontWeight: 600, marginBottom: 6 }}>
                    {silenceElapsed >= 5 ? "✓ 5s ATINGIDO" : silenceElapsed >= 3 ? "🟡 3s — continue" : "Segure..."}
                  </div>
                  <div style={{ height: 3, background: COLORS.border, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.min(100, (silenceElapsed / 5) * 100)}%`, background: silenceElapsed >= 5 ? COLORS.success : silenceElapsed >= 3 ? COLORS.gold : COLORS.info, transition: "width 0.1s linear" }} />
                  </div>
                </div>
                <button onClick={stopSilence} style={{ ...btnStyle, marginTop: 6, padding: "6px 12px", fontSize: 11, background: COLORS.error, color: "#fff" }}>Parar</button>
              </>
            ) : (
              <>
                <div style={{ fontSize: 10, color: COLORS.textSec, lineHeight: 1.4, marginBottom: 6 }}>
                  Após pergunta de implicação, número $ ou oferta: segure 3-5s. Quem fala 1º perde.
                </div>
                <button onClick={startSilence} style={{ ...btnStyle, padding: "8px 12px", fontSize: 11, background: COLORS.gold, color: COLORS.bg, fontWeight: 700 }}>
                  ▶ Iniciar 5s
                </button>
              </>
            )}
          </div>
        </div>

        {/* Fase atual - detalhes */}
        <div style={{ background: `${phase.cor}10`, border: `1px solid ${phase.cor}40`, borderRadius: 12, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 24 }}>{phase.icon}</span>
              <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, fontWeight: 700, color: phase.cor }}>{phase.name}</span>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: overTime ? COLORS.error : COLORS.cream, fontVariantNumeric: "tabular-nums" }}>{formatTime(phaseElapsed)}</div>
              <div style={{ fontSize: 10, color: overTime ? COLORS.error : COLORS.textSec }}>{overTime ? "ACIMA DO TEMPO" : `de ${formatTime(phase.duration)}`}</div>
            </div>
          </div>

          <div style={{ background: COLORS.bgCard, borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 12 }}>
            <div style={{ color: COLORS.gold, fontWeight: 600, marginBottom: 4 }}>🎙️ Tom: {phase.tom}</div>
            <div style={{ color: COLORS.textSec }}>{phase.dica}</div>
          </div>

          <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Perguntas-chave{leadName ? ` (${leadName})` : ""}:</div>
          {phase.perguntas.map((p, i) => (
            <div key={i} style={{ background: `${COLORS.gold}08`, borderRadius: 6, padding: "8px 12px", marginBottom: 4, fontSize: 13, color: COLORS.cream, lineHeight: 1.5, cursor: "pointer" }}
              onClick={() => { if (currentPhase < CALL_PHASES.length - 1 && i === phase.perguntas.length - 1) setCurrentPhase(currentPhase + 1); }}>
              {leadName ? p.replace(/\[Nome\]/g, leadName) : p}
            </div>
          ))}

          {leadDisc && discTips[leadDisc] && (
            <div style={{ marginTop: 10, background: `${discTips[leadDisc].cor}10`, border: `1px solid ${discTips[leadDisc].cor}30`, borderRadius: 8, padding: "8px 12px", fontSize: 11 }}>
              <strong style={{ color: discTips[leadDisc].cor }}>DISC — {discTips[leadDisc].label} nesta fase:</strong>{" "}
              <span style={{ color: COLORS.cream }}>
                {currentPhase === 0 && leadDisc === "D" && "Seja direto e rápido. Não enrole na abertura. Vá ao ponto."}
                {currentPhase === 0 && leadDisc === "I" && "Energia alta, conecte com entusiasmo. Elogie algo específico."}
                {currentPhase === 0 && leadDisc === "S" && "Tom calmo e acolhedor. Dê segurança de que não vai tomar muito tempo."}
                {currentPhase === 0 && leadDisc === "C" && "Apresente-se com credenciais. Diga o objetivo claro da call."}
                {currentPhase === 3 && leadDisc === "D" && "Use implicações de perda de controle e competitividade. 'Concorrente tá avançando...'"}
                {currentPhase === 3 && leadDisc === "I" && "Use implicações emocionais e de reputação. 'Como a equipe te vê quando...'"}
                {currentPhase === 3 && leadDisc === "S" && "Use implicações de instabilidade. 'Equipe sente insegurança quando...'"}
                {currentPhase === 3 && leadDisc === "C" && "Use implicações numéricas. 'Quanto em reais por mês?' com dados concretos."}
                {currentPhase !== 0 && currentPhase !== 3 && discTips[leadDisc].tip}
              </span>
            </div>
          )}

          {/* Critérios de passagem (checklist mental) */}
          {phase.criterios && (
            <div style={{ marginTop: 12, background: `${COLORS.gold}08`, border: `1px solid ${COLORS.gold}30`, borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>✅ Critérios para avançar</div>
              {phase.criterios.map((c, i) => {
                const checked = phaseChecks[`${currentPhase}-${i}`];
                return (
                  <div key={i} onClick={() => togglePhaseCheck(currentPhase, i)} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "4px 0", cursor: "pointer", fontSize: 12, color: checked ? COLORS.success : COLORS.cream }}>
                    <span style={{ minWidth: 16, fontWeight: 700, color: checked ? COLORS.success : COLORS.dim }}>{checked ? "☑" : "☐"}</span>
                    <span style={{ textDecoration: checked ? "line-through" : "none", opacity: checked ? 0.7 : 1, lineHeight: 1.5 }}>{c}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sinais verdes vs vermelhos */}
          {(phase.sinaisVerdes || phase.sinaisVermelhos) && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 8, marginTop: 10 }}>
              {phase.sinaisVerdes && (
                <div style={{ background: `${COLORS.success}10`, border: `1px solid ${COLORS.success}30`, borderRadius: 8, padding: 10 }}>
                  <div style={{ fontSize: 10, color: COLORS.success, fontWeight: 700, marginBottom: 4 }}>🟢 SINAIS VERDES (avance)</div>
                  {phase.sinaisVerdes.map((s, i) => (
                    <div key={i} style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5, padding: "2px 0" }}>• {s}</div>
                  ))}
                </div>
              )}
              {phase.sinaisVermelhos && (
                <div style={{ background: `${COLORS.error}10`, border: `1px solid ${COLORS.error}30`, borderRadius: 8, padding: 10 }}>
                  <div style={{ fontSize: 10, color: COLORS.error, fontWeight: 700, marginBottom: 4 }}>🔴 SINAIS VERMELHOS (corrija)</div>
                  {phase.sinaisVermelhos.map((s, i) => (
                    <div key={i} style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5, padding: "2px 0" }}>• {s}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Erros fatais */}
          {phase.erros && (
            <div style={{ marginTop: 10, background: `${COLORS.error}08`, border: `1px solid ${COLORS.error}25`, borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 10, color: COLORS.error, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>⛔ Erros fatais</div>
              {phase.erros.map((e, i) => (
                <div key={i} style={{ fontSize: 11, color: COLORS.cream, lineHeight: 1.5, padding: "2px 0" }}>× {e}</div>
              ))}
            </div>
          )}

          {/* Frase de transição + Resgate */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 8, marginTop: 10 }}>
            {phase.transicao && (
              <div style={{ background: `${COLORS.info}10`, border: `1px solid ${COLORS.info}30`, borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 10, color: COLORS.info, fontWeight: 700, marginBottom: 4 }}>🔗 FRASE DE TRANSIÇÃO</div>
                <div style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.5 }}>{leadName ? phase.transicao.replace(/\[Nome\]/g, leadName) : phase.transicao}</div>
              </div>
            )}
            {phase.resgate && (
              <div style={{ background: `${COLORS.warning}10`, border: `1px solid ${COLORS.warning}30`, borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 10, color: COLORS.warning, fontWeight: 700, marginBottom: 4 }}>🆘 SE LEAD TRAVAR (resgate)</div>
                <div style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.5 }}>{leadName ? phase.resgate.replace(/\[Nome\]/g, leadName) : phase.resgate}</div>
              </div>
            )}
          </div>

          {/* Anotação da fase atual — notas específicas por fase */}
          <div style={{ marginTop: 10, background: `${phase.cor}08`, border: `1px solid ${phase.cor}30`, borderRadius: 8, padding: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 10, color: phase.cor, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>📝 Nota rápida da fase {phase.name}</span>
              <span style={{ fontSize: 9, color: COLORS.dim }}>Salva automaticamente</span>
            </div>
            <textarea
              value={phaseNotes[phase.id] || ""}
              onChange={e => savePhaseNote(phase.id, e.target.value)}
              placeholder={`Ex: ${phase.id === "situacao" ? "Faturamento: R$___ · Funcionários: ___ · Cargo: ___" : phase.id === "escavacao" ? "Sintoma: ___ / Causa raiz (3 porquês): ___" : phase.id === "implicacao" ? "Valor mensal: R$___ · Emoção: ___ · Cenário 12m: ___" : phase.id === "delivery" ? "Data/hora: ___ · MC1/MC2/MC3: ___ · Sócio: ___" : "Anote o principal da fase aqui..."}`}
              style={{ width: "100%", minHeight: 60, background: COLORS.bg, color: COLORS.cream, border: `1px solid ${phase.cor}20`, borderRadius: 6, padding: 8, fontSize: 11, fontFamily: "'Inter',sans-serif", resize: "vertical", lineHeight: 1.5, outline: "none" }}
            />
          </div>

          {currentPhase < CALL_PHASES.length - 1 && (
            <button onClick={() => setCurrentPhase(currentPhase + 1)}
              style={{ ...btnStyle, marginTop: 10, background: `${CALL_PHASES[currentPhase + 1].cor}20`, color: CALL_PHASES[currentPhase + 1].cor, border: `1px solid ${CALL_PHASES[currentPhase + 1].cor}40`, width: "100%" }}>
              Próxima fase: {CALL_PHASES[currentPhase + 1].icon} {CALL_PHASES[currentPhase + 1].name} →
            </button>
          )}
        </div>
      </div>

      </SubSection>

      <SubSection id="6.2" meta={SECTION_META["6.2"]} activeTab={activeTab} filters={filters}>
      {/* Contorno Rápido de Objeções */}
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => setObjectionOpen(!objectionOpen)}
          style={{ ...btnStyle, width: "100%", background: COLORS.bgCard, color: COLORS.cream, border: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px" }}>
          <span style={{ fontFamily: "'Libre Baskerville',serif", fontWeight: 700 }}>🛡️ Contorno Rápido de Objeções</span>
          <span style={{ color: COLORS.gold, transition: "transform 0.3s", transform: objectionOpen ? "rotate(180deg)" : "rotate(0)" }}>▾</span>
        </button>
        {objectionOpen && (
          <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderTop: "none", borderRadius: "0 0 12px 12px", padding: 12 }}>
            {quickObjections.map((o, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderBottom: i < quickObjections.length - 1 ? `1px solid ${COLORS.border}30` : "none" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.error, minWidth: 140 }}>"{o.obj}"</span>
                <span style={{ fontSize: 12, color: COLORS.cream, background: `${COLORS.gold}08`, borderRadius: 6, padding: "4px 8px" }}>{o.resp}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      </SubSection>

      <SubSection id="6.3" meta={SECTION_META["6.3"]} activeTab={activeTab} filters={filters}>
      {/* Bloco de notas */}
      <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 14, fontWeight: 700, color: COLORS.cream }}>📝 Notas da Call</span>
          <span style={{ fontSize: 10, color: COLORS.dim }}>Salva automaticamente</span>
        </div>
        <textarea value={notes} onChange={e => saveNotes(e.target.value)}
          placeholder={`Dados do lead:\n• Nome: \n• Empresa: \n• Setor: \n• Faturamento: \n• Funcionários: \n• Cargo: \n• DISC: D / I / S / C\n\nDiagnóstico:\n• Motivação (por que agora?): \n• Desafio principal: \n• Causa raiz (3 Porquês): \n• Implicação financeira: R$___/mês\n• Implicação operacional: \n• Implicação pessoal: \n\nFechamento:\n• Programa indicado: Traction / GE / Scale / Club\n• Reunião agendada: sim / não\n• Data/hora: \n• MC1 (convite aceito): \n• MC2 (pergunta pro especialista): \n• MC3 (reforço de valor): \n• Sócio incluído: sim / não\n\nObservações: `}
          style={{ width: "100%", minHeight: 160, background: COLORS.bg, color: COLORS.cream, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 12, fontSize: 13, fontFamily: "'Inter',sans-serif", resize: "vertical", lineHeight: 1.7, outline: "none" }} />
      </div>
      </SubSection>
      </>}
    </div>
    {modoCallView === "assistente" && <SectionSidebar sectionId="modocall" activeTab={activeTab} filters={filters} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════

const SEARCH_INDEX = [
  { section: "estrutura", label: "Pré-Call — Pesquisa", text: "pesquise faturamento setor notícias recentes LinkedIn dores por perfil CEO fundador diretor" },
  { section: "estrutura", label: "Abertura — Ethos + Frame", text: "abertura ethos frame do prêmio credibilidade filtro 4 segundos belfort klaff cialdini unidade" },
  { section: "estrutura", label: "Situação — SPIN-S", text: "situação diagnóstico critérios qualificação pergunta coringa motivação faturamento funcionários" },
  { section: "estrutura", label: "Desafio — 3 Porquês", text: "desafio 3 porquês causa raiz espelhamento silêncio voss FM DJ problema" },
  { section: "estrutura", label: "Implicação — SPIN-I", text: "implicação financeira pessoas operacional mercado perpetuidade pessoal reframe aversão perda kahneman pathos silêncio" },
  { section: "estrutura", label: "Urgência — SPICED-C", text: "urgência rótulo está certo critical event maiêutica socrática" },
  { section: "estrutura", label: "Necessidade — SPIN-N", text: "necessidade solução virada emocional storybrand herói guia" },
  { section: "estrutura", label: "Fechamento — Escolha Calibrada", text: "fechamento escolha calibrada micro compromissos convite especialista agendamento" },
  { section: "estrutura", label: "Critérios de Qualificação", text: "qualificação faturamento funcionários cargo empresa desafio" },
  { section: "estrutura", label: "Regras Inegociáveis", text: "regras janela agendamento 3 dias 15 min dirigindo cargo gerente faturamento mínimo" },
  { section: "estrutura", label: "Matriz ICP", text: "ICP ideal customer profile sócio fundador CEO diretor VP gerente faturamento" },
  { section: "tecnicas", label: "SPIN Selling Aplicado", text: "SPIN selling situação problema implicação necessidade neil rackham" },
  { section: "tecnicas", label: "Técnica dos 3 Porquês", text: "3 porquês causa raiz superficial intermediária construção civil varejo tecnologia serviços" },
  { section: "tecnicas", label: "Contorno de Objeções", text: "objeção contorno ledge label feel felt found loop retorsio blount voss belfort não tenho tempo whatsapp vou pensar quanto custa" },
  { section: "tecnicas", label: "Retórica de Aristóteles", text: "aristóteles ethos pathos logos credibilidade emoção lógica retórica" },
  { section: "tecnicas", label: "Rapport e Espelhamento", text: "rapport espelhamento backtracking voss escuta ativa carnegie Q2QOC nome" },
  { section: "tecnicas", label: "Comunicação Alta Performance", text: "comunicação tonalidade vocal velocidade postura corpo carisma entonação" },
  { section: "tecnicas", label: "Gatilhos Mentais (Cialdini)", text: "cialdini gatilhos autoridade escassez urgência especificidade exclusividade reciprocidade afinidade" },
  { section: "tecnicas", label: "Perguntas Abertas vs Fechadas", text: "perguntas abertas fechadas reflexão confirmação micro compromissos" },
  { section: "referencias", label: "Biblioteca de Metodologias", text: "SPIN blount voss storybrand cialdini challenger gap selling klaff belfort kahneman socratic CNV aristóteles carnegie" },
  { section: "referencias", label: "Princípios Universais", text: "princípios lead falando dor confusão objeção rejeição herói guia diagnóstico perda 2,5x controle emocional" },
  { section: "referencias", label: "Pilares de Avaliação", text: "pilares avaliação implicação situação abertura desafios fechamento tom confiança improvisação energia naturalidade" },
  { section: "pitch", label: "Elevator Pitch do G4", text: "elevator pitch abertura CEO fundador diretor gerente" },
  { section: "pitch", label: "Scripts de Transição", text: "transição scripts abertura diagnóstico desafios implicação ponte fechamento" },
  { section: "pitch", label: "Templates de Fechamento", text: "fechamento âncora dor storybrand escolha calibrada horizonte 90 dias risco zero" },
  { section: "pitch", label: "Frases de Contorno Rápido", text: "contorno rápido objeção tempo whatsapp pensar custa interesse consultoria sócio email" },
  { section: "pitch", label: "Checklist Pré-Call", text: "checklist pré-call dados pesquisa empresas estado emocional postura CRM roteiro objeções" },
  { section: "framework", label: "Framework TRIADE G4", text: "TRIADE técnica retórica implicação ação diagnóstico emoção framework fusão" },
  { section: "framework", label: "Mapa de Fusão Metodológica", text: "fusão mapa metodológica aristóteles SPIN SPICED voss cialdini storybrand blount belfort carnegie kahneman" },
  { section: "framework", label: "Fases do Framework", text: "fases abertura diagnóstico escavação implicação urgência ponte fechamento FAZ FALA ESCUTA SENTE" },
  { section: "framework", label: "Leis do Framework TRIADE", text: "leis sequência causa raiz protagonismo voz ativa naturalidade urgência construída silêncio perda" },
  { section: "framework", label: "Scorecard Autoavaliação", text: "scorecard autoavaliação nota ponderada peso histórico elo mais fraco" },
  { section: "framework", label: "Quick Reference Card", text: "quick reference card referência rápida resumo" },
  { section: "referencias", label: "Psicologia Avançada de Vendas", text: "psicologia zeigarnik ben franklin peak-end halo aversão perda 4 motivos compra stanford vieses cognitivos kahneman" },
  { section: "referencias", label: "Comunicação e Linguagem Corporal", text: "comunicação corporal power pose amy cuddy contato visual triângulo caneta cúpula poder emissor receptor carisma força acolhimento" },
  { section: "pitch", label: "Elogio Sincero + Prova Social", text: "elogio sincero prova social abertura carnegie cialdini rapport pesquisa indicação" },
  { section: "pitch", label: "5 Passos do Agendamento (Theo)", text: "5 passos agendamento theo orosco road map close conectar entender implicar validar fechar" },
  { section: "pitch", label: "Hard Close vs Follow-Up", text: "hard close follow-up sinais fechamento quando fechar quando follow up próximo passo" },
  { section: "pitch", label: "BANT — Qualificação Rápida", text: "BANT budget authority need timeline orçamento autoridade necessidade prazo qualificação" },
  { section: "framework", label: "Trusted Advisor (Theo Orosco)", text: "trusted advisor conselheiro confiança credibilidade confiabilidade intimidade auto-orientação fórmula confiança theo orosco" },
  { section: "framework", label: "Receita Previsível (Aaron Ross)", text: "receita previsível cold calling 2.0 aaron ross pipeline SDR AE closer prospecção especialização métricas" },
  { section: "tecnicas", label: "PNL — Programação Neurolinguística", text: "PNL programação neurolinguística rapport 60 segundos sistema representacional VAC visual auditivo cinestésico milton model meta-model pacing leading reframing agreement frame" },
  { section: "tecnicas", label: "Método Socrático (Maiêutica)", text: "socrático maiêutica sócrates perguntas ironia socrática elenchus abertas controle confirmação conclusão própria" },
  { section: "tecnicas", label: "Challenger Sale", text: "challenger sale teach tailor take control insight provocador pitch destrava não informa" },
  { section: "tecnicas", label: "Accusation Audit + CNV", text: "accusation audit voss rotulagem proativa CNV comunicação não violenta rosenberg observação sentimento necessidade pedido" },
  { section: "tecnicas", label: "Análise DISC", text: "DISC dominante influente estável conforme análise comportamental theo orosco LinkedIn IA preparação call" },
  { section: "tecnicas", label: "Jornada do Herói de Objeções", text: "jornada herói objeções empatização cenário inimigo comum herói theo orosco neurociência" },
  { section: "tecnicas", label: "Saídas Binárias", text: "saídas binárias guard-rail theo orosco duas opções escolha controlada paralisia decisão" },
  { section: "tecnicas", label: "5S das Vendas (Theo Orosco)", text: "5S vendas atração segmentação tração nutrição expansão funil gargalo theo orosco" },
  { section: "tecnicas", label: "Venda Contextual com IA", text: "IA inteligência artificial contextual venda personalizada preparação DISC LinkedIn theo orosco stack produtividade" },
  { section: "referencias", label: "Efeito Pipoca (Decoy Effect)", text: "decoy effect efeito pipoca ancoragem preço três opções meio cinema" },
  { section: "referencias", label: "Paradoxo da Compra Emocional", text: "paradoxo compra emocional racional emoção justificação pathos logos" },
  { section: "framework", label: "4 Cenários Trusted Advisor", text: "4 cenários trusted advisor desqualificação produto cenário combinação confiança theo orosco" },
  { section: "pitch", label: "Sequência Exata do Agendamento", text: "sequência agendamento desvenda credibilize teaser custo-benefício saída binária fechamento" },
  { section: "modocall", label: "Modo Call — Timer e Fases", text: "modo call timer cronômetro fases tempo real durante call assistente" },
  { section: "modocall", label: "Notas da Call", text: "notas call bloco anotações dados lead empresa faturamento desafio" },
  { section: "modocall", label: "Contorno Rápido (Modo Call)", text: "contorno rápido objeção modo call tempo whatsapp pensar custo interesse" },
  { section: "tecnicas", label: "Respiração e Preparação Vocal", text: "respiração 4-7-8 diafragmática aquecimento vocal preparação pré-call cortisol" },
  { section: "tecnicas", label: "Pausas Estratégicas", text: "pausas estratégicas silêncio micro-pausa processamento poder empatia duração segundos" },
  { section: "tecnicas", label: "Adaptação de Tom por DISC", text: "adaptação tom DISC dominante influente estável conforme velocidade inflexão" },
  { section: "tecnicas", label: "Projeção e Correção Vocal", text: "projeção vocal correção monotonia gaguejar ãã tremula fadiga hidratação exercícios" },
  { section: "tecnicas", label: "10 Padrões de Tonalidade (Belfort)", text: "belfort tonalidade certeza absoluta mistério curiosidade declarativo preocupação entusiasmo inflexão" },
  { section: "tecnicas", label: "SPICED Framework Completo", text: "SPICED situation pain impact critical event emotion decision winning by design evolução SPIN vendas complexas" },
  { section: "tecnicas", label: "5 Engrenagens de Implicação", text: "5 engrenagens implicação financeira pessoas aquisição operacional estratégica quantificar monetizar projetar âncora" },
  { section: "tecnicas", label: "Reescalonamento de Problema", text: "reescalonamento reescaling frame tamanho custo dia perda diária comparação feel felt found brian tracy" },
  { section: "tecnicas", label: "Straight Line System (Belfort)", text: "straight line system belfort 3 tens produto você empresa certeza reconstruir valor objeção" },
  { section: "estrutura", label: "Pós-Call — Processo Obrigatório", text: "pós-call email confirmação lembrete 24h tarefa preparação CRM closer no-show comparecimento" },
];

// ═══════════════════════════════════════════════════════════════
// FLOATING TOOLS — Calculadora de Implicação + Glossário Interativo
// ═══════════════════════════════════════════════════════════════

const GLOSSARY_TERMS = [
  { termo: "Ledge", metodologia: "Blount", cor: COLORS.error, def: "Técnica de contorno: você reconhece a objeção do lead com uma frase-âncora curta ('Justamente por isso…') antes de fazer uma pergunta calibrada que devolve o controle da call.", quando: "Abertura, quando o lead diz 'não tenho tempo' ou 'tô ocupado'." },
  { termo: "Frame Status", metodologia: "Klaff", cor: "#22d3ee", def: "Você não pede atenção — você é a autoridade. O frame é o enquadramento mental; quem tem o frame mais forte controla a conversa.", quando: "Abertura: 'Aqui é o filtro do G4. Tenho 5 min — posso usar?' (não pede, comunica)." },
  { termo: "Pain Funnel", metodologia: "Sandler", cor: "#c084fc", def: "Sequência de perguntas em funil que parte do problema declarado, desce para o impacto operacional, depois pessoal e financeiro, terminando em 'o que você já tentou?'.", quando: "Diagnóstico + Escavação (2:00–4:00 da call)." },
  { termo: "Up-Front Contract", metodologia: "Sandler", cor: "#c084fc", def: "Acordo explícito no início da call sobre objetivo, tempo e próximo passo. Evita ambiguidade no fechamento.", quando: "Abertura: 'Em 7 minutos eu te dou um diagnóstico ou te tiro do meu pipe — combinado?'" },
  { termo: "Espelhamento", metodologia: "Voss", cor: "#f472b6", def: "Repetir as últimas 1-3 palavras do lead com tom interrogativo. Faz o lead se aprofundar sem perguntas adicionais.", quando: "Escavação. Use 3-5x ao longo da call." },
  { termo: "Rótulo (Labeling)", metodologia: "Voss", cor: "#f472b6", def: "Verbalizar a emoção que você percebe no lead: 'Parece que esse tema é sensível…'. Desarma a defesa.", quando: "Sempre que sentir resistência ou tom defensivo." },
  { termo: "No-Oriented Question", metodologia: "Voss", cor: "#f472b6", def: "Pergunta formulada para receber 'NÃO' — porque dizer não dá segurança ao lead. 'Seria absurdo conversarmos 5 min?' > 'Posso conversar 5 min?'.", quando: "Abertura, contorno de objeções e fechamento difícil." },
  { termo: "\"Está Certo\" (That's Right)", metodologia: "Voss", cor: "#f472b6", def: "O momento mágico: você resume a dor do lead com as PALAVRAS DELE e ele responde 'é isso mesmo'. Diferente de 'você tem razão' (que é capitulação).", quando: "Urgência: depois da implicação, antes do fechamento." },
  { termo: "Escolha Calibrada", metodologia: "Voss", cor: "#f472b6", def: "Oferecer 2 opções, ambas boas pra você: 'Quarta às 10h ou quinta às 15h?'. Nunca 'quer agendar?'.", quando: "Fechamento. Sempre." },
  { termo: "Late-Night FM DJ Voice", metodologia: "Voss", cor: "#f472b6", def: "Tom grave, lento, acolhedor — como locutor de rádio madrugada. Acalma o lead e faz ele baixar a guarda.", quando: "Escavação e Implicação (2:00-5:00 da call)." },
  { termo: "Tonalidade (10 Padrões)", metodologia: "Belfort", cor: "#fb923c", def: "Belfort identifica 10 padrões de tom: certeza absoluta, mistério, declarativo-como-pergunta, escassez, etc. O TOM transmite mais convicção que as palavras.", quando: "A call inteira — varia o tom por fase." },
  { termo: "Certeza Absoluta", metodologia: "Belfort", cor: "#fb923c", def: "Tom de quem TEM CERTEZA do que está falando. Sem tentativa, sem hesitação. Inflexão descendente no final das frases.", quando: "Fechamento. Quando você oferece o horário." },
  { termo: "Regra dos 4 Segundos", metodologia: "Belfort", cor: "#fb923c", def: "Os primeiros 4 segundos da call definem se o lead vai te ouvir ou desligar mentalmente. Tom + clareza nesses 4 segundos é mais importante que o conteúdo.", quando: "Abertura. Sempre." },
  { termo: "Frame do Prêmio", metodologia: "Klaff", cor: "#22d3ee", def: "Você é o prêmio que o lead precisa conquistar — não o contrário. Você filtra empresas para entrar no G4, não vende o G4.", quando: "Abertura e durante toda a call." },
  { termo: "Hot Cognition", metodologia: "Klaff", cor: "#22d3ee", def: "Decisões emocionais tomadas rapidamente, antes que o cérebro analítico (Sistema 2) entre em cena. Klaff diz: vendas se ganham na hot cog, perdem na cold cog.", quando: "Fechamento. Não dê tempo para análise lógica." },
  { termo: "SPIN", metodologia: "Rackham", cor: COLORS.success, def: "Situation → Problem → Implication → Need-payoff. Sequência de perguntas que leva o lead a verbalizar a dor e querer a solução por conta própria.", quando: "Estrutura toda a call (Situação→Desafio→Implicação→Necessidade)." },
  { termo: "Implicação (SPIN-I)", metodologia: "Rackham", cor: COLORS.success, def: "A pergunta mais poderosa do SPIN: amplia a dor mostrando consequências de NÃO resolver. 'Quanto isso te custa por mês?' / 'Daqui 12 meses, onde você estará?'.", quando: "3:00–5:00 da call. É o pico." },
  { termo: "Pergunta Coringa", metodologia: "G4", cor: COLORS.gold, def: "'O que te motivou a procurar o G4 AGORA?' — pergunta única que revela urgência, motivação e timing em uma só resposta.", quando: "Final da fase Situação (transição para Escavação)." },
  { termo: "3 Porquês", metodologia: "Causa Raiz", cor: COLORS.warning, def: "Perguntar 'por quê?' três vezes em cascata para descer do sintoma até a causa estrutural. Sintoma ≠ causa raiz.", quando: "Escavação. Sempre antes da Implicação." },
  { termo: "Maiêutica Socrática", metodologia: "Filosofia", cor: "#fcd34d", def: "Método de Sócrates: o conhecimento já existe no interlocutor — basta extrair via perguntas. No SDR: o lead já sabe qual é a dor, você só faz ele verbalizar.", quando: "Escavação, Implicação e Maiêutica Final na Urgência." },
  { termo: "Ethos · Pathos · Logos", metodologia: "Aristóteles", cor: "#a78bfa", def: "Os 3 pilares da retórica: ETHOS (credibilidade do orador), PATHOS (apelo emocional), LOGOS (lógica/argumento). Toda call ativa os 3 em momentos diferentes.", quando: "Ethos→Abertura · Pathos→Implicação · Logos→Fechamento." },
  { termo: "Sistema 1 / Sistema 2", metodologia: "Kahneman", cor: "#fbbf24", def: "Sistema 1 = pensamento rápido, intuitivo, emocional. Sistema 2 = lento, analítico, racional. Vendas se decidem no S1 e justificam no S2.", quando: "Ative S2 na Situação (perguntas factuais), S1 no Fechamento (emoção+escassez)." },
  { termo: "Aversão à Perda", metodologia: "Kahneman", cor: "#fbbf24", def: "Perder R$1.000 dói 2,5x mais do que ganhar R$1.000 dá prazer. Sempre enquadre como PERDA, nunca como ganho. 'Vazamento de R$180K' > 'Oportunidade de R$180K'.", quando: "Implicação e Urgência. SEMPRE." },
  { termo: "Ancoragem", metodologia: "Kahneman", cor: "#fbbf24", def: "Primeiro número mencionado vira referência mental para todos os outros. Sempre ancore com o CUSTO DO PROBLEMA antes do preço da solução.", quando: "Implicação financeira. Antes do fechamento." },
  { termo: "Efeito Dotação", metodologia: "Kahneman", cor: "#fbbf24", def: "Quando você sente que algo já é seu, valoriza mais e tem medo de perder. Faça o lead 'possuir' a reunião antes mesmo dela acontecer (aceitar o convite ainda na call).", quando: "Pós-fechamento (MC1: aceitar o convite na linha)." },
  { termo: "Reciprocidade", metodologia: "Cialdini", cor: COLORS.gold, def: "Quem recebe algo se sente obrigado a retribuir. Ofereça insight valioso na call (diagnóstico) — o lead retribui com o agendamento.", quando: "Necessidade e Fechamento." },
  { termo: "Escassez", metodologia: "Cialdini", cor: COLORS.gold, def: "O que é raro vale mais. 'Tenho dois horários essa semana' é mais forte que 'qualquer dia da semana'.", quando: "Fechamento. Sempre limite as opções." },
  { termo: "Compromisso e Coerência", metodologia: "Cialdini", cor: COLORS.gold, def: "Pessoas mantêm comportamentos consistentes com compromissos prévios — especialmente públicos. Extraia 3 micro-compromissos antes do fechamento.", quando: "Urgência e Fechamento. Os 3 MCs." },
  { termo: "Unidade", metodologia: "Cialdini", cor: COLORS.gold, def: "O 7º princípio (mais recente): identificação tribal. 'Empresários como você', 'donos de empresa entre R$5M e R$50M' — cria identificação imediata.", quando: "Abertura e durante toda a call." },
  { termo: "StoryBrand", metodologia: "Donald Miller", cor: "#34d399", def: "O LEAD é o herói da história, não você. O SDR é o GUIA (tipo Yoda/Gandalf) que oferece um PLANO (a reunião) para o herói chegar ao destino.", quando: "Necessidade e Fechamento." },
  { termo: "Trusted Advisor", metodologia: "Theo Orosco", cor: COLORS.info, def: "O SDR não é vendedor — é conselheiro de confiança. Fórmula: Confiança = (Credibilidade + Confiabilidade + Intimidade) ÷ Auto-orientação.", quando: "Postura geral durante toda a call." },
  { termo: "Critical Event", metodologia: "SPICED", cor: COLORS.info, def: "O evento gatilho que torna a dor urgente AGORA. Se não existe naturalmente, você CRIA: 'cada mês a R$15K = R$45K já perdidos'.", quando: "Urgência (5:00–5:40)." },
  { termo: "Gap Selling", metodologia: "Keenan", cor: "#f87171", def: "Vender é vender o GAP entre Estado Atual e Estado Futuro. Quanto maior o gap percebido, mais valor a solução tem.", quando: "Implicação (Estado Futuro × Estado Atual)." },
  { termo: "Micro-compromisso", metodologia: "Cialdini + G4", cor: COLORS.gold, def: "Pequenos 'sim' ao longo da call que constroem o 'sim' final. No G4, sempre 3 MCs após o fechamento: aceitar convite, pensar pergunta, reforçar valor.", quando: "Urgência, Fechamento e Pós-fechamento." },
  { termo: "Stack de Objeções (5 Camadas)", metodologia: "G4", cor: COLORS.error, def: "Empatia → Reframe → Reforço de Dor → Mini-Cenário → Fechamento Calibrado. Sequência para contornar objeções no fechamento.", quando: "Quando o lead resiste após você oferecer o horário." },
  { termo: "BANT", metodologia: "IBM (clássico)", cor: "#93c5fd", def: "Budget · Authority · Need · Timing. Os 4 critérios mínimos de qualificação. No G4, ampliado para 8 critérios na fase de Situação.", quando: "Coletado durante a Situação." },
  { termo: "DISC", metodologia: "Marston", cor: "#a78bfa", def: "4 perfis comportamentais: D (Dominante), I (Influente), S (Estável), C (Conforme). Cada um pede um tom e ritmo diferente do SDR.", quando: "Identificar nos primeiros 60s e adaptar a abordagem." },
  { termo: "ICP", metodologia: "G4 Matriz A-L", cor: COLORS.success, def: "Ideal Customer Profile. No G4, definido pelo cruzamento Cargo × Faturamento, gerando perfis de A (premium) a L (PF sem empresa).", quando: "Pré-call (qualificação) e Situação." },
];

function FloatingTools() {
  const [tool, setTool] = useState(null); // 'calc' | 'glossary' | null
  const [glossSearch, setGlossSearch] = useState("");
  const [copied, setCopied] = useState("");
  // Calculadora — inputs
  const [calcMode, setCalcMode] = useState("funil");
  const [funilLeads, setFunilLeads] = useState(50);
  const [funilTicket, setFunilTicket] = useState(30000);
  const [funilTaxaAtual, setFunilTaxaAtual] = useState(8);
  const [funilTaxaMeta, setFunilTaxaMeta] = useState(15);
  const [turnSalario, setTurnSalario] = useState(15000);
  const [turnMeses, setTurnMeses] = useState(4);
  const [turnMult, setTurnMult] = useState(3);
  const [ceoHoras, setCeoHoras] = useState(20);
  const [ceoCusto, setCeoCusto] = useState(800);
  const [gargaloLeadsMes, setGargaloLeadsMes] = useState(100);
  const [gargaloPerdaPct, setGargaloPerdaPct] = useState(40);
  const [gargaloTicket, setGargaloTicket] = useState(25000);
  // Novas calculadoras
  const [churnClientes, setChurnClientes] = useState(10);
  const [churnTicketMes, setChurnTicketMes] = useState(3500);
  const [churnMesesMedios, setChurnMesesMedios] = useState(18);
  const [cicloDiasAtual, setCicloDiasAtual] = useState(90);
  const [cicloDiasMeta, setCicloDiasMeta] = useState(45);
  const [cicloReceitaMes, setCicloReceitaMes] = useState(500000);
  const [rampVendedores, setRampVendedores] = useState(3);
  const [rampMesesAtual, setRampMesesAtual] = useState(6);
  const [rampMesesMeta, setRampMesesMeta] = useState(2);
  const [rampMetaMes, setRampMetaMes] = useState(80000);
  const [divDivida, setDivDivida] = useState(500000);
  const [divJurosAno, setDivJurosAno] = useState(18);
  const [pricingVolume, setPricingVolume] = useState(40);
  const [pricingTicketAtual, setPricingTicketAtual] = useState(5000);
  const [pricingTicketMeta, setPricingTicketMeta] = useState(8000);
  const [cacLeads, setCacLeads] = useState(200);
  const [cacCustoLead, setCacCustoLead] = useState(250);
  const [cacConversao, setCacConversao] = useState(5);
  // Procrastinação — custo de adiar a decisão
  const [procMesesAdiar, setProcMesesAdiar] = useState(6);
  const [procDorMensal, setProcDorMensal] = useState(50000);
  const [procInvestG4, setProcInvestG4] = useState(80000);
  // iFood Reframe — preço do G4 diluído em R$/dia comparado a gastos cotidianos
  const [ifoodInvestTotal, setIfoodInvestTotal] = useState(80000);
  const [ifoodMesesPrograma, setIfoodMesesPrograma] = useState(12);

  const fmt = (n) => "R$ " + Math.round(n).toLocaleString("pt-BR");

  const copyFrase = (key, text) => {
    try {
      navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  };

  // Classificação de tier do impacto (dá intensidade da dor)
  const tierOf = (ano) => {
    if (ano >= 2000000) return { tier: "🔥 CRÍTICO", cor: COLORS.error, msg: "Implicação altíssima — urgência máxima" };
    if (ano >= 500000) return { tier: "⚡ ALTO", cor: COLORS.warning, msg: "Dor significativa — implicação forte" };
    if (ano >= 100000) return { tier: "📊 MÉDIO", cor: COLORS.gold, msg: "Dor relevante — explore implicações extras" };
    return { tier: "💭 BAIXO", cor: COLORS.info, msg: "Cuidado: dor pode não justificar o ticket" };
  };

  // Cálculos
  const funilGap = Math.max(0, funilTaxaMeta - funilTaxaAtual);
  const funilPerdaMes = funilLeads * funilTicket * (funilGap / 100);
  const funilPerdaAno = funilPerdaMes * 12;

  const turnoverCusto = turnSalario * turnMeses * turnMult;

  const ceoCustoMes = ceoHoras * 4 * ceoCusto;
  const ceoCustoAno = ceoCustoMes * 12;

  const gargaloPerdaMes = gargaloLeadsMes * (gargaloPerdaPct / 100) * gargaloTicket;
  const gargaloPerdaAno = gargaloPerdaMes * 12;

  // Churn — LTV perdido por cliente que cancela
  const churnLTVUnit = churnTicketMes * churnMesesMedios;
  const churnPerdaMes = churnClientes * churnTicketMes;
  const churnPerdaAno = churnClientes * churnLTVUnit;

  // Ciclo de vendas longo — capital de giro travado
  const cicloDiasExtra = Math.max(0, cicloDiasAtual - cicloDiasMeta);
  const cicloReceitaDia = cicloReceitaMes / 30;
  const cicloCapitalTravado = cicloDiasExtra * cicloReceitaDia;
  const cicloPerdaAno = cicloCapitalTravado * 0.15;

  // Ramp-up lento — meses "perdidos" com rampa longa
  const rampDiff = Math.max(0, rampMesesAtual - rampMesesMeta);
  const rampPerdaUnit = rampDiff * rampMetaMes;
  const rampPerdaTotal = rampVendedores * rampPerdaUnit;

  // Dívida — custo anual de juros
  const divCustoAno = divDivida * (divJurosAno / 100);
  const divCustoMes = divCustoAno / 12;

  // Pricing — subprecificação
  const pricingGap = Math.max(0, pricingTicketMeta - pricingTicketAtual);
  const pricingPerdaMes = pricingVolume * pricingGap;
  const pricingPerdaAno = pricingPerdaMes * 12;

  // CAC desperdiçado
  const cacTotalInvestido = cacLeads * cacCustoLead;
  const cacConvertidos = Math.round(cacLeads * (cacConversao / 100));
  const cacDesperdicados = cacLeads - cacConvertidos;
  const cacValorQueimadoMes = cacDesperdicados * cacCustoLead;
  const cacValorQueimadoAno = cacValorQueimadoMes * 12;

  // Procrastinação — "cada mês que adia a decisão, continua pagando a dor"
  const procCustoAcumulado = procDorMensal * procMesesAdiar;
  const procRoiNaoCapturado = Math.max(0, procCustoAcumulado - procInvestG4);
  const procVerdict = procCustoAcumulado >= procInvestG4
    ? `${procMesesAdiar} meses adiando já cobriram o investimento — cada mês a mais é prejuízo líquido.`
    : `Em mais ${Math.max(1, Math.ceil((procInvestG4 - procCustoAcumulado) / Math.max(1, procDorMensal)))} meses de adiamento, a dor acumulada ultrapassa o investimento do programa.`;

  // iFood Reframe — dilui o investimento em R$/dia e compara com gastos cotidianos
  const ifoodTotalDias = Math.max(1, ifoodMesesPrograma * 30);
  const ifoodPorDia = ifoodInvestTotal / ifoodTotalDias;
  const ifoodPorMes = ifoodInvestTotal / Math.max(1, ifoodMesesPrograma);
  // Comparativos cotidianos (médias Brasil 2024-2025)
  const ifoodComp = [
    { item: "1 almoço iFood médio", valor: 55 },
    { item: "1 Uber curto (bairro→centro)", valor: 35 },
    { item: "1 café+pão padaria", valor: 22 },
    { item: "1 academia premium (mês)", valor: 250 },
  ];


  const filteredGloss = GLOSSARY_TERMS.filter(t => {
    if (!glossSearch) return true;
    const q = glossSearch.toLowerCase();
    return t.termo.toLowerCase().includes(q) || t.metodologia.toLowerCase().includes(q) || t.def.toLowerCase().includes(q);
  });

  return (
    <>
      {/* Botões flutuantes */}
      <div style={{ position: "fixed", bottom: 24, right: 24, display: "flex", flexDirection: "column", gap: 10, zIndex: 9998 }}>
        <button onClick={() => setTool("calc")} title="Calculadora de Implicação"
          style={{ width: 52, height: 52, borderRadius: "50%", background: COLORS.gold, color: COLORS.bg, border: "none", cursor: "pointer", fontSize: 22, boxShadow: "0 4px 16px rgba(0,0,0,0.4)", fontWeight: 700 }}>🧮</button>
        <button onClick={() => setTool("glossary")} title="Glossário Interativo"
          style={{ width: 52, height: 52, borderRadius: "50%", background: COLORS.info, color: "#fff", border: "none", cursor: "pointer", fontSize: 22, boxShadow: "0 4px 16px rgba(0,0,0,0.4)", fontWeight: 700 }}>📖</button>
      </div>

      {/* MODAL */}
      {tool && (
        <div onClick={() => setTool(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 16 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: COLORS.bg, border: `1px solid ${COLORS.gold}40`, borderRadius: 16, padding: 24, maxWidth: 720, width: "100%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 22, color: COLORS.gold }}>
                {tool === "calc" ? "🧮 Calculadora de Implicação" : "📖 Glossário Interativo"}
              </h2>
              <button onClick={() => setTool(null)} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, color: COLORS.cream, borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>×</button>
            </div>

            {tool === "calc" && (
              <div>
                <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 14, lineHeight: 1.6 }}>
                  Calcule o vazamento financeiro do lead AO VIVO durante a call. Cada calculadora gera uma <strong style={{ color: COLORS.gold }}>frase pronta</strong> pra você usar na fase de Implicação.
                </p>

                {/* Tabs de calculadoras */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 9, color: COLORS.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>🎯 Dor identificada</div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
                    {[
                      { id: "funil", label: "📉 Funil furado", grupo: "a" },
                      { id: "turnover", label: "👤 Turnover top", grupo: "a" },
                      { id: "ceo", label: "🧑‍💼 CEO no operacional", grupo: "a" },
                      { id: "gargalo", label: "🚧 Gargalo de leads", grupo: "a" },
                      { id: "churn", label: "💔 Churn / LTV", grupo: "b" },
                      { id: "ciclo", label: "⏳ Ciclo longo", grupo: "b" },
                      { id: "rampup", label: "🐢 Ramp-up lento", grupo: "b" },
                      { id: "pricing", label: "💰 Subprecificação", grupo: "b" },
                      { id: "cac", label: "🔥 CAC queimado", grupo: "c" },
                      { id: "divida", label: "🏦 Juros da dívida", grupo: "c" },
                      { id: "procrastinacao", label: "⏳ Procrastinação", grupo: "c" },
                      { id: "ifood", label: "🍔 iFood Reframe", grupo: "c" },
                      { id: "stack", label: "📊 Stack total", grupo: "d" },
                    ].map(t => (
                      <button key={t.id} onClick={() => setCalcMode(t.id)}
                        style={{ background: calcMode === t.id ? COLORS.gold : "transparent", color: calcMode === t.id ? COLORS.bg : COLORS.cream, border: `1px solid ${calcMode === t.id ? COLORS.gold : COLORS.border}`, borderRadius: 8, padding: "7px 11px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CALC: Funil furado */}
                {calcMode === "funil" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Quanto o lead deixa na mesa quando o funil tem conversão abaixo da meta.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Leads qualificados / mês" value={funilLeads} onChange={setFunilLeads} />
                      <CalcInput label="Ticket médio (R$)" value={funilTicket} onChange={setFunilTicket} />
                      <CalcInput label="Taxa de conversão atual (%)" value={funilTaxaAtual} onChange={setFunilTaxaAtual} />
                      <CalcInput label="Taxa de conversão meta (%)" value={funilTaxaMeta} onChange={setFunilTaxaMeta} />
                    </div>
                    <CalcOutput
                      mes={funilPerdaMes}
                      ano={funilPerdaAno}
                      formula={`${funilLeads} leads × ${fmt(funilTicket).replace("R$ ", "R$")} × (${funilTaxaMeta}% − ${funilTaxaAtual}%) = ${fmt(funilPerdaMes)}/mês`}
                      frase={`"Então, [Nome], pelo que você me contou: você atende ${funilLeads} leads/mês e converte ${funilTaxaAtual}% — quando uma operação madura como a sua deveria estar perto de ${funilTaxaMeta}%. Isso significa um vazamento de ${fmt(funilPerdaMes)} POR MÊS — ou ${fmt(funilPerdaAno)} no ano. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(funilPerdaAno)}
                      copied={copied === "funil"}
                      onCopy={(f) => copyFrase("funil", f)}
                    />
                  </div>
                )}

                {/* CALC: Turnover */}
                {calcMode === "turnover" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Custo real de perder e repor um vendedor sênior. Use quando o lead diz 'meu melhor vendedor pediu pra sair'.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Salário mensal (R$)" value={turnSalario} onChange={setTurnSalario} />
                      <CalcInput label="Meses pra repor" value={turnMeses} onChange={setTurnMeses} />
                      <CalcInput label="Multiplicador (encargos+ramp)" value={turnMult} onChange={setTurnMult} />
                    </div>
                    <CalcOutput
                      mes={turnoverCusto / Math.max(1, turnMeses)}
                      ano={turnoverCusto}
                      labelAno="Custo TOTAL"
                      formula={`${fmt(turnSalario)} × ${turnMeses} meses × ${turnMult}x = ${fmt(turnoverCusto)}`}
                      frase={`"Você me disse que tá com risco do [vendedor] sair. Olha o que isso significa na prática: ${fmt(turnSalario)} de salário × ${turnMeses} meses até repor × multiplicador de ${turnMult}x (encargos, ramp-up, conhecimento perdido) = ${fmt(turnoverCusto)} de custo real. E enquanto isso, o pipe dele para. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(turnoverCusto)}
                      copied={copied === "turnover"}
                      onCopy={(f) => copyFrase("turnover", f)}
                    />
                  </div>
                )}

                {/* CALC: CEO no operacional */}
                {calcMode === "ceo" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Quanto custa o tempo do sócio/CEO preso no operacional em vez de na estratégia.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Horas/semana no operacional" value={ceoHoras} onChange={setCeoHoras} />
                      <CalcInput label="Custo-hora do CEO (R$)" value={ceoCusto} onChange={setCeoCusto} />
                    </div>
                    <CalcOutput
                      mes={ceoCustoMes}
                      ano={ceoCustoAno}
                      formula={`${ceoHoras}h × 4 semanas × ${fmt(ceoCusto)} = ${fmt(ceoCustoMes)}/mês`}
                      frase={`"Você me disse que passa ${ceoHoras} horas por semana no operacional. Vamos converter isso em dinheiro: ${ceoHoras}h × 4 semanas × ${fmt(ceoCusto)}/h (custo conservador do seu tempo) = ${fmt(ceoCustoMes)} POR MÊS de tempo de CEO sendo gasto onde um gerente deveria estar. No ano: ${fmt(ceoCustoAno)}. E o pior — não é só dinheiro, é a estratégia que não acontece. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(ceoCustoAno)}
                      copied={copied === "ceo"}
                      onCopy={(f) => copyFrase("ceo", f)}
                    />
                  </div>
                )}

                {/* CALC: Gargalo */}
                {calcMode === "gargalo" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Leads que entram no funil mas se perdem por falta de processo, follow-up ou qualificação.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Leads que entram / mês" value={gargaloLeadsMes} onChange={setGargaloLeadsMes} />
                      <CalcInput label="% que se perde no funil" value={gargaloPerdaPct} onChange={setGargaloPerdaPct} />
                      <CalcInput label="Ticket médio (R$)" value={gargaloTicket} onChange={setGargaloTicket} />
                    </div>
                    <CalcOutput
                      mes={gargaloPerdaMes}
                      ano={gargaloPerdaAno}
                      formula={`${gargaloLeadsMes} leads × ${gargaloPerdaPct}% × ${fmt(gargaloTicket)} = ${fmt(gargaloPerdaMes)}/mês`}
                      frase={`"Então o cenário é esse: ${gargaloLeadsMes} leads entram no seu funil por mês e ${gargaloPerdaPct}% se perdem antes de fechar. Isso é ${Math.round(gargaloLeadsMes * gargaloPerdaPct/100)} leads × ${fmt(gargaloTicket)} = ${fmt(gargaloPerdaMes)} de receita escapando todo mês. No ano: ${fmt(gargaloPerdaAno)}. [SILÊNCIO] O que esse dinheiro significaria pra você?"`}
                      fmt={fmt}
                      tier={tierOf(gargaloPerdaAno)}
                      copied={copied === "gargalo"}
                      onCopy={(f) => copyFrase("gargalo", f)}
                    />
                  </div>
                )}

                {/* CALC: Churn / LTV */}
                {calcMode === "churn" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Quanto custa perder clientes recorrentes (SaaS, serviços, contratos). LTV perdido por cancelamento.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Clientes que cancelam / mês" value={churnClientes} onChange={setChurnClientes} />
                      <CalcInput label="Ticket mensal médio (R$)" value={churnTicketMes} onChange={setChurnTicketMes} />
                      <CalcInput label="Tempo médio de vida (meses)" value={churnMesesMedios} onChange={setChurnMesesMedios} />
                    </div>
                    <CalcOutput
                      mes={churnPerdaMes}
                      ano={churnPerdaAno}
                      labelAno="LTV perdido/ano"
                      formula={`${churnClientes} clientes × ${fmt(churnTicketMes)} × ${churnMesesMedios} meses (LTV) = ${fmt(churnPerdaAno)}/ano`}
                      frase={`"[Nome], cada cliente que cancela vale ${fmt(churnLTVUnit)} de LTV (${fmt(churnTicketMes)} × ${churnMesesMedios} meses). Você me disse que perde ${churnClientes} por mês — isso é ${fmt(churnPerdaAno)} de receita futura virando pó todo ano. [SILÊNCIO] E o mais perverso: você já pagou CAC pra trazer esses clientes."`}
                      fmt={fmt}
                      tier={tierOf(churnPerdaAno)}
                      copied={copied === "churn"}
                      onCopy={(f) => copyFrase("churn", f)}
                    />
                  </div>
                )}

                {/* CALC: Ciclo longo */}
                {calcMode === "ciclo" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Ciclo de vendas longo trava capital de giro e atrasa crescimento. Use quando o lead diz "minha venda demora 3 meses".</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Ciclo ATUAL (dias)" value={cicloDiasAtual} onChange={setCicloDiasAtual} />
                      <CalcInput label="Ciclo META (dias)" value={cicloDiasMeta} onChange={setCicloDiasMeta} />
                      <CalcInput label="Receita mensal (R$)" value={cicloReceitaMes} onChange={setCicloReceitaMes} />
                    </div>
                    <CalcOutput
                      mes={cicloCapitalTravado}
                      ano={cicloPerdaAno}
                      labelMes="Capital travado"
                      labelAno="Custo/ano (15%)"
                      formula={`${cicloDiasExtra} dias extras × ${fmt(cicloReceitaDia)}/dia = ${fmt(cicloCapitalTravado)} travado × 15% custo oportunidade = ${fmt(cicloPerdaAno)}/ano`}
                      frase={`"Você tem um ciclo de vendas de ${cicloDiasAtual} dias quando operações maduras fecham em ${cicloDiasMeta}. São ${cicloDiasExtra} dias a mais por venda — e isso trava ${fmt(cicloCapitalTravado)} de capital de giro constantemente. A 15% ao ano (custo de oportunidade conservador), isso é ${fmt(cicloPerdaAno)} de custo invisível. Sem contar as vendas que MORREM no meio do ciclo longo. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(cicloPerdaAno)}
                      copied={copied === "ciclo"}
                      onCopy={(f) => copyFrase("ciclo", f)}
                    />
                  </div>
                )}

                {/* CALC: Ramp-up lento */}
                {calcMode === "rampup" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Cada vendedor novo demora meses pra bater meta. Processo estruturado reduz ramp-up — esse é o custo do que NÃO é batido nesse período.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Vendedores novos/ano" value={rampVendedores} onChange={setRampVendedores} />
                      <CalcInput label="Ramp-up ATUAL (meses)" value={rampMesesAtual} onChange={setRampMesesAtual} />
                      <CalcInput label="Ramp-up META (meses)" value={rampMesesMeta} onChange={setRampMesesMeta} />
                      <CalcInput label="Meta mensal/vendedor (R$)" value={rampMetaMes} onChange={setRampMetaMes} />
                    </div>
                    <CalcOutput
                      mes={rampPerdaUnit}
                      ano={rampPerdaTotal}
                      labelMes="Perda/vendedor"
                      labelAno="Perda TOTAL/ano"
                      formula={`${rampVendedores} vendedores × ${rampDiff} meses extras × ${fmt(rampMetaMes)} = ${fmt(rampPerdaTotal)}`}
                      frase={`"Você contrata ${rampVendedores} vendedores por ano. Cada um demora ${rampMesesAtual} meses pra bater meta (quando uma operação com processo estruturado faria isso em ${rampMesesMeta}). Isso é ${rampDiff} meses de subperformance × ${fmt(rampMetaMes)} × ${rampVendedores} pessoas = ${fmt(rampPerdaTotal)} por ano. Sem contar os que desistem antes de bater meta. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(rampPerdaTotal)}
                      copied={copied === "rampup"}
                      onCopy={(f) => copyFrase("rampup", f)}
                    />
                  </div>
                )}

                {/* CALC: Subprecificação */}
                {calcMode === "pricing" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Ticket médio abaixo do que o mercado aceita pagar. Uma revisão de pricing é uma das alavancas mais rápidas.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Vendas/mês" value={pricingVolume} onChange={setPricingVolume} />
                      <CalcInput label="Ticket ATUAL (R$)" value={pricingTicketAtual} onChange={setPricingTicketAtual} />
                      <CalcInput label="Ticket META / justo (R$)" value={pricingTicketMeta} onChange={setPricingTicketMeta} />
                    </div>
                    <CalcOutput
                      mes={pricingPerdaMes}
                      ano={pricingPerdaAno}
                      formula={`${pricingVolume} vendas × ${fmt(pricingGap)} de gap = ${fmt(pricingPerdaMes)}/mês`}
                      frase={`"Seu ticket médio é ${fmt(pricingTicketAtual)}, mas um produto como o seu deveria ser precificado em torno de ${fmt(pricingTicketMeta)}. Essa diferença de ${fmt(pricingGap)} × ${pricingVolume} vendas/mês = ${fmt(pricingPerdaMes)} de receita que você está DANDO de graça todo mês. No ano: ${fmt(pricingPerdaAno)}. E o que é mais doido — é margem pura, não tem custo adicional nenhum. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(pricingPerdaAno)}
                      copied={copied === "pricing"}
                      onCopy={(f) => copyFrase("pricing", f)}
                    />
                  </div>
                )}

                {/* CALC: CAC queimado */}
                {calcMode === "cac" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Leads pagos que não convertem por falta de processo. Use quando o lead investe em marketing mas reclama do comercial.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Leads pagos / mês" value={cacLeads} onChange={setCacLeads} />
                      <CalcInput label="Custo por lead (R$)" value={cacCustoLead} onChange={setCacCustoLead} />
                      <CalcInput label="Conversão atual (%)" value={cacConversao} onChange={setCacConversao} />
                    </div>
                    <CalcOutput
                      mes={cacValorQueimadoMes}
                      ano={cacValorQueimadoAno}
                      labelMes="CAC queimado/mês"
                      labelAno="CAC queimado/ano"
                      formula={`${cacDesperdicados} leads não convertidos × ${fmt(cacCustoLead)} = ${fmt(cacValorQueimadoMes)}/mês`}
                      frase={`"Olha só: você investe ${fmt(cacTotalInvestido)} por mês em marketing trazendo ${cacLeads} leads. Converte só ${cacConversao}% = ${cacConvertidos} clientes. Os outros ${cacDesperdicados} leads que você PAGOU pra conseguir simplesmente evaporam. Isso é ${fmt(cacValorQueimadoMes)}/mês queimado — ${fmt(cacValorQueimadoAno)}/ano de verba indo pro ralo porque o funil não tá pronto pra recebê-los. [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(cacValorQueimadoAno)}
                      copied={copied === "cac"}
                      onCopy={(f) => copyFrase("cac", f)}
                    />
                  </div>
                )}

                {/* CALC: Juros da dívida */}
                {calcMode === "divida" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Empresa com dívida pesada paga juros que consomem margem. Use quando o lead menciona capital de giro ou empréstimos.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Dívida total (R$)" value={divDivida} onChange={setDivDivida} />
                      <CalcInput label="Juros efetivos ao ano (%)" value={divJurosAno} onChange={setDivJurosAno} />
                    </div>
                    <CalcOutput
                      mes={divCustoMes}
                      ano={divCustoAno}
                      labelMes="Juros/mês"
                      labelAno="Juros/ano"
                      formula={`${fmt(divDivida)} × ${divJurosAno}% = ${fmt(divCustoAno)}/ano`}
                      frase={`"Você carrega ${fmt(divDivida)} de dívida a ${divJurosAno}% ao ano. Isso é ${fmt(divCustoMes)} POR MÊS só de juros — dinheiro que sai da sua margem e não vira nem produto, nem time, nem crescimento. São ${fmt(divCustoAno)} por ano financiando banco em vez de financiar a sua empresa. [SILÊNCIO] O que significaria liberar isso?"`}
                      fmt={fmt}
                      tier={tierOf(divCustoAno)}
                      copied={copied === "divida"}
                      onCopy={(f) => copyFrase("divida", f)}
                    />
                  </div>
                )}

                {/* CALC: Procrastinação — "cada mês adiando, o problema cobra juros" */}
                {calcMode === "procrastinacao" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>O lead diz "vou pensar" ou "ano que vem". Mostre quanto custa cada mês adiando a decisão — e em que ponto o adiamento já pagou o programa inteiro.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Meses de adiamento (cenário)" value={procMesesAdiar} onChange={setProcMesesAdiar} />
                      <CalcInput label="Dor atual (R$/mês)" value={procDorMensal} onChange={setProcDorMensal} />
                      <CalcInput label="Investimento no G4 (R$)" value={procInvestG4} onChange={setProcInvestG4} />
                    </div>
                    <CalcOutput
                      mes={procDorMensal}
                      ano={procCustoAcumulado}
                      labelMes="Dor / mês"
                      labelAno={`Acumulado em ${procMesesAdiar} meses`}
                      formula={`${fmt(procDorMensal)} × ${procMesesAdiar} meses = ${fmt(procCustoAcumulado)} | ROI não capturado vs G4: ${fmt(procRoiNaoCapturado)}`}
                      frase={`"Deixa eu te mostrar uma matemática simples. Você falou que vai 'pensar por ${procMesesAdiar} meses'. Só que a dor que a gente acabou de conversar custa ${fmt(procDorMensal)} por mês. Em ${procMesesAdiar} meses, isso vira ${fmt(procCustoAcumulado)}. O investimento no G4 é ${fmt(procInvestG4)}. ${procVerdict} [SILÊNCIO 5s] Pensar custa — e a conta chega todo mês."`}
                      fmt={fmt}
                      tier={tierOf(procCustoAcumulado)}
                      copied={copied === "procrastinacao"}
                      onCopy={(f) => copyFrase("procrastinacao", f)}
                    />
                  </div>
                )}

                {/* CALC: iFood Reframe — dilui o preço em R$/dia e compara com cotidiano */}
                {calcMode === "ifood" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Use quando o lead acha o preço alto. Dilui o investimento em R$/dia e compara com coisas que ele já gasta sem pensar.</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                      <CalcInput label="Investimento total no programa (R$)" value={ifoodInvestTotal} onChange={setIfoodInvestTotal} />
                      <CalcInput label="Duração do programa (meses)" value={ifoodMesesPrograma} onChange={setIfoodMesesPrograma} />
                    </div>
                    <div style={{ background: COLORS.bgCard, borderRadius: 10, padding: 14, marginBottom: 12 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                        <div style={{ textAlign: "center", padding: 10, background: `${COLORS.gold}10`, borderRadius: 8 }}>
                          <div style={{ fontSize: 10, color: COLORS.textSec, fontWeight: 600, marginBottom: 3 }}>R$ / MÊS</div>
                          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.gold, fontFamily: "'Libre Baskerville',serif" }}>{fmt(ifoodPorMes)}</div>
                        </div>
                        <div style={{ textAlign: "center", padding: 10, background: `${COLORS.success}10`, borderRadius: 8 }}>
                          <div style={{ fontSize: 10, color: COLORS.textSec, fontWeight: 600, marginBottom: 3 }}>R$ / DIA</div>
                          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.success, fontFamily: "'Libre Baskerville',serif" }}>{fmt(ifoodPorDia)}</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Comparativo com gastos cotidianos</div>
                      {ifoodComp.map((c, i) => {
                        const ratio = ifoodPorDia / c.valor;
                        return (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: i < ifoodComp.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
                            <span style={{ fontSize: 11, color: COLORS.cream }}>{c.item}</span>
                            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                              <span style={{ fontSize: 11, color: COLORS.textSec }}>{fmt(c.valor)}</span>
                              <span style={{ fontSize: 10, fontWeight: 700, color: ratio >= 2 ? COLORS.error : ratio >= 1 ? COLORS.warning : COLORS.success, minWidth: 80, textAlign: "right" }}>
                                G4 = {ratio.toFixed(1)}x
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <CalcOutput
                      mes={ifoodPorMes}
                      ano={ifoodInvestTotal}
                      labelMes="Por mês"
                      labelAno="Total investimento"
                      formula={`${fmt(ifoodInvestTotal)} ÷ ${ifoodTotalDias} dias = ${fmt(ifoodPorDia)}/dia`}
                      frase={`"Quando a gente para pra olhar, o programa custa ${fmt(ifoodPorDia)} por dia. É menos que ${ifoodPorDia > 55 ? "dois almoços de iFood" : "um almoço de iFood"} do escritório. A gente gasta isso sem pensar, todo dia. A pergunta é: esse ${fmt(ifoodPorDia)} vai te render mais no iFood ou aqui, resolvendo a dor de ${fmt(procDorMensal)}/mês que você me contou? [SILÊNCIO]"`}
                      fmt={fmt}
                      tier={tierOf(ifoodInvestTotal)}
                      copied={copied === "ifood"}
                      onCopy={(f) => copyFrase("ifood", f)}
                    />
                  </div>
                )}

                {/* CALC: Stack total (somatório) */}
                {calcMode === "stack" && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10, fontStyle: "italic" }}>Somatório das implicações calculadas nas outras abas. Use para fechar a urgência com o "CUSTO TOTAL DE NÃO FAZER NADA".</div>
                    <div style={{ background: COLORS.bgCard, borderRadius: 10, padding: 14, marginBottom: 12 }}>
                      {[
                        { label: "📉 Funil furado", val: funilPerdaAno },
                        { label: "👤 Turnover top", val: turnoverCusto },
                        { label: "🧑‍💼 CEO no operacional", val: ceoCustoAno },
                        { label: "🚧 Gargalo de leads", val: gargaloPerdaAno },
                        { label: "💔 Churn / LTV", val: churnPerdaAno },
                        { label: "⏳ Ciclo longo", val: cicloPerdaAno },
                        { label: "🐢 Ramp-up lento", val: rampPerdaTotal },
                        { label: "💰 Subprecificação", val: pricingPerdaAno },
                        { label: "🔥 CAC queimado", val: cacValorQueimadoAno },
                        { label: "🏦 Juros da dívida", val: divCustoAno },
                      ].map((item, i) => {
                        const total = funilPerdaAno + turnoverCusto + ceoCustoAno + gargaloPerdaAno + churnPerdaAno + cicloPerdaAno + rampPerdaTotal + pricingPerdaAno + cacValorQueimadoAno + divCustoAno;
                        const pct = total > 0 ? (item.val / total) * 100 : 0;
                        return (
                          <div key={i} style={{ marginBottom: 8 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3, color: COLORS.cream }}>
                              <span>{item.label}</span>
                              <span style={{ color: COLORS.gold, fontWeight: 700 }}>{fmt(item.val)}</span>
                            </div>
                            <div style={{ height: 4, background: COLORS.border, borderRadius: 2, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${pct}%`, background: COLORS.gold, transition: "width 0.3s" }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {(() => {
                      const totalAno = funilPerdaAno + turnoverCusto + ceoCustoAno + gargaloPerdaAno + churnPerdaAno + cicloPerdaAno + rampPerdaTotal + pricingPerdaAno + cacValorQueimadoAno + divCustoAno;
                      const totalMes = totalAno / 12;
                      return (
                        <CalcOutput
                          mes={totalMes}
                          ano={totalAno}
                          labelMes="Vazamento/mês"
                          labelAno="CUSTO DE NÃO FAZER NADA"
                          formula={`Soma de todas as implicações ativas = ${fmt(totalAno)}/ano`}
                          frase={`"Deixa eu fazer um resumo do que ouvi. Juntando tudo que você me contou — o funil furado, o turnover, o seu tempo preso no operacional, os leads que vazam, os juros da dívida — você está perdendo ou pagando ${fmt(totalMes)} POR MÊS. São ${fmt(totalAno)} por ano. [SILÊNCIO 5s] Esse é o CUSTO de não fazer nada. E cada mês que passa é mais ${fmt(totalMes)} que fica pra trás. Há quanto tempo você está pagando essa conta?"`}
                          fmt={fmt}
                          tier={tierOf(totalAno)}
                          copied={copied === "stack"}
                          onCopy={(f) => copyFrase("stack", f)}
                        />
                      );
                    })()}
                  </div>
                )}


                <div style={{ marginTop: 16, padding: 10, background: `${COLORS.warning}10`, border: `1px solid ${COLORS.warning}30`, borderRadius: 8, fontSize: 11, color: COLORS.cream, lineHeight: 1.5 }}>
                  <strong style={{ color: COLORS.warning }}>⚠️ Lembre:</strong> os números são estimativas conservadoras pra criar âncora (Kahneman). Use SEMPRE o silêncio depois de mencionar o número — quem fala primeiro perde.
                </div>
              </div>
            )}

            {tool === "glossary" && (
              <div>
                <input
                  value={glossSearch}
                  onChange={e => setGlossSearch(e.target.value)}
                  placeholder="Buscar termo, metodologia ou definição…"
                  style={{ width: "100%", padding: "10px 14px", background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.cream, fontSize: 13, marginBottom: 14, outline: "none", fontFamily: "'Inter',sans-serif" }}
                />
                <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 10 }}>{filteredGloss.length} de {GLOSSARY_TERMS.length} termos</div>
                <div style={{ display: "grid", gap: 8 }}>
                  {filteredGloss.map((t, i) => (
                    <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${t.cor}40`, borderRadius: 10, padding: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4, gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 700, color: t.cor, fontSize: 14 }}>{t.termo}</span>
                        <span style={{ fontSize: 9, background: `${t.cor}20`, color: t.cor, padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>{t.metodologia}</span>
                      </div>
                      <p style={{ fontSize: 12, color: COLORS.cream, lineHeight: 1.5, marginBottom: 6 }}>{t.def}</p>
                      <div style={{ fontSize: 11, color: COLORS.textSec, fontStyle: "italic" }}>📍 <strong style={{ color: COLORS.gold }}>Quando usar:</strong> {t.quando}</div>
                    </div>
                  ))}
                  {filteredGloss.length === 0 && (
                    <div style={{ textAlign: "center", color: COLORS.dim, padding: 20, fontSize: 12 }}>Nenhum termo encontrado.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION 7: DIRETÓRIO DE CASES
// ═══════════════════════════════════════════════════════════════

const CASE_TIPOS = ["Case de Sucesso", "Podcast", "Depoimento", "Palco G4", "Entrevista", "Webinar", "Live"];
const CASE_FORMATOS = ["Vídeo", "Texto", "Áudio", "PDF", "Imagem", "Misto"];
const CASE_PRODUTOS = ["G4 Traction", "G4 Gestão & Estratégia", "G4 Scale", "G4 Club"];
const CASE_REGIOES = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];
const CASE_ESTADOS = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];
const CASE_SETORES = ["Tecnologia", "Saúde", "Educação", "Varejo", "Indústria", "Serviços", "Agronegócio", "Financeiro", "Construção", "Alimentação", "Logística", "Marketing/Publicidade", "Consultoria", "E-commerce", "Energia", "Telecom", "Imobiliário", "Jurídico", "Moda/Beleza", "Entretenimento", "Outro"];
const CASE_CARGOS = ["CEO / Fundador", "Sócio / Co-fundador", "Presidente", "VP / C-Level", "Diretor", "Gerente", "Coordenador", "Supervisor", "Analista", "Outro"];
const CASE_SUCESSO = ["Aumento de faturamento", "Redução de custo", "Escala de time", "Melhoria de processo", "Expansão geográfica", "Lançamento de produto", "Aumento de conversão", "Redução de churn", "Estruturação comercial", "Cultura organizacional", "Outro"];

const EMPTY_CASE = {
  nome: "", tipo: "Case de Sucesso", produto: "G4 Traction", turma: "", formato: "Vídeo",
  rating: 5, regiao: "Sudeste", estado: "SP", empresa: "", cargo: "CEO / Fundador",
  setor: "Tecnologia", segmento: "", subsegmento: "", linkDivulgacao: "",
  quebraObjecoes: "", sucessoAtingido: "Aumento de faturamento", resumo: "",
  data: new Date().toISOString().slice(0, 10), vendedor: "", sdr: "", tempoSucesso: "",
  produtosConsumidos: [], podeDivulgar: true, linkHubspot: "", linkSalesforce: "",
  bioAluno: "", fotosAluno: "", docsWhatsapp: "", evidencias: "", linkPortalG4: "",
  caseEscrita1: "", caseEscrita2: "", caseEscrita3: "",
  casesEscritas: [], resumos: [], quebrasObjecoes: [], evidenciasLinks: [],
};

function CaseFormField({ label, children, span, labelStyle }) {
  return (
    <div style={{ gridColumn: span ? `span ${span}` : undefined }}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

function CaseStars({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1,2,3,4,5].map(n => (
        <button key={n} onClick={() => onChange && onChange(n)} type="button" style={{ background: "none", border: "none", cursor: onChange ? "pointer" : "default", fontSize: 18, opacity: n <= value ? 1 : 0.2, color: COLORS.gold, padding: 0 }}>★</button>
      ))}
    </div>
  );
}

function CaseYoutubeEmbed({ url }) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  if (!m) return <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: COLORS.info, fontSize: 12, wordBreak: "break-all" }}>{url}</a>;
  const videoId = m[1];
  const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
  return (
    <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" style={{ display: "block", position: "relative", width: "100%", borderRadius: 10, overflow: "hidden", border: `1px solid ${COLORS.border}`, textDecoration: "none" }}>
      <img src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`} alt="YouTube" onError={e => { e.target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`; }}
        style={{ width: "100%", height: 300, objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.4)", transition: "background 0.2s" }}
        onMouseOver={e => e.currentTarget.style.background = "rgba(0,0,0,0.25)"}
        onMouseOut={e => e.currentTarget.style.background = "rgba(0,0,0,0.4)"}>
        <div style={{ width: 68, height: 48, borderRadius: 12, background: "rgba(255,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}>
          <div style={{ width: 0, height: 0, borderLeft: "20px solid white", borderTop: "12px solid transparent", borderBottom: "12px solid transparent", marginLeft: 3 }} />
        </div>
        <span style={{ color: "#fff", fontSize: 14, fontWeight: 700, textShadow: "0 1px 6px rgba(0,0,0,0.8)", letterSpacing: 0.3 }}>Assistir no YouTube</span>
      </div>
    </a>
  );
}

function caseProdutoColor(p) {
  if (p.includes("Traction")) return COLORS.success;
  if (p.includes("Gestão") || p.includes("GE")) return COLORS.info;
  if (p.includes("Scale")) return COLORS.warning;
  if (p.includes("Club")) return "#a78bfa";
  return COLORS.gold;
}

function SectionCases() {
  const [cases, setCases] = useState(() => {
    try { return JSON.parse(localStorage.getItem("g4hub_cases") || "[]"); } catch { return []; }
  });
  const [formOpen, setFormOpen] = useState(false);
  const [detailIdx, setDetailIdx] = useState(null);
  const [editIdx, setEditIdx] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_CASE });
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Filtros
  const [fSetor, setFSetor] = useState("");
  const [fSegmento, setFSegmento] = useState("");
  const [fProduto, setFProduto] = useState("");
  const [fSucesso, setFSucesso] = useState("");
  const [fRegiao, setFRegiao] = useState("");
  const [fTipo, setFTipo] = useState("");
  const [fFormato, setFFormato] = useState("");
  const [fRating, setFRating] = useState("");
  const [fSearch, setFSearch] = useState("");

  const persist = (next) => {
    setCases(next);
    try { localStorage.setItem("g4hub_cases", JSON.stringify(next)); } catch {}
  };

  const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = () => {
    if (!form.nome.trim() || !form.empresa.trim()) return;
    if (editIdx !== null) {
      const next = [...cases];
      next[editIdx] = { ...form, updatedAt: new Date().toISOString() };
      persist(next);
      setEditIdx(null);
    } else {
      persist([...cases, { ...form, id: Date.now(), createdAt: new Date().toISOString() }]);
    }
    setForm({ ...EMPTY_CASE });
    setFormOpen(false);
  };

  const handleEdit = (idx) => {
    setForm({ ...cases[idx] });
    setEditIdx(idx);
    setFormOpen(true);
    setDetailIdx(null);
  };

  const handleDelete = (idx) => {
    persist(cases.filter((_, i) => i !== idx));
    setConfirmDelete(null);
    setDetailIdx(null);
  };

  const filtered = cases.filter(c => {
    if (fSetor && c.setor !== fSetor) return false;
    if (fSegmento && !c.segmento.toLowerCase().includes(fSegmento.toLowerCase())) return false;
    if (fProduto && c.produto !== fProduto) return false;
    if (fSucesso && c.sucessoAtingido !== fSucesso) return false;
    if (fRegiao && c.regiao !== fRegiao) return false;
    if (fTipo && c.tipo !== fTipo) return false;
    if (fFormato && c.formato !== fFormato) return false;
    if (fRating && c.rating !== Number(fRating)) return false;
    if (fSearch) {
      const q = fSearch.toLowerCase();
      if (!(c.nome.toLowerCase().includes(q) || c.empresa.toLowerCase().includes(q) || c.resumo.toLowerCase().includes(q) || c.sdr.toLowerCase().includes(q) || c.vendedor.toLowerCase().includes(q))) return false;
    }
    return true;
  });

  const activeFilters = [fSetor, fSegmento, fProduto, fSucesso, fRegiao, fTipo, fFormato, fRating, fSearch].filter(Boolean).length;

  const inputStyle = { width: "100%", padding: "8px 10px", background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.cream, fontSize: 13, outline: "none", fontFamily: "'Inter',sans-serif" };
  const selectStyle = { ...inputStyle, appearance: "none", WebkitAppearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23a0a8b4'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center", paddingRight: 28 };
  const labelStyle = { fontSize: 10, color: COLORS.textSec, display: "block", marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 };
  const textareaStyle = { ...inputStyle, minHeight: 80, resize: "vertical", lineHeight: 1.5 };


  return (
    <>
      <div className="fade-in">
      <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 24, color: COLORS.cream, marginBottom: 8 }}>
        📋 Diretório de Cases
      </h2>
      <p style={{ fontSize: 13, color: COLORS.textSec, marginBottom: 20, lineHeight: 1.6 }}>
        Banco centralizado de provas sociais do G4 Business. Cadastre cases de sucesso, depoimentos, podcasts e evidências para usar durante calls de venda. {cases.length > 0 && <span style={{ color: COLORS.gold, fontWeight: 700 }}>{cases.length} case{cases.length !== 1 ? "s" : ""} cadastrado{cases.length !== 1 ? "s" : ""}</span>}
      </p>

      {/* BARRA DE AÇÕES */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={() => { setForm({ ...EMPTY_CASE }); setEditIdx(null); setFormOpen(true); }}
          style={{ padding: "10px 20px", background: COLORS.gold, color: COLORS.bg, border: "none", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          + Adicionar Case
        </button>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input value={fSearch} onChange={e => setFSearch(e.target.value)} placeholder="Buscar por nome, empresa, SDR, vendedor…"
            style={{ ...inputStyle, width: "100%" }} />
        </div>
        {activeFilters > 0 && (
          <button onClick={() => { setFSetor(""); setFSegmento(""); setFProduto(""); setFSucesso(""); setFRegiao(""); setFTipo(""); setFFormato(""); setFRating(""); setFSearch(""); }}
            style={{ padding: "8px 14px", background: `${COLORS.error}15`, color: COLORS.error, border: `1px solid ${COLORS.error}40`, borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
            ✕ Limpar {activeFilters} filtro{activeFilters > 1 ? "s" : ""}
          </button>
        )}
      </div>

      {/* FILTROS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8, marginBottom: 20 }}>
        {[
          { label: "Produto", val: fProduto, set: setFProduto, opts: CASE_PRODUTOS },
          { label: "Tipo", val: fTipo, set: setFTipo, opts: CASE_TIPOS },
          { label: "Formato", val: fFormato, set: setFFormato, opts: CASE_FORMATOS },
          { label: "Setor", val: fSetor, set: setFSetor, opts: CASE_SETORES },
          { label: "Sucesso", val: fSucesso, set: setFSucesso, opts: CASE_SUCESSO },
          { label: "Região", val: fRegiao, set: setFRegiao, opts: CASE_REGIOES },
          { label: "Rating", val: fRating, set: setFRating, opts: ["1","2","3","4","5"] },
        ].map((f, i) => (
          <div key={i}>
            <label style={{ fontSize: 9, color: COLORS.dim, display: "block", marginBottom: 2 }}>{f.label}</label>
            <select value={f.val} onChange={e => f.set(e.target.value)} style={{ ...selectStyle, fontSize: 11, padding: "6px 8px" }}>
              <option value="">Todos</option>
              {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        ))}
      </div>

      {/* CONTAGEM */}
      <div style={{ fontSize: 11, color: COLORS.textSec, marginBottom: 12 }}>
        {filtered.length === cases.length ? `${cases.length} case${cases.length !== 1 ? "s" : ""}` : `${filtered.length} de ${cases.length} cases`}
      </div>

      {/* GRID DE CASES */}
      {filtered.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
          {filtered.map((c, i) => {
            const realIdx = cases.indexOf(c);
            return (
              <div key={c.id || i} onClick={() => setDetailIdx(realIdx)}
                style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, cursor: "pointer", transition: "border-color 0.2s, transform 0.2s" }}
                onMouseOver={e => { e.currentTarget.style.borderColor = COLORS.gold + "80"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.transform = "none"; }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.cream, wordBreak: "break-word" }}>{c.nome}</div>
                    <div style={{ fontSize: 11, color: COLORS.textSec, wordBreak: "break-word" }}>{c.cargo} · {c.empresa}</div>
                  </div>
                  <div style={{ flexShrink: 0 }}><CaseStars value={c.rating} /></div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: `${caseProdutoColor(c.produto)}20`, color: caseProdutoColor(c.produto), border: `1px solid ${caseProdutoColor(c.produto)}30` }}>{c.produto}</span>
                  <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 4, background: `${COLORS.info}15`, color: COLORS.info }}>{c.tipo}</span>
                  <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 4, background: `${COLORS.warning}15`, color: COLORS.warning }}>{c.formato}</span>
                  {c.podeDivulgar && <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 4, background: `${COLORS.success}15`, color: COLORS.success }}>Divulgável</span>}
                </div>
                {c.resumo && <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.5, marginBottom: 6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.resumo}</p>}
                <div style={{ fontSize: 10, color: COLORS.dim, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span>{c.setor}</span>
                  <span>·</span>
                  <span>{c.regiao} — {c.estado}</span>
                  {c.sucessoAtingido && <><span>·</span><span style={{ color: COLORS.success }}>{c.sucessoAtingido}</span></>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "60px 20px", color: COLORS.dim }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <div style={{ fontSize: 14, marginBottom: 6 }}>{cases.length === 0 ? "Nenhum case cadastrado ainda" : "Nenhum case corresponde aos filtros"}</div>
          <div style={{ fontSize: 12 }}>{cases.length === 0 ? "Clique em '+ Adicionar Case' para começar" : "Tente ajustar os filtros acima"}</div>
        </div>
      )}

      </div>{/* end fade-in */}

      {/* TELA INTEIRA: DETALHE DO CASE — fora do fade-in p/ position:fixed funcionar */}
      {detailIdx !== null && cases[detailIdx] && (() => {
        const c = cases[detailIdx];
        const pColor = caseProdutoColor(c.produto);
        const allEvidencias = [
          ...(c.linkHubspot ? [{ label: "HubSpot", url: c.linkHubspot, cor: "#ff7a59", icon: "🔶" }] : []),
          ...(c.linkSalesforce ? [{ label: "Salesforce", url: c.linkSalesforce, cor: "#00a1e0", icon: "☁️" }] : []),
          ...(c.linkPortalG4 ? [{ label: "Portal G4", url: c.linkPortalG4, cor: COLORS.gold, icon: "🏢" }] : []),
          ...(c.fotosAluno ? [{ label: "Fotos do Aluno", url: c.fotosAluno, cor: COLORS.info, icon: "📷" }] : []),
          ...(c.docsWhatsapp ? [{ label: "Docs WhatsApp", url: c.docsWhatsapp, cor: COLORS.success, icon: "💬" }] : []),
          ...(c.evidencias ? [{ label: "Evidências", url: c.evidencias, cor: COLORS.warning, icon: "📎" }] : []),
          ...((c.evidenciasLinks || []).filter(e => e.url).map(e => ({ label: e.label || "Link", url: e.url, cor: COLORS.info, icon: "🔗" }))),
        ];
        const allCasesEscritas = [
          ...(c.caseEscrita1 ? [{ label: "Case 1", text: c.caseEscrita1 }] : []),
          ...(c.caseEscrita2 ? [{ label: "Case 2", text: c.caseEscrita2 }] : []),
          ...(c.caseEscrita3 ? [{ label: "Case 3", text: c.caseEscrita3 }] : []),
          ...((c.casesEscritas || []).filter(Boolean).map((t, i) => ({ label: `Case ${3 + i + 1}`, text: t }))),
        ];
        return (
          <div style={{ position: "fixed", inset: 0, background: COLORS.bg, zIndex: 9999, overflowY: "auto" }}>
            <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px" }}>

              {/* Top bar fixa */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0", borderBottom: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
                <button onClick={() => { setDetailIdx(null); setConfirmDelete(null); }}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: COLORS.bgCard, color: COLORS.cream, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  ← Voltar aos Cases
                </button>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => handleEdit(detailIdx)} style={{ padding: "8px 16px", background: `${COLORS.info}15`, color: COLORS.info, border: `1px solid ${COLORS.info}40`, borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>✏️ Editar</button>
                  {confirmDelete === detailIdx ? (
                    <button onClick={() => handleDelete(detailIdx)} style={{ padding: "8px 16px", background: COLORS.error, color: COLORS.cream, border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Confirmar exclusão</button>
                  ) : (
                    <button onClick={() => setConfirmDelete(detailIdx)} style={{ padding: "8px 16px", background: `${COLORS.error}15`, color: COLORS.error, border: `1px solid ${COLORS.error}40`, borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>🗑️ Excluir</button>
                  )}
                </div>
              </div>

              {/* Hero header */}
              <div style={{ background: `linear-gradient(135deg, ${pColor}12 0%, ${COLORS.bgCard} 100%)`, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: "28px 32px", marginBottom: 24 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 6, background: `${pColor}25`, color: pColor, border: `1px solid ${pColor}40`, letterSpacing: 0.5 }}>{c.produto}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, background: `${COLORS.info}15`, color: COLORS.info }}>{c.tipo}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, background: `${COLORS.warning}15`, color: COLORS.warning }}>{c.formato}</span>
                  {c.podeDivulgar && <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, background: `${COLORS.success}15`, color: COLORS.success }}>✓ Divulgável</span>}
                </div>
                <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 28, color: COLORS.cream, marginBottom: 8, lineHeight: 1.3 }}>{c.nome}</h2>
                <div style={{ fontSize: 15, color: COLORS.textSec, marginBottom: 10 }}>
                  {c.cargo && <span style={{ fontWeight: 600, color: COLORS.cream }}>{c.cargo}</span>}
                  {c.cargo && c.empresa && <span> · </span>}
                  {c.empresa && <span>{c.empresa}</span>}
                  {(c.cargo || c.empresa) && c.setor && <span> · </span>}
                  {c.setor && <span>{c.setor}</span>}
                </div>
                <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                  {c.rating > 0 && <CaseStars value={c.rating} />}
                  {(c.regiao || c.estado) && <span style={{ fontSize: 12, color: COLORS.dim }}>📍 {[c.regiao, c.estado].filter(Boolean).join(" — ")}</span>}
                  {c.data && <span style={{ fontSize: 12, color: COLORS.dim }}>📅 {c.data}</span>}
                  {c.turma && <span style={{ fontSize: 12, color: COLORS.dim }}>🎓 {c.turma}</span>}
                </div>
              </div>

              {/* Body */}
              <div style={{ display: "grid", gap: 24, paddingBottom: 60 }}>

                {/* Métricas rápidas no topo */}
                {(c.sucessoAtingido || c.tempoSucesso || c.segmento) && (
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {c.sucessoAtingido && (
                      <div style={{ flex: 1, minWidth: 140, background: `${COLORS.success}10`, border: `1px solid ${COLORS.success}25`, borderRadius: 10, padding: "12px 16px", textAlign: "center" }}>
                        <div style={{ fontSize: 9, color: COLORS.success, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Sucesso</div>
                        <div style={{ fontSize: 14, color: COLORS.success, fontWeight: 700 }}>{c.sucessoAtingido}</div>
                      </div>
                    )}
                    {c.tempoSucesso && (
                      <div style={{ flex: 1, minWidth: 140, background: `${COLORS.info}10`, border: `1px solid ${COLORS.info}25`, borderRadius: 10, padding: "12px 16px", textAlign: "center" }}>
                        <div style={{ fontSize: 9, color: COLORS.info, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Tempo p/ Sucesso</div>
                        <div style={{ fontSize: 14, color: COLORS.info, fontWeight: 700 }}>{c.tempoSucesso}</div>
                      </div>
                    )}
                    {c.segmento && (
                      <div style={{ flex: 1, minWidth: 140, background: `${COLORS.gold}10`, border: `1px solid ${COLORS.gold}25`, borderRadius: 10, padding: "12px 16px", textAlign: "center" }}>
                        <div style={{ fontSize: 9, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Segmento</div>
                        <div style={{ fontSize: 13, color: COLORS.gold, fontWeight: 600 }}>{c.segmento}{c.subsegmento ? ` · ${c.subsegmento}` : ""}</div>
                      </div>
                    )}
                  </div>
                )}

                {/* Vídeo embed */}
                {c.linkDivulgacao && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>📺 Mídia</div>
                    <CaseYoutubeEmbed url={c.linkDivulgacao} />
                  </div>
                )}

                {/* Resumo */}
                {c.resumo && (
                  <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
                    <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>📝 Resumo do Case</div>
                    <p style={{ fontSize: 14, color: COLORS.cream, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{c.resumo}</p>
                  </div>
                )}

                {/* Cases escritas */}
                {allCasesEscritas.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>✍️ Cases Escritas</div>
                    <div style={{ display: "grid", gap: 10 }}>
                      {allCasesEscritas.map((x, i) => (
                        <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "14px 18px" }}>
                          <div style={{ fontSize: 10, color: COLORS.info, fontWeight: 700, marginBottom: 6 }}>{x.label}</div>
                          <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{x.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quebra de objeções */}
                {c.quebraObjecoes && (
                  <div style={{ background: `${COLORS.error}06`, border: `1px solid ${COLORS.error}20`, borderRadius: 12, padding: 20 }}>
                    <div style={{ fontSize: 11, color: COLORS.error, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>🛡️ Quebras de Objeções</div>
                    <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{c.quebraObjecoes}</p>
                  </div>
                )}

                {/* Bio */}
                {c.bioAluno && (
                  <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
                    <div style={{ fontSize: 11, color: COLORS.info, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>👤 Bio do Aluno</div>
                    <p style={{ fontSize: 13, color: COLORS.cream, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{c.bioAluno}</p>
                  </div>
                )}

                {/* Info grid compacto */}
                {(() => {
                  const items = [
                    { label: "SDR", val: c.sdr, icon: "📞" },
                    { label: "Vendedor", val: c.vendedor, icon: "🤝" },
                    { label: "Produtos Consumidos", val: Array.isArray(c.produtosConsumidos) ? c.produtosConsumidos.join(", ") : c.produtosConsumidos, icon: "📦" },
                  ].filter(x => x.val);
                  return items.length > 0 ? (
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(items.length, 3)}, 1fr)`, gap: 10 }}>
                      {items.map((x, i) => (
                        <div key={i} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 14px" }}>
                          <div style={{ fontSize: 9, color: COLORS.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{x.icon} {x.label}</div>
                          <div style={{ fontSize: 13, color: COLORS.cream, fontWeight: 600 }}>{x.val}</div>
                        </div>
                      ))}
                    </div>
                  ) : null;
                })()}

                {/* Links */}
                {allEvidencias.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🔗 Links & Evidências</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {allEvidencias.map((x, i) => (
                        <a key={i} href={x.url} target="_blank" rel="noopener noreferrer"
                          style={{ display: "flex", alignItems: "center", gap: 8, background: `${x.cor}08`, border: `1px solid ${x.cor}25`, borderRadius: 8, padding: "10px 14px", fontSize: 12, color: x.cor, fontWeight: 600, textDecoration: "none", transition: "background 0.2s" }}
                          onMouseOver={e => e.currentTarget.style.background = `${x.cor}18`}
                          onMouseOut={e => e.currentTarget.style.background = `${x.cor}08`}>
                          <span>{x.icon}</span>
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.label}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: FORMULÁRIO */}
      {formOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "flex-start", justifyContent: "center", zIndex: 9999, padding: 16, overflowY: "auto" }}
          onMouseDown={e => { if (e.target === e.currentTarget) { setFormOpen(false); setEditIdx(null); } }}>
          <div style={{ background: COLORS.bg, border: `1px solid ${COLORS.gold}30`, borderRadius: 16, width: "100%", maxWidth: 900, margin: "40px 0", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, color: COLORS.cream }}>{editIdx !== null ? "✏️ Editar Case" : "📋 Novo Case"}</h3>
              <button onClick={() => { setFormOpen(false); setEditIdx(null); }} style={{ background: "none", border: "none", color: COLORS.textSec, fontSize: 20, cursor: "pointer", padding: "4px 8px" }}>×</button>
            </div>
            <div style={{ padding: "20px 24px", maxHeight: "70vh", overflowY: "auto" }}>

              {/* Seção: Identificação */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Identificação</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
                <CaseFormField labelStyle={labelStyle} label="Nome do aluno *"><input value={form.nome} onChange={e => setField("nome", e.target.value)} style={inputStyle} placeholder="Ex: João Silva" /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Empresa *"><input value={form.empresa} onChange={e => setField("empresa", e.target.value)} style={inputStyle} placeholder="Ex: TechCorp" /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Cargo"><select value={form.cargo} onChange={e => setField("cargo", e.target.value)} style={selectStyle}>{CASE_CARGOS.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Setor"><select value={form.setor} onChange={e => setField("setor", e.target.value)} style={selectStyle}>{CASE_SETORES.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Segmento"><input value={form.segmento} onChange={e => setField("segmento", e.target.value)} style={inputStyle} placeholder="Ex: SaaS B2B" /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Subsegmento"><input value={form.subsegmento} onChange={e => setField("subsegmento", e.target.value)} style={inputStyle} placeholder="Ex: Automação de Marketing" /></CaseFormField>
              </div>

              {/* Seção: Localização */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Localização</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                <CaseFormField labelStyle={labelStyle} label="Região"><select value={form.regiao} onChange={e => setField("regiao", e.target.value)} style={selectStyle}>{CASE_REGIOES.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Estado"><select value={form.estado} onChange={e => setField("estado", e.target.value)} style={selectStyle}>{CASE_ESTADOS.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
              </div>

              {/* Seção: Prova Social */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Prova Social</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
                <CaseFormField labelStyle={labelStyle} label="Tipo de prova social"><select value={form.tipo} onChange={e => setField("tipo", e.target.value)} style={selectStyle}>{CASE_TIPOS.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Formato"><select value={form.formato} onChange={e => setField("formato", e.target.value)} style={selectStyle}>{CASE_FORMATOS.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Produto G4"><select value={form.produto} onChange={e => setField("produto", e.target.value)} style={selectStyle}>{CASE_PRODUTOS.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Turma"><input value={form.turma} onChange={e => setField("turma", e.target.value)} style={inputStyle} placeholder="Ex: T15" /></CaseFormField>
              </div>

              {/* Seção: Avaliação */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Avaliação & Resultados</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
                <CaseFormField labelStyle={labelStyle} label="Rating">
                  <div style={{ ...inputStyle, display: "flex", alignItems: "center" }}>
                    <CaseStars value={form.rating} onChange={n => setField("rating", n)} />
                  </div>
                </CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Sucesso atingido"><select value={form.sucessoAtingido} onChange={e => setField("sucessoAtingido", e.target.value)} style={selectStyle}>{CASE_SUCESSO.map(o => <option key={o} value={o}>{o}</option>)}</select></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Tempo p/ sucesso"><input value={form.tempoSucesso} onChange={e => setField("tempoSucesso", e.target.value)} style={inputStyle} placeholder="Ex: 3 meses" /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Data"><input type="date" value={form.data} onChange={e => setField("data", e.target.value)} style={inputStyle} /></CaseFormField>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                <CaseFormField labelStyle={labelStyle} label="Resumo do case" span={2}><textarea value={form.resumo} onChange={e => setField("resumo", e.target.value)} style={textareaStyle} placeholder="Descreva o resultado atingido pelo aluno..." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Quebras de objeções"><textarea value={form.quebraObjecoes} onChange={e => setField("quebraObjecoes", e.target.value)} style={{ ...textareaStyle, minHeight: 60 }} placeholder="Objeções contornadas neste case..." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Bio do aluno"><textarea value={form.bioAluno} onChange={e => setField("bioAluno", e.target.value)} style={{ ...textareaStyle, minHeight: 60 }} placeholder="Background profissional do aluno..." /></CaseFormField>
              </div>

              {/* Seção: Cases Escritas — dinâmico */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Cases Escritas</div>
                <button onClick={() => setField("casesEscritas", [...(form.casesEscritas || []), ""])} type="button"
                  style={{ padding: "4px 12px", fontSize: 10, fontWeight: 700, background: `${COLORS.gold}15`, color: COLORS.gold, border: `1px solid ${COLORS.gold}40`, borderRadius: 6, cursor: "pointer" }}>+ Adicionar case escrita</button>
              </div>
              <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
                {/* Legacy fields */}
                {(form.caseEscrita1 !== undefined || !(form.casesEscritas || []).length) && (
                  <CaseFormField labelStyle={labelStyle} label="Case escrita 1"><textarea value={form.caseEscrita1 || ""} onChange={e => setField("caseEscrita1", e.target.value)} style={textareaStyle} placeholder="Primeira versão da case escrita..." /></CaseFormField>
                )}
                {form.caseEscrita2 !== undefined && form.caseEscrita2 !== "" && (
                  <CaseFormField labelStyle={labelStyle} label="Case escrita 2"><textarea value={form.caseEscrita2} onChange={e => setField("caseEscrita2", e.target.value)} style={textareaStyle} placeholder="Segunda versão..." /></CaseFormField>
                )}
                {form.caseEscrita3 !== undefined && form.caseEscrita3 !== "" && (
                  <CaseFormField labelStyle={labelStyle} label="Case escrita 3"><textarea value={form.caseEscrita3} onChange={e => setField("caseEscrita3", e.target.value)} style={textareaStyle} placeholder="Terceira versão..." /></CaseFormField>
                )}
                {/* Dynamic fields */}
                {(form.casesEscritas || []).map((ce, i) => (
                  <div key={"ce" + i} style={{ position: "relative" }}>
                    <CaseFormField labelStyle={labelStyle} label={`Case escrita ${3 + i + 1}`}>
                      <textarea value={ce} onChange={e => { const arr = [...(form.casesEscritas || [])]; arr[i] = e.target.value; setField("casesEscritas", arr); }} style={textareaStyle} placeholder="Escreva a case aqui..." />
                    </CaseFormField>
                    <button onClick={() => { const arr = [...(form.casesEscritas || [])]; arr.splice(i, 1); setField("casesEscritas", arr); }} type="button"
                      style={{ position: "absolute", top: 0, right: 0, background: `${COLORS.error}15`, color: COLORS.error, border: `1px solid ${COLORS.error}30`, borderRadius: 4, fontSize: 10, padding: "2px 6px", cursor: "pointer" }}>✗</button>
                  </div>
                ))}
              </div>

              {/* Seção: Time Comercial */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Time Comercial</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                <CaseFormField labelStyle={labelStyle} label="SDR"><input value={form.sdr} onChange={e => setField("sdr", e.target.value)} style={inputStyle} placeholder="Nome do SDR" /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Vendedor"><input value={form.vendedor} onChange={e => setField("vendedor", e.target.value)} style={inputStyle} placeholder="Nome do vendedor" /></CaseFormField>
              </div>

              {/* Seção: Produtos consumidos */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Produtos Consumidos</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                {CASE_PRODUTOS.map(p => {
                  const active = Array.isArray(form.produtosConsumidos) && form.produtosConsumidos.includes(p);
                  return (
                    <button key={p} onClick={() => {
                      const prev = Array.isArray(form.produtosConsumidos) ? form.produtosConsumidos : [];
                      setField("produtosConsumidos", active ? prev.filter(x => x !== p) : [...prev, p]);
                    }}
                      style={{ padding: "6px 14px", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer", border: `1px solid ${caseProdutoColor(p)}${active ? "" : "40"}`, background: active ? `${caseProdutoColor(p)}20` : "transparent", color: active ? caseProdutoColor(p) : COLORS.textSec }}>
                      {active ? "✓ " : ""}{p}
                    </button>
                  );
                })}
              </div>

              {/* Seção: Links */}
              <div style={{ fontSize: 11, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Links & Evidências</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <CaseFormField labelStyle={labelStyle} label="Link para divulgação (YouTube, etc.)"><input value={form.linkDivulgacao} onChange={e => setField("linkDivulgacao", e.target.value)} style={inputStyle} placeholder="https://youtube.com/..." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Link do post no Portal G4"><input value={form.linkPortalG4} onChange={e => setField("linkPortalG4", e.target.value)} style={inputStyle} placeholder="https://portalg4.com/..." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Link HubSpot"><input value={form.linkHubspot} onChange={e => setField("linkHubspot", e.target.value)} style={inputStyle} placeholder="https://app.hubspot.com/..." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Link Salesforce"><input value={form.linkSalesforce} onChange={e => setField("linkSalesforce", e.target.value)} style={inputStyle} placeholder="https://login.salesforce.com/..." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Fotos do aluno (link)"><input value={form.fotosAluno} onChange={e => setField("fotosAluno", e.target.value)} style={inputStyle} placeholder="Link do Google Drive, etc." /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Docs WhatsApp (link)"><input value={form.docsWhatsapp} onChange={e => setField("docsWhatsapp", e.target.value)} style={inputStyle} placeholder="Link dos prints/docs" /></CaseFormField>
                <CaseFormField labelStyle={labelStyle} label="Evidências (link)" span={2}><input value={form.evidencias} onChange={e => setField("evidencias", e.target.value)} style={inputStyle} placeholder="Links de evidências adicionais" /></CaseFormField>
              </div>
              {/* Evidências dinâmicas */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, marginTop: 6 }}>
                <div style={{ fontSize: 10, color: COLORS.textSec, fontWeight: 600 }}>Links de evidência adicionais</div>
                <button onClick={() => setField("evidenciasLinks", [...(form.evidenciasLinks || []), { label: "", url: "" }])} type="button"
                  style={{ padding: "4px 12px", fontSize: 10, fontWeight: 700, background: `${COLORS.gold}15`, color: COLORS.gold, border: `1px solid ${COLORS.gold}40`, borderRadius: 6, cursor: "pointer" }}>+ Adicionar link</button>
              </div>
              {(form.evidenciasLinks || []).length > 0 && (
                <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
                  {(form.evidenciasLinks || []).map((ev, i) => (
                    <div key={"ev" + i} style={{ display: "grid", gridTemplateColumns: "1fr 2fr auto", gap: 8, alignItems: "end" }}>
                      <CaseFormField labelStyle={labelStyle} label={`Nome ${i + 1}`}><input value={ev.label} onChange={e => { const arr = [...(form.evidenciasLinks || [])]; arr[i] = { ...arr[i], label: e.target.value }; setField("evidenciasLinks", arr); }} style={inputStyle} placeholder="Ex: Contrato assinado" /></CaseFormField>
                      <CaseFormField labelStyle={labelStyle} label={`URL ${i + 1}`}><input value={ev.url} onChange={e => { const arr = [...(form.evidenciasLinks || [])]; arr[i] = { ...arr[i], url: e.target.value }; setField("evidenciasLinks", arr); }} style={inputStyle} placeholder="https://..." /></CaseFormField>
                      <button onClick={() => { const arr = [...(form.evidenciasLinks || [])]; arr.splice(i, 1); setField("evidenciasLinks", arr); }} type="button"
                        style={{ padding: "8px 10px", background: `${COLORS.error}15`, color: COLORS.error, border: `1px solid ${COLORS.error}30`, borderRadius: 6, fontSize: 11, cursor: "pointer", marginBottom: 0 }}>✗</button>
                    </div>
                  ))}
                </div>
              )}

              {/* Seção: Divulgação */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, marginBottom: 20 }}>
                <button onClick={() => setField("podeDivulgar", !form.podeDivulgar)}
                  style={{ width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer", background: form.podeDivulgar ? COLORS.success : COLORS.border, position: "relative", transition: "background 0.2s" }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: form.podeDivulgar ? 23 : 3, transition: "left 0.2s" }} />
                </button>
                <span style={{ fontSize: 12, color: COLORS.cream }}>Pode divulgar publicamente</span>
              </div>

              {/* Submit */}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${COLORS.border}` }}>
                <button onClick={() => { setFormOpen(false); setEditIdx(null); }}
                  style={{ padding: "10px 20px", background: COLORS.bgCard, color: COLORS.textSec, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 13, cursor: "pointer" }}>Cancelar</button>
                <button onClick={handleSubmit}
                  style={{ padding: "10px 24px", background: COLORS.gold, color: COLORS.bg, border: "none", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: form.nome.trim() && form.empresa.trim() ? 1 : 0.5 }}>
                  {editIdx !== null ? "Salvar Alterações" : "Cadastrar Case"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function CalcInput({ label, value, onChange }) {
  return (
    <div>
      <label style={{ fontSize: 10, color: COLORS.textSec, display: "block", marginBottom: 4 }}>{label}</label>
      <input type="number" value={value} onChange={e => onChange(Number(e.target.value) || 0)}
        style={{ width: "100%", padding: "8px 10px", background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.cream, fontSize: 13, outline: "none", fontFamily: "'Inter',sans-serif" }} />
    </div>
  );
}

function CalcOutput({ mes, ano, formula, frase, labelMes, labelAno, fmt, tier, copied, onCopy }) {
  return (
    <div>
      {tier && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, padding: "8px 12px", background: `${tier.cor}15`, border: `1px solid ${tier.cor}50`, borderRadius: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: tier.cor, letterSpacing: 0.5 }}>{tier.tier}</span>
          <span style={{ fontSize: 11, color: COLORS.cream, fontStyle: "italic" }}>{tier.msg}</span>
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <div style={{ background: `${COLORS.error}15`, border: `1px solid ${COLORS.error}40`, borderRadius: 10, padding: 14, textAlign: "center" }}>
          <div style={{ fontSize: 10, color: COLORS.error, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{labelMes || "Por mês"}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.error, fontFamily: "'Libre Baskerville',serif", marginTop: 4 }}>{fmt(mes)}</div>
        </div>
        <div style={{ background: `${COLORS.gold}15`, border: `1px solid ${COLORS.gold}40`, borderRadius: 10, padding: 14, textAlign: "center" }}>
          <div style={{ fontSize: 10, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{labelAno || "Por ano"}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.gold, fontFamily: "'Libre Baskerville',serif", marginTop: 4 }}>{fmt(ano)}</div>
        </div>
      </div>
      <div style={{ background: COLORS.bgCard, borderRadius: 6, padding: "8px 12px", fontSize: 11, color: COLORS.textSec, fontFamily: "monospace", marginBottom: 10 }}>{formula}</div>
      <div style={{ background: `${COLORS.success}10`, border: `1px solid ${COLORS.success}40`, borderRadius: 10, padding: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8 }}>
          <div style={{ fontSize: 10, color: COLORS.success, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>💬 Frase pronta pra call</div>
          {onCopy && (
            <button onClick={() => onCopy(frase.replace(/^"|"$/g, ""))}
              style={{ background: copied ? COLORS.success : "transparent", color: copied ? COLORS.bg : COLORS.success, border: `1px solid ${COLORS.success}60`, borderRadius: 6, padding: "4px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>
              {copied ? "✓ COPIADO" : "📋 COPIAR"}
            </button>
          )}
        </div>
        <div style={{ fontSize: 12, color: COLORS.cream, fontStyle: "italic", lineHeight: 1.6 }}>{frase}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// LOGIN MODULE — Acesso Restrito · G4 Sales Mastery Hub
// Base de usuários autorizados (teste). A edição refinada será feita
// posteriormente no módulo designer.
// ═══════════════════════════════════════════════════════════════

const AUTHORIZED_USERS = [
  {
    email: "samuel.regente@g4educacao.com",
    password: "g4.teste",
    nome: "Samuel Regente",
    iniciais: "SR",
    cargo: "G4 Educação",
  },
];

const LOGIN_APHORISMS = [
  { quote: "Quem pergunta, comanda. Quem afirma, perde.", author: "Framework TRIADE" },
  { quote: "Não existe 'não' — existe 'ainda não entendi o suficiente'.", author: "Chris Voss · FBI" },
  { quote: "O lead tem que pensar que a ideia foi dele.", author: "Sócrates · Maiêutica" },
  { quote: "Dor quantificada vende. Dor genérica morre no follow-up.", author: "Jeb Blount · Fanatical Prospecting" },
  { quote: "O silêncio depois da pergunta é o trabalho mais difícil da venda.", author: "SPIN · Neil Rackham" },
  { quote: "Framing não é manipular — é iluminar o ângulo certo.", author: "Oren Klaff · Pitch Anything" },
];

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [aphorismIdx, setAphorismIdx] = useState(0);
  const emailRef = useRef(null);
  const mountedRef = useRef(true);
  const submitTimerRef = useRef(null);
  const exitTimerRef = useRef(null);

  useEffect(() => {
    if (emailRef.current) emailRef.current.focus();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAphorismIdx((i) => (i + 1) % LOGIN_APHORISMS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Evita setState após unmount quando o login simulado (420ms) resolve
  // depois do componente ter sido desmontado (ex: usuário refresha durante
  // a autenticação). Também cancela timers pendentes no unmount.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (isSubmitting || exiting) return;
    setError("");
    setIsSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();
    const match = AUTHORIZED_USERS.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    submitTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      if (match) {
        // Sucesso: dispara fadeOut do LoginScreen antes de chamar onLogin →
        // transição visual suave para a HubIntroSequence (que começa em fundo
        // escuro com partículas se materializando, criando ponte natural).
        setExiting(true);
        exitTimerRef.current = setTimeout(() => {
          if (!mountedRef.current) return;
          onLogin({ email: match.email, nome: match.nome, iniciais: match.iniciais, cargo: match.cargo });
        }, 380);
      } else {
        setError("Credenciais inválidas. Verifique email e senha.");
        setIsSubmitting(false);
      }
    }, 420);
  };

  const C = COLORS_DARK;
  const goldRgb = "196,162,101";
  const aphorism = LOGIN_APHORISMS[aphorismIdx];

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      color: C.cream,
      fontFamily: "'Inter',system-ui,sans-serif",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px 20px",
      // FadeOut suave ao logar com sucesso → ponte para a HubIntroSequence
      opacity: exiting ? 0 : 1,
      transform: exiting ? "scale(0.985)" : "scale(1)",
      filter: exiting ? "blur(4px)" : "blur(0)",
      transition: "opacity 0.36s ease-out, transform 0.36s ease-out, filter 0.36s ease-out",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: rgba(${goldRgb},0.3); }

        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes loginFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes loginOrbDrift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -30px) scale(1.05); }
          66% { transform: translate(-30px, 25px) scale(0.97); }
        }
        @keyframes loginOrbDriftAlt {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-50px, 40px) scale(1.08); }
        }
        @keyframes loginShimmer {
          0% { background-position: -200% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes loginPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(${goldRgb}, 0.25), 0 0 28px 0 rgba(${goldRgb}, 0.18); }
          50% { box-shadow: 0 0 0 10px rgba(${goldRgb}, 0), 0 0 40px 6px rgba(${goldRgb}, 0.32); }
        }
        @keyframes loginShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        @keyframes loginAphorism {
          0% { opacity: 0; transform: translateY(8px); }
          12% { opacity: 1; transform: translateY(0); }
          88% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-8px); }
        }
        @keyframes loginCursorPulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }

        .login-stagger-1 { animation: loginFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both; }
        .login-stagger-2 { animation: loginFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.18s both; }
        .login-stagger-3 { animation: loginFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.32s both; }
        .login-stagger-4 { animation: loginFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.46s both; }
        .login-stagger-5 { animation: loginFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.60s both; }
        .login-stagger-6 { animation: loginFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.74s both; }
        .login-stagger-7 { animation: loginFadeIn 1.2s ease-out 0.9s both; }

        .login-card { animation: loginFadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .login-card.login-error { animation: loginShake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97); }

        .login-monogram { animation: loginPulse 3.2s ease-in-out infinite; }
        .login-monogram::before {
          content: "";
          position: absolute; inset: -2px;
          border-radius: 20px;
          background: linear-gradient(110deg,
            transparent 0%, transparent 35%,
            rgba(240, 235, 227, 0.35) 48%,
            rgba(240, 235, 227, 0.15) 55%,
            transparent 70%, transparent 100%);
          background-size: 200% 100%;
          animation: loginShimmer 3.8s linear infinite;
          pointer-events: none;
          mix-blend-mode: overlay;
        }

        .login-input {
          width: 100%;
          background: rgba(15, 31, 53, 0.55);
          border: 1px solid rgba(${goldRgb}, 0.22);
          border-radius: 10px;
          padding: 14px 16px 14px 46px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          color: ${C.cream};
          outline: none;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          letter-spacing: 0.3px;
        }
        .login-input::placeholder { color: rgba(160, 168, 180, 0.55); letter-spacing: 0.2px; }
        .login-input:hover { border-color: rgba(${goldRgb}, 0.4); background: rgba(15, 31, 53, 0.7); }
        .login-input:focus {
          border-color: rgba(${goldRgb}, 0.7);
          background: rgba(15, 31, 53, 0.85);
          box-shadow: 0 0 0 3px rgba(${goldRgb}, 0.12), 0 6px 18px -8px rgba(0,0,0,0.4);
        }

        .login-submit {
          width: 100%;
          padding: 15px 18px;
          border: none;
          border-radius: 10px;
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 2.2px;
          text-transform: uppercase;
          cursor: pointer;
          color: #0f1f35;
          background: linear-gradient(135deg, #d4b275 0%, #c4a265 45%, #a88650 100%);
          background-size: 180% 180%;
          background-position: 0% 50%;
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 8px 22px -10px rgba(${goldRgb}, 0.6),
                      inset 0 1px 0 0 rgba(255, 255, 255, 0.25);
          position: relative;
          overflow: hidden;
        }
        .login-submit:hover:not(:disabled) {
          background-position: 100% 50%;
          transform: translateY(-2px);
          box-shadow: 0 14px 32px -10px rgba(${goldRgb}, 0.85),
                      inset 0 1px 0 0 rgba(255, 255, 255, 0.35);
        }
        .login-submit:active:not(:disabled) { transform: translateY(0); }
        .login-submit:disabled { opacity: 0.7; cursor: wait; }

        .login-link {
          background: transparent;
          border: none;
          color: rgba(160, 168, 180, 0.75);
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          letter-spacing: 0.4px;
          cursor: pointer;
          transition: color 0.2s;
          padding: 4px 0;
        }
        .login-link:hover { color: ${C.gold}; }

        .login-eye {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: rgba(160, 168, 180, 0.65);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }
        .login-eye:hover { color: ${C.gold}; }

        .login-aphorism-key {
          animation: loginAphorism 6s ease-in-out both;
        }

        @media (max-width: 520px) {
          .login-card-inner { padding: 32px 22px !important; }
          .login-title { font-size: 22px !important; }
          .login-footer-brand { flex-direction: column !important; gap: 10px !important; }
        }
      `}</style>

      {/* AMBIENT BACKGROUND: grid + orbs + gradient mesh */}
      <div aria-hidden="true" style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: `radial-gradient(ellipse at 20% 0%, rgba(${goldRgb}, 0.12) 0%, transparent 55%),
                     radial-gradient(ellipse at 80% 100%, rgba(96, 165, 250, 0.08) 0%, transparent 50%),
                     radial-gradient(circle at 50% 50%, rgba(26, 45, 71, 0.4) 0%, ${C.bg} 85%)`,
      }} />

      {/* Grid overlay — masked radial so it fades at edges */}
      <div aria-hidden="true" style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: `linear-gradient(rgba(${goldRgb}, 0.035) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(${goldRgb}, 0.035) 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        maskImage: "radial-gradient(ellipse at center, rgba(0,0,0,0.9) 0%, transparent 70%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, rgba(0,0,0,0.9) 0%, transparent 70%)",
      }} />

      {/* Floating orbs */}
      <div aria-hidden="true" style={{
        position: "absolute", top: "8%", left: "-6%",
        width: 420, height: 420, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${goldRgb}, 0.22) 0%, transparent 68%)`,
        filter: "blur(30px)", pointerEvents: "none",
        animation: "loginOrbDrift 22s ease-in-out infinite",
      }} />
      <div aria-hidden="true" style={{
        position: "absolute", bottom: "-10%", right: "-8%",
        width: 520, height: 520, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(96, 165, 250, 0.14) 0%, transparent 68%)`,
        filter: "blur(40px)", pointerEvents: "none",
        animation: "loginOrbDriftAlt 28s ease-in-out infinite",
      }} />

      {/* Top-left wordmark */}
      <div className="login-stagger-1" style={{
        position: "absolute", top: 28, left: 32,
        display: "flex", alignItems: "center", gap: 10, zIndex: 3,
      }}>
        <span style={{
          fontFamily: "'Libre Baskerville', serif", fontSize: 22, fontWeight: 700,
          color: C.gold, letterSpacing: "-0.5px",
        }}>G4</span>
        <span style={{
          width: 1, height: 16, background: `rgba(${goldRgb}, 0.35)`,
        }} />
        <span style={{
          fontSize: 11, fontWeight: 500, letterSpacing: 3,
          textTransform: "uppercase", color: "rgba(240, 235, 227, 0.55)",
        }}>Sales Mastery</span>
      </div>

      {/* Top-right meta */}
      <div className="login-stagger-1" style={{
        position: "absolute", top: 28, right: 32,
        display: "flex", alignItems: "center", gap: 12, zIndex: 3,
      }}>
        <span style={{
          width: 6, height: 6, borderRadius: "50%", background: C.success,
          boxShadow: `0 0 10px ${C.success}`,
          animation: "loginCursorPulse 2.2s ease-in-out infinite",
        }} />
        <span style={{
          fontSize: 10, fontWeight: 600, letterSpacing: 2,
          textTransform: "uppercase", color: "rgba(240, 235, 227, 0.5)",
        }}>Sistema online</span>
      </div>

      {/* CARD */}
      <div className={`login-card ${error ? "login-error" : ""}`} style={{
        position: "relative", zIndex: 2,
        width: "100%", maxWidth: 460,
      }}>
        <div className="login-card-inner" style={{
          background: `linear-gradient(155deg, rgba(26, 45, 71, 0.85) 0%, rgba(15, 31, 53, 0.75) 100%)`,
          border: `1px solid rgba(${goldRgb}, 0.28)`,
          borderRadius: 22,
          padding: "44px 40px 36px",
          backdropFilter: "blur(24px) saturate(140%)",
          WebkitBackdropFilter: "blur(24px) saturate(140%)",
          boxShadow: `0 40px 90px -30px rgba(0, 0, 0, 0.6),
                      0 0 0 1px rgba(${goldRgb}, 0.06),
                      inset 0 1px 0 0 rgba(240, 235, 227, 0.05)`,
        }}>
          {/* Decorative corner ornaments */}
          <span aria-hidden="true" style={{
            position: "absolute", top: 14, left: 14,
            width: 22, height: 22,
            borderTop: `1px solid rgba(${goldRgb}, 0.5)`,
            borderLeft: `1px solid rgba(${goldRgb}, 0.5)`,
            borderTopLeftRadius: 12,
          }} />
          <span aria-hidden="true" style={{
            position: "absolute", top: 14, right: 14,
            width: 22, height: 22,
            borderTop: `1px solid rgba(${goldRgb}, 0.5)`,
            borderRight: `1px solid rgba(${goldRgb}, 0.5)`,
            borderTopRightRadius: 12,
          }} />
          <span aria-hidden="true" style={{
            position: "absolute", bottom: 14, left: 14,
            width: 22, height: 22,
            borderBottom: `1px solid rgba(${goldRgb}, 0.5)`,
            borderLeft: `1px solid rgba(${goldRgb}, 0.5)`,
            borderBottomLeftRadius: 12,
          }} />
          <span aria-hidden="true" style={{
            position: "absolute", bottom: 14, right: 14,
            width: 22, height: 22,
            borderBottom: `1px solid rgba(${goldRgb}, 0.5)`,
            borderRight: `1px solid rgba(${goldRgb}, 0.5)`,
            borderBottomRightRadius: 12,
          }} />

          {/* MONOGRAM */}
          <div className="login-stagger-1" style={{
            display: "flex", justifyContent: "center", marginBottom: 24,
          }}>
            <div className="login-monogram" style={{
              position: "relative",
              width: 76, height: 76, borderRadius: 18,
              background: `linear-gradient(135deg, #d4b275 0%, #c4a265 50%, #9a7b3f 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Libre Baskerville', serif",
              fontSize: 36, fontWeight: 700, color: C.bg,
              letterSpacing: "-1.5px",
              border: `1px solid rgba(${goldRgb}, 0.5)`,
              overflow: "hidden",
            }}>
              <span style={{ position: "relative", zIndex: 2 }}>G4</span>
            </div>
          </div>

          {/* TAG */}
          <div className="login-stagger-2" style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: 10, marginBottom: 14,
          }}>
            <span style={{ height: 1, width: 32, background: `linear-gradient(90deg, transparent, rgba(${goldRgb}, 0.5))` }} />
            <span style={{
              fontSize: 10, fontWeight: 700, letterSpacing: 3.5,
              textTransform: "uppercase", color: C.gold,
            }}>Acesso Restrito</span>
            <span style={{ height: 1, width: 32, background: `linear-gradient(90deg, rgba(${goldRgb}, 0.5), transparent)` }} />
          </div>

          {/* TITLE */}
          <h1 className="login-title login-stagger-3" style={{
            fontFamily: "'Libre Baskerville', serif",
            fontSize: 28, fontWeight: 700,
            textAlign: "center", color: C.cream,
            lineHeight: 1.2, marginBottom: 8,
            letterSpacing: "-0.4px",
          }}>
            Sales Mastery <span style={{ color: C.gold, fontStyle: "italic" }}>Hub</span>
          </h1>

          {/* SUBTITLE */}
          <p className="login-stagger-3" style={{
            fontSize: 13, color: "rgba(240, 235, 227, 0.6)",
            textAlign: "center", marginBottom: 32,
            lineHeight: 1.6, fontWeight: 400,
          }}>
            Entre para acessar o framework completo do SDR de elite.
          </p>

          {/* FORM */}
          <form onSubmit={handleSubmit}>
            {/* EMAIL */}
            <div className="login-stagger-4" style={{ marginBottom: 14, position: "relative" }}>
              <label htmlFor="login-email" style={{
                display: "block", fontSize: 10, fontWeight: 700,
                letterSpacing: 2, textTransform: "uppercase",
                color: "rgba(240, 235, 227, 0.5)", marginBottom: 8,
                paddingLeft: 2,
              }}>Email corporativo</label>
              <div style={{ position: "relative" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(160,168,180,0.6)" strokeWidth="1.8" aria-hidden="true" style={{
                  position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <input
                  id="login-email"
                  ref={emailRef}
                  type="email"
                  className="login-input"
                  placeholder="voce@g4educacao.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }}
                  autoComplete="email"
                  required
                  aria-invalid={!!error}
                  aria-describedby={error ? "login-error" : undefined}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="login-stagger-5" style={{ marginBottom: 10, position: "relative" }}>
              <label htmlFor="login-password" style={{
                display: "block", fontSize: 10, fontWeight: 700,
                letterSpacing: 2, textTransform: "uppercase",
                color: "rgba(240, 235, 227, 0.5)", marginBottom: 8,
                paddingLeft: 2,
              }}>Senha</label>
              <div style={{ position: "relative" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(160,168,180,0.6)" strokeWidth="1.8" aria-hidden="true" style={{
                  position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="login-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (error) setError(""); }}
                  autoComplete="current-password"
                  required
                  aria-invalid={!!error}
                  aria-describedby={error ? "login-error" : undefined}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword((s) => !s)}
                  title={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div id="login-error" role="alert" aria-live="assertive" style={{
                marginTop: 8, marginBottom: 4,
                padding: "10px 14px",
                background: `${C.error}15`,
                border: `1px solid ${C.error}40`,
                borderRadius: 8,
                fontSize: 12,
                color: C.error,
                display: "flex", alignItems: "center", gap: 10,
                animation: "loginFadeIn 0.25s ease-out both",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span style={{ fontWeight: 500 }}>{error}</span>
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="login-submit login-stagger-6"
              disabled={isSubmitting}
              style={{ marginTop: 22 }}
            >
              {isSubmitting ? "Autenticando..." : "Entrar no Hub"}
            </button>
          </form>

          {/* DIVIDER + HINT */}
          <div className="login-stagger-7" style={{
            marginTop: 26, paddingTop: 20,
            borderTop: `1px solid rgba(${goldRgb}, 0.12)`,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 12, flexWrap: "wrap",
          }}>
            <span style={{
              fontSize: 10, fontWeight: 600, letterSpacing: 1.5,
              textTransform: "uppercase",
              color: "rgba(240, 235, 227, 0.35)",
            }}>v1.0 · Ambiente de teste</span>
            <span style={{
              fontSize: 11, color: "rgba(160, 168, 180, 0.65)",
            }}>Protegido por criptografia local</span>
          </div>
        </div>

        {/* APHORISM ROTATOR */}
        <div className="login-stagger-7" style={{
          marginTop: 28, textAlign: "center",
          minHeight: 52,
          padding: "0 12px",
        }}>
          <div key={aphorismIdx} className="login-aphorism-key">
            <p style={{
              fontFamily: "'Libre Baskerville', serif",
              fontSize: 14, fontStyle: "italic",
              color: "rgba(240, 235, 227, 0.72)",
              lineHeight: 1.55, marginBottom: 6,
            }}>"{aphorism.quote}"</p>
            <p style={{
              fontSize: 10, fontWeight: 600, letterSpacing: 2,
              textTransform: "uppercase",
              color: C.gold,
              opacity: 0.75,
            }}>— {aphorism.author}</p>
          </div>
        </div>
      </div>

      {/* FOOTER BAR */}
      <div className="login-stagger-7 login-footer-brand" style={{
        position: "absolute", bottom: 24, left: 0, right: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        gap: 20,
        fontSize: 10, fontWeight: 600, letterSpacing: 2,
        textTransform: "uppercase",
        color: "rgba(240, 235, 227, 0.3)",
        zIndex: 3,
      }}>
        <span>G4 Educação</span>
        <span style={{ width: 3, height: 3, borderRadius: "50%", background: `rgba(${goldRgb}, 0.4)` }} />
        <span>Framework TRIADE</span>
        <span style={{ width: 3, height: 3, borderRadius: "50%", background: `rgba(${goldRgb}, 0.4)` }} />
        <span>{new Date().getFullYear()}</span>
      </div>
    </div>
  );
}

// ═══ HUB INTRO SEQUENCE — cinematic 30s pós-login (FAROL DOS VENDEDORES) ═══
// Animação conceitual: o G4 é uma esfera anilar com bússola e Cruz da
// Ordem de Cristo dos tempos modernos — o farol dos vendedores brasileiros.
// Reestruturada em 9 ATOS SEQUENCIAIS — cada frame com palco LIMPO,
// zero sobreposição. Buffers de 200ms entre cada elemento para evitar
// crossfade visual. Inspirado em abertura cinematográfica de filme A24.
//
// PONTO CENTRAL: TRIADE (framework) + SPICED (método principal) — os
// dois acrônimos que estruturam a metodologia G4. Cada um ocupa seu
// próprio frame em escala MASSIVA (font ~64px), centralizados, como
// títulos de capítulo. Bússola dim como background no frame final.
//
// Storyboard (20s, 6 atos):
//
// ATO I — DESPERTAR (0–2.5s)
//   0.0–1.5s · Atmosfera + partículas + grid
//
// ATO II — A BÚSSOLA SE FORMA (2.5–7s)
//   1.0–2.5s · Anel externo desenha clockwise
//   2.0–2.8s · Anel interno + 12 ticks
//   2.5–4.0s · 4 braços cardinais com stagger
//   3.5–4.6s · 4 braços ordinais com stagger
//   4.6–5.6s · Calibração rotational
//   5.6–6.6s · Hub central + letras G4 pequenas
//   6.5–7.3s · Sparkles cintilam nas 4 pontas cardinais
//
// ATO III — O ARSENAL (7–10s)
//   6.0–7.5s · Lighthouse beam fadeIn + spin
//   6.0–8.0s · Ghost G4 massivo transparente sobreposto
//   7.5–9.0s · 8 metodologias materializam nas pontas
//   9.0–10.0s · Hold — frame contemplativo da constelação
//
// [TRANSIÇÃO 9.7–10.5s] Compass + ghost + methods + beam fadeOut
//
// ATO IV — TRIADE (10.5–13s)
//   10.5–12.0s · Letras T·R·I·A·D·E MASSIVAS stagger reveal
//   12.0–12.5s · Underline draws + glow pulse
//   12.5–13.0s · Hold + fadeOut
//
// ATO V — SPICED (13–16s)
//   13.0–14.5s · Letras S·P·I·C·E·D MASSIVAS stagger reveal
//   14.5–15.0s · Underline + glow
//   15.0–16.0s · Hold + fadeOut
//
// [TRANSIÇÃO 16–16.5s] Bússola RETORNA dim como background (scale 0.7,
// opacity 0.4) — wordmark domina
//
// ATO VI — A MARCA (16.5–20s)
//   16.5–17.8s · Wordmark "Sales Mastery Hub" stagger
//   17.5–18.3s · Tagline
//   17.8–19.0s · Greeting "Bem-vindo, [Nome]"
//   19.0–20.0s · Curtain fadeIn → onComplete
//
// CRIATIVIDADE ADICIONADA:
// - Slow camera zoom (transform: scale 1.00→1.03 ao longo dos 20s)
// - Letras dos acrônimos com glint (brilho) ao aparecer
// - Letras MASSIVAS (clamp 48px–88px) para presença cinematográfica
// - Bússola reaparece dim no frame final, não suma totalmente
// - Cada ato tem palco limpo — zero sobreposição visual
//
// Performance: animations CSS (animation-delay), não setTimeout. Skippable
// (clique no botão Pular ou tecla ESC). Respeita prefers-reduced-motion.
function HubIntroSequence({ user, onComplete }) {
  const [skipped, setSkipped] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    let reduceMotion = false;
    try {
      reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {}
    if (reduceMotion) {
      // Pula direto para o hub se o usuário tem reduced-motion
      onComplete();
      return;
    }
    const t = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, 30000);
    return () => { clearTimeout(t); };
  }, [onComplete]);

  const skip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setSkipped(true);
    setTimeout(onComplete, 280);
  };

  const C = COLORS_DARK;
  const goldRgb = "196,162,101";
  const firstName = (user?.nome || "").split(" ")[0] || "";

  // 8 metodologias alinhadas com os 8 braços da bússola — cada uma aparece
  // na PONTA de um braço, conectando símbolo a arsenal. Ângulos em graus
  // a partir do Norte (12h), sentido horário. ATO IV do cinematic 30s.
  const directions = [
    { name: "SPIN",       angle: -90,  delay: 11.00 }, // N
    { name: "Voss",       angle: -45,  delay: 11.18 }, // NE
    { name: "Cialdini",   angle: 0,    delay: 11.36 }, // E
    { name: "Klaff",      angle: 45,   delay: 11.54 }, // SE
    { name: "Blount",     angle: 90,   delay: 11.72 }, // S
    { name: "StoryBrand", angle: 135,  delay: 11.90 }, // SW
    { name: "Kahneman",   angle: 180,  delay: 12.08 }, // W
    { name: "Sócrates",   angle: -135, delay: 12.26 }, // NW
  ];

  // ESC pula a intro
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") skip(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 999,
      background: C.bg,
      color: C.cream,
      overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter', system-ui, sans-serif",
      opacity: skipped ? 0 : 1,
      transition: "opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1)",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Inter:wght@400;500;600;700&display=swap');

        @keyframes g4iFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes g4iFadeOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes g4iFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes g4iLineDraw { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes g4iParticleDrift {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(18px, -14px, 0); }
        }

        /* Anel externo da bússola desenha em sentido horário */
        @keyframes g4iCircleDraw {
          from { stroke-dashoffset: 628; }
          to { stroke-dashoffset: 0; }
        }
        /* Cada braço da bússola: nasce do centro com scale + opacity */
        @keyframes g4iArmIn {
          0% { opacity: 0; transform: scale(0.15); }
          60% { opacity: 1; }
          100% { opacity: 1; transform: scale(1); }
        }
        /* "Calibração": bússola oscila e estabiliza no Norte */
        @keyframes g4iCompassCalibrate {
          0%   { transform: rotate(-14deg); }
          35%  { transform: rotate(8deg); }
          65%  { transform: rotate(-3deg); }
          85%  { transform: rotate(1deg); }
          100% { transform: rotate(0deg); }
        }
        /* Pulso do glow ao redor do medalhão */
        @keyframes g4iMedallionPulse {
          0%, 100% { filter: drop-shadow(0 0 18px rgba(${goldRgb}, 0.35)); }
          50% { filter: drop-shadow(0 0 42px rgba(${goldRgb}, 0.7)); }
        }

        /* COMPASS LIFECYCLE 30s — fade in (0.9–2.4s) → hold full por
           ~12s → frame exit (15–16s) → hidden durante TRIADE/SPICED/
           POETIC (16–27s) → retorna ELEVADA dim como assinatura no
           ATO da MARCA → hold → final fade com curtain.
           Percentagens calibradas para timeline 30s linear. */
        @keyframes g4iCompassLifecycle {
          0%   { opacity: 0; transform: translateY(0) scale(1); }
          3%   { opacity: 0; transform: translateY(0) scale(1); }     /* 0.9s */
          8%   { opacity: 1; transform: translateY(0) scale(1); }     /* 2.4s */
          50%  { opacity: 1; transform: translateY(0) scale(1); }     /* 15s — hold full */
          53%  { opacity: 0; transform: translateY(0) scale(0.92); }  /* 15.9s — exit */
          87%  { opacity: 0; transform: translateY(-10vh) scale(0.62); } /* 26.1s — hidden */
          90%  { opacity: 0.4; transform: translateY(-10vh) scale(0.62); } /* 27s — return dim */
          97%  { opacity: 0.4; transform: translateY(-10vh) scale(0.62); } /* 29.1s — hold dim */
          100% { opacity: 0; transform: translateY(-10vh) scale(0.62); }   /* 30s — final */
        }

        /* Letras G4 no centro emergem com brilho */
        @keyframes g4iCenterLetters {
          0% { opacity: 0; transform: scale(0.4); filter: blur(6px); }
          100% { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        /* Metodologia aparece na ponta do braço */
        @keyframes g4iMethodIn {
          0% { opacity: 0; transform: rotate(var(--ang)) translateX(120px) rotate(calc(-1 * var(--ang))) scale(0.6); }
          100% { opacity: 1; transform: rotate(var(--ang)) translateX(158px) rotate(calc(-1 * var(--ang))) scale(1); }
        }
        @keyframes g4iLetterIn {
          0% { opacity: 0; transform: translateY(18px); filter: blur(6px); }
          60% { filter: blur(0); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes g4iSkipPulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        /* G4 massivo transparente — watermark sobre a bússola */
        @keyframes g4iGhostFadeIn {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.85); letter-spacing: 0; }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1); letter-spacing: -0.05em; }
        }
        @keyframes g4iGhostBreath {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        /* Lighthouse beam — feixe cônico que gira ao redor do medalhão */
        @keyframes g4iBeamSpin {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        /* BEAM LIFECYCLE 30s — fadeIn 9s (30%) → hold 9–15s → frame exit
           15s → hidden 16–27s → return dim 27.6s → final fade 29.4–30s */
        @keyframes g4iBeamLifecycle {
          0%, 30% { opacity: 0; }       /* 0–9s */
          35%     { opacity: 1; }       /* 10.5s — full */
          50%     { opacity: 1; }       /* 15s — hold */
          53%     { opacity: 0; }       /* 15.9s — exit */
          87%     { opacity: 0; }       /* 26.1s — hidden */
          92%     { opacity: 0.5; }     /* 27.6s — return dim */
          98%     { opacity: 0.5; }     /* 29.4s — hold */
          100%    { opacity: 0; }       /* 30s — final */
        }

        /* Sparkle (cintilação) nas pontas dos braços cardinais */
        @keyframes g4iSparkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          40%, 60% { opacity: 1; transform: scale(1.4); }
        }

        /* ESFERA ANILADA — rotação lenta dos anéis tiltados (counter-spin)
           e do grupo de dots orbitais. Criam ilusão de movimento 3D ao redor
           do medalhão. */
        @keyframes g4iOrbRingSpinA {
          0%   { transform: rotate(-22deg); }
          100% { transform: rotate(338deg); }
        }
        @keyframes g4iOrbRingSpinB {
          0%   { transform: rotate(28deg); }
          100% { transform: rotate(-332deg); }
        }
        @keyframes g4iOrbDotsSpin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* TRIADE / SPICED letras MASSIVAS — entrada com glint (brilho)
           cinematográfico: blur+brightness 2x decai pra normal */
        @keyframes g4iAcronymLetterMassiveIn {
          0%   { opacity: 0; transform: translateY(28px) scale(0.55); filter: blur(14px) brightness(2.2); }
          50%  { filter: blur(2px) brightness(1.8); }
          80%  { filter: blur(0) brightness(1.2); opacity: 1; }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0) brightness(1); }
        }
        @keyframes g4iAcronymGlowPulse {
          0%, 100% { text-shadow: 0 0 16px rgba(${goldRgb}, 0.35), 0 2px 8px rgba(0,0,0,0.4); }
          50%      { text-shadow: 0 0 32px rgba(${goldRgb}, 0.85), 0 2px 8px rgba(0,0,0,0.4); }
        }
        @keyframes g4iAcronymUnderlineDraw {
          0% { transform: scaleX(0); opacity: 0; }
          100% { transform: scaleX(1); opacity: 1; }
        }

        .g4i-atmosphere {
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse at 22% 28%, rgba(${goldRgb}, 0.16) 0%, transparent 48%),
            radial-gradient(ellipse at 78% 72%, rgba(96, 165, 250, 0.09) 0%, transparent 52%),
            radial-gradient(circle at 50% 50%, rgba(${goldRgb}, 0.04) 0%, transparent 60%);
          opacity: 0;
          animation: g4iFadeIn 1.2s ease-out 0s both;
        }
        .g4i-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(${goldRgb}, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(${goldRgb}, 0.05) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, transparent 70%);
          -webkit-mask-image: radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, transparent 70%);
          opacity: 0;
          animation: g4iFadeIn 1.4s ease-out 0.3s both;
        }
        .g4i-particle {
          position: absolute;
          width: 3px; height: 3px;
          border-radius: 50%;
          background: ${C.gold};
          box-shadow: 0 0 8px ${C.gold};
          opacity: 0;
        }

        /* Lighthouse beam — lifecycle managed via g4iBeamLifecycle (20s linear),
           rotação separada via g4iBeamSpin (loop). */
        .g4i-beam {
          position: absolute;
          top: 50%; left: 50%;
          width: 700px; height: 700px;
          border-radius: 50%;
          background: conic-gradient(from 0deg,
            transparent 0deg,
            transparent 12deg,
            rgba(${goldRgb}, 0.14) 28deg,
            rgba(${goldRgb}, 0.06) 42deg,
            transparent 60deg,
            transparent 360deg);
          transform: translate(-50%, -50%) rotate(0deg);
          opacity: 0;
          mask-image: radial-gradient(circle, transparent 18%, black 30%, black 65%, transparent 80%);
          -webkit-mask-image: radial-gradient(circle, transparent 18%, black 30%, black 65%, transparent 80%);
          pointer-events: none;
          z-index: 1;
          animation:
            g4iBeamLifecycle 20s linear 0s forwards,
            g4iBeamSpin 9s linear 6.0s infinite;
        }

        /* G4 MASSIVO transparente — watermark sobre a bússola.
           Frame exit: fadeOut sincronizado com fim do ATO III (9.7s). */
        .g4i-ghost-g4 {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          font-family: 'Libre Baskerville', serif;
          font-size: clamp(220px, 32vw, 480px);
          font-weight: 700;
          letter-spacing: -0.05em;
          line-height: 1;
          background: linear-gradient(135deg,
            rgba(230, 200, 148, 0.22) 0%,
            rgba(196, 162, 101, 0.14) 45%,
            rgba(154, 123, 63, 0.06) 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          pointer-events: none;
          user-select: none;
          z-index: 4;
          opacity: 0;
          mix-blend-mode: screen;
          animation:
            g4iGhostFadeIn 2.0s cubic-bezier(0.16, 1, 0.3, 1) 9.0s both,
            g4iGhostBreath 4s ease-in-out 11.0s infinite,
            g4iFadeOut 0.9s ease-in 14.6s both;
        }

        .g4i-stage {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        /* COMPASS WRAP — lifecycle completo via g4iCompassLifecycle (20s).
           Calibração rotational é feita no SVG interno para não conflitar
           com o transform: scale() do wrapper. */
        .g4i-compass-wrap {
          position: relative;
          width: 240px; height: 240px;
          opacity: 0;
          animation: g4iCompassLifecycle 20s linear 0s both;
          will-change: transform, opacity;
          z-index: 3;
        }
        .g4i-compass-svg {
          width: 100%; height: 100%;
          animation:
            g4iCompassCalibrate 1.0s cubic-bezier(0.4, 0, 0.2, 1) 4.6s both,
            g4iMedallionPulse 3s ease-in-out 5.6s infinite;
        }

        /* Anel externo: stroke-dasharray draws em ~1.5s */
        .g4i-outer-ring {
          stroke-dasharray: 628;
          stroke-dashoffset: 628;
          animation: g4iCircleDraw 1.5s cubic-bezier(0.4, 0, 0.2, 1) 1.0s forwards;
        }
        .g4i-inner-ring { opacity: 0; animation: g4iFadeIn 0.7s ease-out 2.0s forwards; }
        .g4i-tick { opacity: 0; animation: g4iFadeIn 0.5s ease-out var(--td, 2.2s) forwards; }

        /* ESFERA ANILADA — anéis tiltados rotacionam em direções opostas
           (counter-spin) gerando paralaxe orbital. Aparecem após o anel
           externo da bússola estar desenhado e os braços materializados. */
        .g4i-orb-ring {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
        }
        .g4i-orb-ring-a {
          animation:
            g4iFadeIn 1.2s ease-out 7.0s forwards,
            g4iOrbRingSpinA 38s linear 7.0s infinite,
            g4iFadeOut 0.7s ease-out 14.6s forwards;
        }
        .g4i-orb-ring-b {
          animation:
            g4iFadeIn 1.2s ease-out 7.4s forwards,
            g4iOrbRingSpinB 46s linear 7.4s infinite,
            g4iFadeOut 0.7s ease-out 14.6s forwards;
        }
        .g4i-orb-orbit {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
          animation:
            g4iFadeIn 1.0s ease-out 7.8s forwards,
            g4iOrbDotsSpin 22s linear 7.8s infinite,
            g4iFadeOut 0.7s ease-out 14.6s forwards;
        }

        /* Braços cardinais e ordinais — cada um com seu animation-delay */
        .g4i-arm {
          opacity: 0;
          transform-origin: 0 0;
          transform-box: fill-box;
        }
        .g4i-arm-cardinal { animation: g4iArmIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) var(--d, 2.5s) both; }
        .g4i-arm-ordinal { animation: g4iArmIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) var(--d, 3.5s) both; }
        .g4i-hub-outer { opacity: 0; animation: g4iFadeIn 0.5s ease-out 5.6s forwards; }
        .g4i-hub-inner { opacity: 0; animation: g4iFadeIn 0.5s ease-out 5.9s forwards; }

        /* CRUZ DA ORDEM DE CRISTO — overlay sobre o hub central. Aparece
           depois das letras G4 (~8.5s), some no frame transition (14.6s).
           Símbolo histórico do navegador português integrado ao G4. */
        .g4i-christ-cross {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
          animation:
            g4iFadeIn 0.8s ease-out 8.5s both,
            g4iFadeOut 0.7s ease-out 14.6s both;
        }

        /* Letras G4 no centro — sobrepostas ao hub central da bússola */
        .g4i-center-letters {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          font-family: 'Libre Baskerville', serif;
          font-size: 18px;
          font-weight: 700;
          color: ${C.gold};
          letter-spacing: -0.5px;
          opacity: 0;
          z-index: 5;
          animation: g4iCenterLetters 0.7s cubic-bezier(0.16, 1, 0.3, 1) 6.2s both;
          pointer-events: none;
          text-shadow: 0 1px 2px rgba(0,0,0,0.4);
        }

        /* Sparkles nas pontas dos 4 braços cardinais — fade out junto com
           a bússola no frame transition (9.7s). */
        .g4i-sparkle-wrap {
          position: absolute;
          width: 0; height: 0;
          pointer-events: none;
        }
        .g4i-sparkle {
          position: absolute;
          top: 0; left: 0;
          width: 8px; height: 8px;
          margin-top: -4px; margin-left: -4px;
          background: radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(${goldRgb}, 0.7) 40%, transparent 70%);
          border-radius: 50%;
          box-shadow: 0 0 12px rgba(255,255,255,0.6), 0 0 24px rgba(${goldRgb}, 0.5);
          opacity: 0;
          animation:
            g4iSparkle 2.4s ease-in-out infinite,
            g4iFadeOut 0.6s ease-out 14.6s both;
        }

        /* Container das metodologias na borda da bússola */
        .g4i-method-orbit {
          position: absolute;
          top: 50%; left: 50%;
          width: 0; height: 0;
          z-index: 4;
        }
        .g4i-method {
          --ang: 0deg;
          position: absolute;
          top: 0; left: 0;
          padding: 6px 11px;
          border-radius: 999px;
          background: rgba(26, 45, 71, 0.92);
          border: 1px solid rgba(${goldRgb}, 0.4);
          color: ${C.gold};
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          white-space: nowrap;
          backdrop-filter: blur(8px);
          opacity: 0;
          transform-origin: 0 0;
          animation:
            g4iMethodIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) var(--d, 11.0s) both,
            g4iFadeOut 0.8s ease-out 14.5s both;
          box-shadow: 0 4px 14px -2px rgba(0,0,0,0.35);
        }

        /* Acrônimos TRIADE e SPICED — ATOS IV e V do cinematic.
           Position absolute CENTERED — palco limpo, sem competir com a
           bússola (que fadeOut em 9.7s). Letras MASSIVAS para presença
           cinematográfica. */
        .g4i-acronym-block {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 8;
          width: min(90vw, 760px);
          padding-inline: 24px;
          box-sizing: border-box;
          text-align: center;
        }
        .g4i-acronym-block.g4i-triade-block {
          animation:
            g4iFadeIn 0.5s ease-out 16.0s both,
            g4iFadeOut 0.6s ease-out 18.8s both;
        }
        .g4i-acronym-block.g4i-spiced-block {
          animation:
            g4iFadeIn 0.5s ease-out 19.6s both,
            g4iFadeOut 0.6s ease-out 22.4s both;
        }
        .g4i-acronym-eyebrow {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 6px;
          text-transform: uppercase;
          color: ${C.gold};
          opacity: 0.85;
          margin-bottom: 22px;
        }
        .g4i-acronym {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: 'Libre Baskerville', serif;
          flex-wrap: wrap;
          row-gap: 6px;
          max-width: 100%;
        }
        .g4i-acronym-letter {
          display: inline-block;
          font-size: clamp(40px, 7.5vw, 76px);
          font-weight: 700;
          letter-spacing: 1px;
          color: ${C.cream};
          opacity: 0;
          padding: 0 6px;
          animation:
            g4iAcronymLetterMassiveIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) both,
            g4iAcronymGlowPulse 3.5s ease-in-out infinite;
        }
        .g4i-triade-block .g4i-acronym-letter { color: ${C.gold}; }
        .g4i-acronym-sep {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: ${C.gold};
          opacity: 0.6;
          flex-shrink: 0;
        }
        .g4i-acronym-underline {
          height: 2px;
          margin-top: 22px;
          background: linear-gradient(90deg, transparent, ${C.gold}, transparent);
          transform: scaleX(0);
          opacity: 0;
        }
        .g4i-triade-block .g4i-acronym-underline {
          width: clamp(240px, 50vw, 480px);
          animation: g4iAcronymUnderlineDraw 0.8s cubic-bezier(0.16, 1, 0.3, 1) 17.5s both;
        }
        .g4i-spiced-block .g4i-acronym-underline {
          width: clamp(260px, 55vw, 520px);
          animation: g4iAcronymUnderlineDraw 0.8s cubic-bezier(0.16, 1, 0.3, 1) 21.1s both;
        }

        /* Linha poética italic — "A bússola de quem quer mais"
           Position absolute centered (mesmo lugar dos acrônimos).
           Aparece 15.5s após SPICED, antes do wordmark. */
        .g4i-poetic {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          font-family: 'Libre Baskerville', serif;
          font-size: clamp(18px, 2.4vw, 26px);
          font-style: italic;
          font-weight: 400;
          color: rgba(240, 235, 227, 0.92);
          letter-spacing: 0.5px;
          text-align: center;
          opacity: 0;
          z-index: 8;
          width: min(90vw, 720px);
          padding-inline: 24px;
          box-sizing: border-box;
          animation:
            g4iFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) 23.0s both,
            g4iFadeOut 0.5s ease-out 24.7s both;
        }

        /* BRAND CLUSTER — wordmark + ornament + tagline agrupados num
           único container flex-column. Garante alinhamento consistente
           entre os elementos em qualquer viewport (sem offsets em pixels
           hardcoded que ficam tortos quando o wordmark muda de tamanho). */
        .g4i-brand-cluster {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
          z-index: 8;
          width: min(90vw, 760px);
          padding-inline: 24px;
          box-sizing: border-box;
          text-align: center;
        }

        /* Linha ornamental dourada — entre wordmark e tagline */
        .g4i-ornament {
          width: 100px; height: 1px;
          background: linear-gradient(90deg, transparent, ${C.gold}, transparent);
          transform: scaleX(0);
          opacity: 0;
          animation:
            g4iAcronymUnderlineDraw 0.6s cubic-bezier(0.16, 1, 0.3, 1) 26.0s both,
            g4iFadeOut 0.4s ease-out 29.4s both;
        }

        /* Wordmark "Sales Mastery Hub" — ATO VI palco principal. */
        .g4i-wordmark {
          font-family: 'Libre Baskerville', serif;
          font-size: clamp(32px, 5vw, 52px);
          font-weight: 700;
          letter-spacing: -0.5px;
          line-height: 1.15;
          color: ${C.cream};
          display: flex;
          gap: 0;
          flex-wrap: wrap;
          justify-content: center;
        }
        .g4i-letter {
          display: inline-block;
          opacity: 0;
          animation: g4iLetterIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .g4i-word { display: inline-flex; margin: 0 0.18em; }
        .g4i-italic { font-style: italic; color: ${C.gold}; }

        /* Tagline — flex item dentro do cluster, sem nowrap (handle wrap em mobile) */
        .g4i-tagline {
          font-size: 12px;
          letter-spacing: 3.5px;
          text-transform: uppercase;
          color: rgba(240, 235, 227, 0.62);
          font-weight: 500;
          text-align: center;
          line-height: 1.5;
          opacity: 0;
          animation: g4iFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) 26.4s both;
        }

        /* Saudação personalizada — offset fixo abaixo do wordmark cluster
           (~110px below center). Consistente entre viewports diferentes,
           sem disparidade de espaçamento causada por bottom: 12vh. */
        .g4i-greeting {
          position: absolute;
          top: calc(50% + 110px);
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
          opacity: 0;
          z-index: 7;
          width: min(90vw, 600px);
          padding-inline: 24px;
          box-sizing: border-box;
          animation:
            g4iFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 27.0s both,
            g4iFadeOut 0.5s ease-out 29.4s both;
        }
        .g4i-greeting-tag {
          font-size: 10px; font-weight: 700; letter-spacing: 3.5px;
          text-transform: uppercase;
          color: ${C.gold};
          opacity: 0.8;
          margin-bottom: 8px;
        }
        .g4i-greeting-name {
          font-family: 'Libre Baskerville', serif;
          font-size: 24px;
          font-weight: 700;
          color: ${C.cream};
          letter-spacing: -0.3px;
        }

        /* Curtain final → fade-to-bg em 1s, terminando em 20.0s exato (sync
           com setTimeout(onComplete, 20000) do componente). */
        .g4i-curtain {
          position: absolute;
          inset: 0;
          background: ${C.bg};
          z-index: 6;
          opacity: 0;
          animation: g4iFadeIn 0.7s ease-in 29.3s both;
          pointer-events: none;
        }

        /* Botão Pular — fade-out junto com o curtain no final */
        .g4i-skip {
          position: absolute;
          top: 24px; right: 24px;
          z-index: 10;
          padding: 8px 16px;
          background: rgba(26, 45, 71, 0.6);
          border: 1px solid rgba(${goldRgb}, 0.25);
          border-radius: 999px;
          color: rgba(240, 235, 227, 0.65);
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          backdrop-filter: blur(10px);
          transition: background 0.2s, border-color 0.2s, color 0.2s;
          animation:
            g4iSkipPulse 2.4s ease-in-out infinite,
            g4iFadeOut 0.6s ease-out 29.0s both;
        }
        .g4i-skip:hover {
          background: rgba(26, 45, 71, 0.92);
          border-color: ${C.gold};
          color: ${C.gold};
          opacity: 1 !important;
        }

        /* Barra de progresso fina no rodapé — fill em 19.5s + fade-out 19.5–20s */
        .g4i-progress {
          position: absolute;
          bottom: 28px; left: 50%;
          transform: translateX(-50%);
          z-index: 10;
          width: 280px;
          height: 1px;
          background: rgba(${goldRgb}, 0.15);
          overflow: hidden;
          opacity: 0;
          animation:
            g4iFadeIn 0.6s ease-out 0.3s both,
            g4iFadeOut 0.5s ease-out 29.4s both;
        }
        .g4i-progress::after {
          content: "";
          display: block;
          height: 100%;
          width: 100%;
          background: linear-gradient(90deg, ${C.gold}, ${C.goldHover});
          transform: scaleX(0);
          transform-origin: left;
          animation: g4iLineDraw 29.4s linear 0s forwards;
        }

        @media (max-width: 640px) {
          .g4i-compass-wrap { width: 180px; height: 180px; }
          .g4i-method { font-size: 8px; padding: 5px 9px; letter-spacing: 1.2px; }
          .g4i-poetic { font-size: 16px; padding-inline: 20px; }
          .g4i-brand-cluster { gap: 14px; padding-inline: 20px; }
          .g4i-wordmark { font-size: 26px; }
          .g4i-tagline { font-size: 10px; letter-spacing: 2px; }
          .g4i-ornament { width: 70px; }
          .g4i-greeting { top: calc(50% + 90px); padding-inline: 20px; }
          .g4i-greeting-name { font-size: 20px; }
          .g4i-center-letters { font-size: 14px; }
          .g4i-acronym-block { padding-inline: 20px; }
          .g4i-acronym-letter { font-size: clamp(28px, 9vw, 44px); padding: 0 3px; }
          .g4i-acronym { gap: 5px; row-gap: 4px; }
          .g4i-ghost-g4 { font-size: 56vw; }
          .g4i-beam { width: 120vw; height: 120vw; }
        }
      `}</style>

      {/* AMBIENTE — atmosfera + grid */}
      <div className="g4i-atmosphere" />
      <div className="g4i-grid" />

      {/* Partículas estáticas com drift sutil */}
      {[
        { x: "12%", y: "22%", d: 0.0 }, { x: "88%", y: "18%", d: 0.6 },
        { x: "15%", y: "78%", d: 1.1 }, { x: "82%", y: "82%", d: 0.3 },
        { x: "50%", y: "12%", d: 0.8 }, { x: "8%", y: "50%", d: 1.4 },
        { x: "92%", y: "48%", d: 0.5 }, { x: "50%", y: "88%", d: 1.0 },
        { x: "30%", y: "30%", d: 0.2 }, { x: "70%", y: "65%", d: 0.9 },
        { x: "20%", y: "55%", d: 1.6 }, { x: "78%", y: "38%", d: 0.4 },
        { x: "45%", y: "25%", d: 1.8 }, { x: "60%", y: "82%", d: 0.7 },
      ].map((p, i) => (
        <span key={i} className="g4i-particle" style={{
          left: p.x, top: p.y,
          animation: `g4iFadeIn 1.6s ease-out ${0.4 + p.d * 0.15}s both, g4iParticleDrift ${5 + i % 3}s ease-in-out ${p.d}s infinite`,
        }} />
      ))}

      {/* LIGHTHOUSE BEAM — feixe cônico girando ao redor do medalhão */}
      <div className="g4i-beam" aria-hidden="true" />

      {/* G4 MASSIVO TRANSPARENTE — watermark sobreposto à bússola */}
      <div className="g4i-ghost-g4" aria-hidden="true">G4</div>

      {/* SKIP BUTTON */}
      <button onClick={skip} className="g4i-skip" aria-label="Pular intro">
        Pular intro · ESC
      </button>

      {/* PROGRESS BAR */}
      <div className="g4i-progress" />

      {/* STAGE central — bússola + textos */}
      <div className="g4i-stage">
        <div className="g4i-compass-wrap" aria-label="Bússola G4 — rosa dos ventos">
          <svg className="g4i-compass-svg" viewBox="-110 -110 220 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="g4iGoldArm" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e6c894" />
                <stop offset="50%" stopColor={C.gold} />
                <stop offset="100%" stopColor="#8b6d36" />
              </linearGradient>
              <linearGradient id="g4iGoldArmDim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={C.gold} stopOpacity="0.55" />
                <stop offset="100%" stopColor="#8b6d36" stopOpacity="0.4" />
              </linearGradient>
              <radialGradient id="g4iHubGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e6c894" />
                <stop offset="100%" stopColor="#9a7b3f" />
              </radialGradient>
            </defs>

            {/* Anel externo (desenha em sentido horário) */}
            <circle className="g4i-outer-ring" cx="0" cy="0" r="100"
              fill="none" stroke={C.gold} strokeWidth="2.4"
              strokeLinecap="round" />
            {/* Anel interno sutil */}
            <circle className="g4i-inner-ring" cx="0" cy="0" r="92"
              fill="none" stroke={C.gold} strokeWidth="0.6" opacity="0.5" />

            {/* ═══ ESFERA ANILADA — sistema orbital saturniano ═══
                Duas elipses tiltadas em ângulos opostos criam a ilusão de
                anéis 3D ao redor do medalhão. Junto com os dots orbitais
                que rotacionam, dão profundidade cósmica à bússola sem
                competir visualmente com os braços. */}
            <ellipse className="g4i-orb-ring g4i-orb-ring-a" cx="0" cy="0"
              rx="106" ry="22" fill="none" stroke={C.gold}
              strokeWidth="0.7" opacity="0.32"
              transform="rotate(-22)" />
            <ellipse className="g4i-orb-ring g4i-orb-ring-b" cx="0" cy="0"
              rx="106" ry="18" fill="none" stroke={C.gold}
              strokeWidth="0.5" opacity="0.22"
              strokeDasharray="2 3"
              transform="rotate(28)" />

            {/* Dots orbitais — grupo rotaciona lentamente em sentido horário.
                O círculo invisível (r=106 stroke=none fill=none) força o
                bounding-box do grupo a ser simétrico em (0,0), garantindo
                que transform-origin: center rotacione em volta do centro
                do medalhão e não do centroide dos dots visíveis. */}
            <g className="g4i-orb-orbit">
              <circle cx="0" cy="0" r="106" fill="none" stroke="none" />
              <circle cx="106" cy="0" r="2.4" fill={C.gold} opacity="0.9" />
              <circle cx="-75" cy="75" r="1.8" fill={C.gold} opacity="0.65" />
              <circle cx="0" cy="-106" r="1.4" fill={C.gold} opacity="0.45" />
            </g>

            {/* 12 ticks marcando as posições horárias do medalhão */}
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * 30) * Math.PI / 180;
              const x1 = Math.sin(angle) * 96;
              const y1 = -Math.cos(angle) * 96;
              const x2 = Math.sin(angle) * 100;
              const y2 = -Math.cos(angle) * 100;
              const isMain = i % 3 === 0;
              return (
                <line key={i} className="g4i-tick"
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={C.gold}
                  strokeWidth={isMain ? 1.5 : 0.8}
                  opacity={isMain ? 0.85 : 0.45}
                  style={{ "--td": `${2.0 + i * 0.04}s` }} />
              );
            })}

            {/* BRAÇOS ORDINAIS (NE/SE/SW/NW) — atrás dos cardinais, mais finos */}
            {[
              { d: "M 0 0 L 38 -42 L 60 -60 L 42 -38 Z", delay: "3.10s" }, // NE
              { d: "M 0 0 L 42 38 L 60 60 L 38 42 Z",    delay: "3.22s" }, // SE
              { d: "M 0 0 L -38 42 L -60 60 L -42 38 Z", delay: "3.34s" }, // SW
              { d: "M 0 0 L -42 -38 L -60 -60 L -38 -42 Z", delay: "3.46s" }, // NW
            ].map((arm, i) => (
              <path key={i} className="g4i-arm g4i-arm-ordinal"
                d={arm.d} fill="url(#g4iGoldArmDim)"
                style={{ "--d": arm.delay }} />
            ))}

            {/* BRAÇOS CARDINAIS (N/E/S/W) — diamantes longos, dourado pleno */}
            {[
              { d: "M 0 0 L -3.5 -76 L 0 -96 L 3.5 -76 Z", delay: "2.40s" }, // N
              { d: "M 0 0 L 76 -3.5 L 96 0 L 76 3.5 Z",   delay: "2.55s" }, // E
              { d: "M 0 0 L 3.5 76 L 0 96 L -3.5 76 Z",   delay: "2.70s" }, // S
              { d: "M 0 0 L -76 3.5 L -96 0 L -76 -3.5 Z", delay: "2.85s" }, // W
            ].map((arm, i) => (
              <path key={i} className="g4i-arm g4i-arm-cardinal"
                d={arm.d} fill="url(#g4iGoldArm)"
                style={{ "--d": arm.delay }} />
            ))}

            {/* Detalhes finos nos braços cardinais (split shading) */}
            {[
              { d: "M 0 0 L 0 -96 L 3.5 -76 Z", delay: "2.40s" }, // N right half
              { d: "M 0 0 L 96 0 L 76 3.5 Z",   delay: "2.55s" }, // E bottom half
              { d: "M 0 0 L 0 96 L -3.5 76 Z",  delay: "2.70s" }, // S left half
              { d: "M 0 0 L -96 0 L -76 -3.5 Z", delay: "2.85s" }, // W top half
            ].map((arm, i) => (
              <path key={i} className="g4i-arm g4i-arm-cardinal"
                d={arm.d} fill={C.gold} opacity="0.55"
                style={{ "--d": arm.delay }} />
            ))}

            {/* Hub central — disc com aro dourado */}
            <circle className="g4i-hub-outer" cx="0" cy="0" r="13"
              fill="url(#g4iHubGrad)" stroke={C.gold} strokeWidth="1.4" />
            <circle className="g4i-hub-inner" cx="0" cy="0" r="4"
              fill={C.bg} stroke={C.gold} strokeWidth="0.8" />

            {/* ═══ CRUZ DA ORDEM DE CRISTO — overlay sutil sobre o hub ═══
                Cruz pattée (extremidades flaradas) — símbolo histórico
                de navegação portuguesa/brasileira herdado dos tempos
                modernos. Aparece após bússola montada (8.5s), some no
                frame transition (14.6s). Permanece como assinatura cul-
                tural do G4. */}
            <g className="g4i-christ-cross">
              {/* Braço vertical */}
              <path d="M -1.5 -10 L 1.5 -10 L 2.5 -8 L 2.5 -2 L 1 -1 L -1 -1 L -2.5 -2 L -2.5 -8 Z"
                fill={C.gold} opacity="0.9" />
              <path d="M -1.5 10 L 1.5 10 L 2.5 8 L 2.5 2 L 1 1 L -1 1 L -2.5 2 L -2.5 8 Z"
                fill={C.gold} opacity="0.9" />
              {/* Braço horizontal */}
              <path d="M -10 -1.5 L -10 1.5 L -8 2.5 L -2 2.5 L -1 1 L -1 -1 L -2 -2.5 L -8 -2.5 Z"
                fill={C.gold} opacity="0.9" />
              <path d="M 10 -1.5 L 10 1.5 L 8 2.5 L 2 2.5 L 1 1 L 1 -1 L 2 -2.5 L 8 -2.5 Z"
                fill={C.gold} opacity="0.9" />
              {/* Núcleo central da cruz */}
              <rect x="-1" y="-1" width="2" height="2" fill={C.bg} />
            </g>
          </svg>

          {/* Letras "G4" sobre o hub central */}
          <div className="g4i-center-letters">G4</div>

          {/* Sparkles cintilando nas 4 pontas cardinais — depois da calibração */}
          {[
            { left: "50%", top: "0%",   delay: "5.4s" }, // N tip
            { left: "100%", top: "50%", delay: "5.7s" }, // E tip
            { left: "50%", top: "100%", delay: "6.0s" }, // S tip
            { left: "0%", top: "50%",   delay: "6.3s" }, // W tip
          ].map((s, i) => (
            <span key={i} className="g4i-sparkle-wrap" style={{
              left: s.left, top: s.top, position: "absolute",
            }}>
              <span className="g4i-sparkle" style={{ animationDelay: s.delay }} />
            </span>
          ))}

          {/* Metodologias nas pontas dos braços */}
          <div className="g4i-method-orbit">
            {directions.map((m, i) => (
              <span key={i} className="g4i-method" style={{
                "--ang": `${m.angle}deg`,
                "--d": `${m.delay}s`,
              }}>{m.name}</span>
            ))}
          </div>
        </div>

      </div>

      {/* ATO IV — TRIADE (10.5–13s) — palco limpo, letras MASSIVAS */}
      <div className="g4i-acronym-block g4i-triade-block" aria-label="TRIADE — Framework">
        <div className="g4i-acronym-eyebrow">Framework</div>
        <div className="g4i-acronym">
          {["T","R","I","A","D","E"].map((l, i) => (
            <Fragment key={i}>
              <span className="g4i-acronym-letter" style={{ animationDelay: `${16.2 + i * 0.18}s, 17.6s` }}>{l}</span>
              {i < 5 && <span className="g4i-acronym-sep" />}
            </Fragment>
          ))}
        </div>
        <div className="g4i-acronym-underline" />
      </div>

      {/* ATO VII — SPICED (19.6–23s) — método principal */}
      <div className="g4i-acronym-block g4i-spiced-block" aria-label="SPICED — Método principal">
        <div className="g4i-acronym-eyebrow">Método principal</div>
        <div className="g4i-acronym">
          {["S","P","I","C","E","D"].map((l, i) => (
            <Fragment key={i}>
              <span className="g4i-acronym-letter" style={{ animationDelay: `${19.8 + i * 0.18}s, 21.2s` }}>{l}</span>
              {i < 5 && <span className="g4i-acronym-sep" />}
            </Fragment>
          ))}
        </div>
        <div className="g4i-acronym-underline" />
      </div>

      {/* LINHA POÉTICA — bridge entre SPICED e wordmark (23–25.2s).
          Mensagem central da marca G4: dirigida a quem não se contenta. */}
      <div className="g4i-poetic">Para quem quer mais</div>

      {/* ATO VI — BRAND CLUSTER: wordmark + ornament + tagline agrupados
          em flex-column para alinhamento perfeito (sem offsets hardcoded). */}
      <div className="g4i-brand-cluster">
        <div className="g4i-wordmark" aria-label="Sales Mastery Hub">
          {[
            { text: "Sales", italic: false, base: 25.20 },
            { text: "Mastery", italic: false, base: 25.45 },
            { text: "Hub", italic: true, base: 25.75 },
          ].map((word, wi) => (
            <span key={wi} className="g4i-word">
              {word.text.split("").map((ch, ci) => (
                <span
                  key={ci}
                  className={`g4i-letter${word.italic ? " g4i-italic" : ""}`}
                  style={{ animationDelay: `${word.base + ci * 0.05}s` }}
                  aria-hidden="true"
                >{ch}</span>
              ))}
            </span>
          ))}
        </div>

        {/* Ornamento entre wordmark e tagline */}
        <div className="g4i-ornament" />

        {/* Tagline embaixo do ornamento — assinatura da marca G4 */}
        <div className="g4i-tagline">O farol dos vendedores · 20+ Metodologias</div>
      </div>

      {/* SAUDAÇÃO PERSONALIZADA */}
      {firstName && (
        <div className="g4i-greeting">
          <div className="g4i-greeting-tag">Bem-vindo de volta</div>
          <div className="g4i-greeting-name">{firstName}</div>
        </div>
      )}

      {/* CURTAIN — fade out final → ponte para o hub */}
      <div className="g4i-curtain" />
    </div>
  );
}

// ═══ ACCOUNT BUTTON — botão da conta INLINE na navbar ═══
// IMPORTANTE: este componente é renderizado DENTRO da nav (não fixed). A
// implementação anterior usava position:fixed sobre a nav, o que causava
// dois backdrop-filter empilhados (nav + widget) e repaint duplo a cada
// scroll → tremida visível. Movendo para dentro da nav, o botão herda
// naturalmente a sticky positioning + único backdrop-filter, eliminando
// o jitter. O dropdown continua absolute (relative ao botão).
// Componente isolado com useState próprio para não impactar hooks do HubApp.
function AccountButton({ authUser, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const iniciais = authUser.iniciais || (authUser.nome ? authUser.nome.slice(0, 2).toUpperCase() : "");

  return (
    <div ref={rootRef} style={{
      position: "relative",
      marginLeft: 6,
      fontFamily: "'Inter', system-ui, sans-serif",
      display: "inline-flex",
      alignItems: "center",
    }}>
      <style>{`
        @keyframes g4AccountMenuIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes g4AccountPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(196,162,101,0); }
          50% { box-shadow: 0 0 0 4px rgba(196,162,101,0.18); }
        }
      `}</style>

      <button
        onClick={() => setOpen(o => !o)}
        title="Menu da conta"
        aria-label="Menu da conta"
        aria-expanded={open}
        aria-haspopup="menu"
        style={{
          width: 34, height: 34,
          borderRadius: "50%",
          background: open
            ? `linear-gradient(135deg, ${COLORS.goldHover}, ${COLORS.gold})`
            : "transparent",
          border: `1px solid ${open ? COLORS.gold : COLORS.gold + "33"}`,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: open ? COLORS.bg : COLORS.gold,
          padding: 0,
          // Transitions explícitas — evita "transition: all" que reage a repaint
          transition: "background 0.22s ease, color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease",
          willChange: "transform",
        }}
        onMouseEnter={(e) => { if (!open) e.currentTarget.style.borderColor = COLORS.gold; }}
        onMouseLeave={(e) => { if (!open) e.currentTarget.style.borderColor = COLORS.gold + "33"; }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </button>

      {open && (
        <div role="menu" aria-label="Conta" style={{
          position: "absolute", top: 44, right: 0,
          minWidth: 280,
          background: COLORS.bgCard,
          border: `1px solid ${COLORS.gold}30`,
          borderRadius: 14,
          overflow: "hidden",
          zIndex: 105,
          boxShadow: "0 24px 60px -12px rgba(0,0,0,0.6), 0 0 0 1px rgba(196,162,101,0.05)",
          animation: "g4AccountMenuIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) both",
          transformOrigin: "top right",
        }}>
          {/* HEADER DO USUÁRIO */}
          <div style={{
            padding: "14px 16px",
            display: "flex", alignItems: "center", gap: 12,
            borderBottom: `1px solid ${COLORS.border}`,
            background: `linear-gradient(135deg, ${COLORS.gold}10, transparent 70%)`,
          }}>
            <span style={{
              width: 38, height: 38, borderRadius: "50%",
              background: `linear-gradient(135deg, ${COLORS.goldHover}, ${COLORS.gold})`,
              color: COLORS.bg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
              fontFamily: "'Libre Baskerville', serif",
              flexShrink: 0,
              boxShadow: "inset 0 1px 0 0 rgba(255,255,255,0.25)",
            }}>{iniciais}</span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{
                fontSize: 9, fontWeight: 700, letterSpacing: 1.8,
                textTransform: "uppercase",
                color: COLORS.gold, opacity: 0.75, marginBottom: 2,
              }}>Conectado</div>
              <div style={{
                fontSize: 13, fontWeight: 700, color: COLORS.cream,
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>{authUser.nome || authUser.email}</div>
              <div style={{
                fontSize: 11, color: COLORS.textSec,
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>{authUser.email}</div>
            </div>
          </div>

          {/* SLOT FUTURO: novas ações de conta (preferências, atalhos, tema, etc.)
              Para adicionar, inclua <button role="menuitem"> dentro do container
              abaixo. Mantenha o botão "Sair" como última ação da lista. */}

          {/* AÇÕES */}
          <div style={{ padding: 6 }}>
            <button
              role="menuitem"
              onClick={() => { setOpen(false); onLogout(); }}
              style={{
                width: "100%",
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px",
                background: "transparent",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                color: COLORS.textSec,
                fontFamily: "'Inter', sans-serif",
                fontSize: 13, fontWeight: 600,
                textAlign: "left",
                letterSpacing: 0.2,
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${COLORS.error}14`;
                e.currentTarget.style.color = COLORS.error;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = COLORS.textSec;
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Sair da conta</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══ HUB APP ═══
// Componente que contém todo o conteúdo autenticado. Extraído do App original
// para evitar violação das Rules of Hooks do React: como o App original declara
// ~12 hooks DEPOIS do early return de auth, a contagem de hooks mudava entre
// renders (pré-login vs pós-login) → React silenciava ou corrompia estado,
// exigindo refresh manual. Isolando o conteúdo aqui, todos os hooks só são
// invocados quando o HubApp monta — ordem de hooks estável.
function HubApp({ authUser, onLogout }) {
  // Default = framework (G4-first order). Persistimos última seção escolhida em localStorage
  // para respeitar a preferência do usuário entre sessões.
  const [activeSection, setActiveSection] = useState(() => {
    try {
      const saved = localStorage.getItem("g4hub_section");
      const valid = ["framework", "estrutura", "pitch", "modocall", "tecnicas", "cases", "referencias"];
      return saved && valid.includes(saved) ? saved : "framework";
    } catch { return "framework"; }
  });
  useEffect(() => {
    try { localStorage.setItem("g4hub_section", activeSection); } catch {}
  }, [activeSection]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem("g4hub_theme") !== "light"; } catch { return true; }
  });
  const [exploredCards, setExploredCards] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("g4hub_explored") || "[]")); } catch { return new Set(); }
  });
  const [visitedSections, setVisitedSections] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("g4hub_visited") || '["estrutura"]')); } catch { return new Set(["estrutura"]); }
  });

  const TOTAL_CARDS = 63;
  const exploredPct = Math.min(100, Math.round(((exploredCards.size + visitedSections.size) / TOTAL_CARDS) * 100));

  // Apply theme synchronously before render
  useMemo(() => {
    const theme = isDark ? COLORS_DARK : COLORS_LIGHT;
    Object.assign(COLORS, theme);
    try { localStorage.setItem("g4hub_theme", isDark ? "dark" : "light"); } catch {}
  }, [isDark]);

  // Wire up global callbacks
  useEffect(() => {
    window.__g4SearchOpen = (term) => { setSearchOpen(true); setSearchQuery(term); };
    window.__g4TrackCard = (title) => {
      setExploredCards(prev => {
        const next = new Set(prev);
        next.add(title);
        try { localStorage.setItem("g4hub_explored", JSON.stringify([...next])); } catch {}
        return next;
      });
    };
    return () => { delete window.__g4SearchOpen; delete window.__g4TrackCard; };
  }, []);

  const scrollTo = (id) => {
    setActiveSection(id);
    setSearchOpen(false);
    setSearchQuery("");
    setVisitedSections(prev => {
      const next = new Set(prev);
      next.add(id);
      try { localStorage.setItem("g4hub_visited", JSON.stringify([...next])); } catch {}
      return next;
    });
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const searchResults = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    return SEARCH_INDEX.filter(item => item.text.toLowerCase().includes(q) || item.label.toLowerCase().includes(q));
  }, [searchQuery]);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
      if (e.key === "Escape") setSearchOpen(false);
      if (!searchOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const sectionKeys = { "1": "estrutura", "2": "tecnicas", "3": "pitch", "4": "referencias", "5": "framework", "6": "modocall", "7": "cases" };
        const tag = document.activeElement.tagName;
        if (sectionKeys[e.key] && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          scrollTo(sectionKeys[e.key]);
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  const renderSection = () => {
    // Tab order na navbar: estrutura → tecnicas → pitch → referencias → framework → modocall → cases.
    // (A ordem dos cases no switch é irrelevante; só o match importa.)
    switch (activeSection) {
      case "framework": return <SectionFramework />;
      case "estrutura": return <SectionEstrutura />;
      case "pitch": return <SectionPitch />;
      case "modocall": return <SectionModoCall />;
      case "tecnicas": return <SectionTecnicas />;
      case "cases": return <SectionCases />;
      case "referencias": return <SectionReferencias />;
      default: return <SectionFramework />;
    }
  };

  // Gold RGB components for dynamic rgba() in theme-aware CSS
  const goldRgb = isDark ? "196,162,101" : "154,123,63";
  const goldHex = isDark ? "#c4a265" : "#9a7b3f";

  return (
    <div key={isDark ? "dark" : "light"} style={{ background: isDark ? COLORS_DARK.bg : COLORS_LIGHT.bg, color: isDark ? COLORS_DARK.cream : COLORS_LIGHT.cream, fontFamily: "'Inter',system-ui,sans-serif", minHeight: "100vh", transition: "background 0.3s, color 0.3s" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: rgba(${goldRgb},0.3); }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(${goldRgb},0.2); border-radius: 3px; }
        @media (max-width: 640px) {
          .nav-label { display: none !important; }
        }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0%,100% { box-shadow: 0 0 0 0 rgba(${goldRgb},0); } 50% { box-shadow: 0 0 12px 2px rgba(${goldRgb},0.15); } }
        @keyframes pulseShimmer { 0%,100% { opacity: 1; } 50% { opacity: 0.55; } }
        .fade-in { animation: fadeInUp 0.4s ease-out both; }
        .pulse-border { animation: pulseGlow 2s ease-in-out infinite; }
        button:active { transform: scale(0.97); }
        input:focus, textarea:focus { border-color: ${goldHex} !important; box-shadow: 0 0 0 2px rgba(${goldRgb},0.15); }
        .theme-toggle { width: 36px; height: 36px; border-radius: 8px; border: 1px solid currentColor; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; transition: all 0.2s; opacity: 0.7; }
        .theme-toggle:hover { opacity: 1; }
        .progress-bar-wrap { height: 3px; background: rgba(128,128,128,0.15); width: 100%; position: relative; overflow: hidden; }
        .progress-bar-fill { height: 100%; border-radius: 0 2px 2px 0; transition: width 0.6s ease; }
      `}</style>

      {/* SEARCH OVERLAY */}
      {searchOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", paddingTop: 80 }} onClick={() => setSearchOpen(false)}>
          <div style={{ width: "100%", maxWidth: 560, padding: "0 16px" }} onClick={e => e.stopPropagation()}>
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.gold}40`, borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
              <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: `1px solid ${COLORS.border}` }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={COLORS.gold} strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input ref={searchRef} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar técnicas, objeções, fases..."
                  style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: COLORS.cream, fontSize: 15, fontFamily: "'Inter',sans-serif" }} />
                <span style={{ fontSize: 10, color: COLORS.dim, background: COLORS.bg, padding: "3px 8px", borderRadius: 4 }}>ESC</span>
              </div>
              {searchResults.length > 0 && (
                <div style={{ maxHeight: 320, overflowY: "auto", padding: 8 }}>
                  {searchResults.map((r, i) => (
                    <button key={i} onClick={() => scrollTo(r.section)}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "transparent", border: "none", cursor: "pointer", borderRadius: 8, textAlign: "left", transition: "background 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.background = COLORS.bgHover}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <span style={{ fontSize: 16 }}>{SECTIONS.find(s => s.id === r.section)?.icon}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.cream }}>{r.label}</div>
                        <div style={{ fontSize: 11, color: COLORS.textSec }}>{SECTIONS.find(s => s.id === r.section)?.label}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {searchQuery.length >= 2 && searchResults.length === 0 && (
                <div style={{ padding: "20px 16px", textAlign: "center", fontSize: 13, color: COLORS.dim }}>Nenhum resultado para "{searchQuery}"</div>
              )}
              {searchQuery.length < 2 && (
                <div style={{ padding: "16px", textAlign: "center", fontSize: 12, color: COLORS.dim }}>Digite pelo menos 2 caracteres para buscar</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: `${COLORS.bg}ee`, backdropFilter: "blur(12px)", borderBottom: `1px solid ${COLORS.border}`, padding: "0 16px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 18, fontWeight: 700, color: COLORS.gold }}>G4</span>
            <span style={{ fontSize: 12, color: COLORS.textSec, fontWeight: 500 }}>Sales Mastery Hub</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => scrollTo(s.id)}
                style={{ padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: activeSection === s.id ? 700 : 500,
                  background: activeSection === s.id ? COLORS.goldDim : "transparent",
                  color: activeSection === s.id ? COLORS.gold : COLORS.textSec, transition: "all 0.2s", display: "flex", alignItems: "center", gap: 4 }}>
                <span>{s.icon}</span>
                <span className="nav-label">{s.label}</span>
              </button>
            ))}
            <button onClick={() => setSearchOpen(true)}
              style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${COLORS.border}`, cursor: "pointer", background: "transparent", color: COLORS.textSec, fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginLeft: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <span className="nav-label" style={{ fontSize: 11 }}>Cmd+K</span>
            </button>
            <button className="theme-toggle" onClick={() => setIsDark(d => !d)} style={{ color: COLORS.textSec, marginLeft: 4 }} title={isDark ? "Modo claro" : "Modo escuro"}>
              {isDark ? "☀️" : "🌙"}
            </button>
            <AccountButton authUser={authUser} onLogout={onLogout} />
          </div>
        </div>
        {/* Progress bar */}
        <div className="progress-bar-wrap">
          <div className="progress-bar-fill" style={{ width: `${exploredPct}%`, background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldHover})` }} />
        </div>
      </nav>
      {/* Progress tooltip */}
      {exploredPct > 0 && exploredPct < 100 && (
        <div style={{ position: "sticky", top: 56, zIndex: 99, textAlign: "right", padding: "2px 16px 0", maxWidth: 1200, margin: "0 auto" }}>
          <span style={{ fontSize: 9, color: COLORS.dim, fontWeight: 600, letterSpacing: 0.5 }}>{exploredPct}% explorado</span>
        </div>
      )}

      {/* HERO */}
      <div style={{ textAlign: "center", padding: "40px 16px 24px", maxWidth: 800, margin: "0 auto" }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase", color: COLORS.gold, marginBottom: 8, opacity: 0.7 }}>SISTEMA COMPLETO DO SDR DE ELITE</div>
        <h1 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 32, fontWeight: 700, color: COLORS.cream, lineHeight: 1.3 }}>
          <span style={{ color: COLORS.gold }}>G4</span> Sales Mastery Hub
        </h1>
        <p style={{ fontSize: 14, color: COLORS.textSec, marginTop: 12, lineHeight: 1.7 }}>
          20+ metodologias integradas · SPIN + Aristóteles + Voss + Blount + StoryBrand + Cialdini + Kahneman + Belfort + Klaff + Carnegie + SPICED + Challenger + Sócrates + PNL + Theo Orosco
        </p>
        <p style={{ fontSize: 11, color: COLORS.dim, marginTop: 8 }}>
          Atalhos: 1-7 navegar seções · Cmd+K buscar · ESC fechar
        </p>
        <div style={{ width: 60, height: 2, background: `linear-gradient(90deg,transparent,${COLORS.gold},transparent)`, margin: "16px auto 0", borderRadius: 2 }} />
      </div>

      {/* PRINCÍPIOS TÁTICOS */}
      <div style={{ maxWidth: 1200, margin: "0 auto 24px", padding: "0 16px" }}>
        <div style={{ background: `${COLORS.gold}08`, border: `1px solid ${COLORS.gold}20`, borderRadius: 12, padding: "12px 20px", display: "flex", justifyContent: "center", gap: 20, flexWrap: "wrap" }}>
          {["🎙️ 70/30 — Lead fala 70%", "⏸ Uma pergunta + SILÊNCIO", "📊 Quantifique tudo (R$, %, tempo)", "🪞 Espelhe palavras dele", "❓ NUNCA afirme, SEMPRE pergunte"].map((p, i) => (
            <span key={i} style={{ fontSize: 11, fontWeight: 600, color: COLORS.gold, letterSpacing: 0.3 }}>{p}</span>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 16px 60px" }}>
        <div id={`section-${activeSection}`}>
          {renderSection()}
        </div>
      </div>

      <FloatingTools />

      {/* FOOTER */}
      <div style={{ textAlign: "center", padding: "24px 16px", borderTop: `1px solid ${COLORS.border}` }}>
        <p style={{ fontSize: 12, color: COLORS.dim, fontStyle: "italic" }}>
          "Você não vendeu uma reunião. Você ajudou o lead a descobrir um problema caro e ofereceu o primeiro passo para a solução."
        </p>
        <p style={{ fontSize: 10, color: COLORS.dim, marginTop: 8 }}>G4 Sales Mastery Hub · Framework TRIADE · {new Date().getFullYear()}</p>
      </div>
    </div>
  );
}

// ═══ APP ROOT (auth gate + intro orchestration) ═══
// Componente de entrada. Responsável apenas por decidir entre LoginScreen,
// HubIntroSequence (cinematic 15s) e HubApp.
//
// Hooks declarados sempre na mesma ordem (authUser, showIntro) → React mantém
// alinhamento mesmo com early returns. showIntro inicia false: usuários com
// sessão persistida no localStorage NÃO veem a intro novamente; só quem faz
// login fresh (handleLogin) é que dispara o cinematic.
export default function App() {
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem("g4hub_auth");
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      return parsed && parsed.email ? parsed : null;
    } catch { return null; }
  });
  const [showIntro, setShowIntro] = useState(false);

  const handleLogin = (user) => {
    setAuthUser(user);
    setShowIntro(true); // dispara cinematic 15s apenas em login fresh
    try { localStorage.setItem("g4hub_auth", JSON.stringify(user)); } catch {}
  };
  const handleLogout = () => {
    setShowIntro(false);
    setAuthUser(null);
    try { localStorage.removeItem("g4hub_auth"); } catch {}
  };

  if (!authUser) return <LoginScreen onLogin={handleLogin} />;
  if (showIntro) return <HubIntroSequence user={authUser} onComplete={() => setShowIntro(false)} />;
  return <HubApp authUser={authUser} onLogout={handleLogout} />;
}
