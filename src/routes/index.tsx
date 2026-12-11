import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { imc, classificaImc, cockcroftGault, curb65, glasgow, cha2ds2vasc } from "@/lib/calculos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Internato — calculadoras e evolução" },
      { name: "description", content: "Calculadoras clínicas e modelo de evolução SOAP para o internato." },
      { property: "og:title", content: "Internato — calculadoras e evolução" },
      { property: "og:description", content: "Calculadoras clínicas e modelo de evolução SOAP para o internato." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <h3 className="mb-4 font-serif text-xl text-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Result({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 rounded-lg bg-accent px-4 py-3 text-accent-foreground">{children}</div>;
}

function Num({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input inputMode="decimal" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 py-1 text-sm">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      {label}
    </label>
  );
}

const n = (s: string) => parseFloat(s.replace(",", "."));

function Imc() {
  const [p, setP] = useState(""); const [a, setA] = useState("");
  const v = imc(n(p), n(a) > 3 ? n(a) / 100 : n(a));
  return (
    <Card title="IMC">
      <div className="grid grid-cols-2 gap-3">
        <Num label="Peso (kg)" value={p} onChange={setP} />
        <Num label="Altura (m ou cm)" value={a} onChange={setA} />
      </div>
      {Number.isFinite(v) && v > 0 && <Result><b>{v.toFixed(1)} kg/m²</b> — {classificaImc(v)}</Result>}
    </Card>
  );
}

function Clearance() {
  const [i, setI] = useState(""); const [p, setP] = useState(""); const [c, setC] = useState(""); const [f, setF] = useState(false);
  const v = cockcroftGault(n(i), n(p), n(c), f);
  return (
    <Card title="Clearance de creatinina (Cockcroft-Gault)">
      <div className="grid grid-cols-3 gap-3">
        <Num label="Idade" value={i} onChange={setI} />
        <Num label="Peso (kg)" value={p} onChange={setP} />
        <Num label="Creatinina (mg/dL)" value={c} onChange={setC} />
      </div>
      <Check label="Sexo feminino" checked={f} onChange={setF} />
      {Number.isFinite(v) && v > 0 && <Result><b>{v.toFixed(0)} mL/min</b></Result>}
    </Card>
  );
}

function Curb() {
  const [s, setS] = useState({ confusao: false, ureia: false, fr: false, pa: false, idade: false });
  const t = curb65(s);
  const items: [keyof typeof s, string][] = [
    ["confusao", "Confusão mental"], ["ureia", "Ureia > 43 mg/dL"], ["fr", "FR ≥ 30 irpm"],
    ["pa", "PAS < 90 ou PAD ≤ 60 mmHg"], ["idade", "Idade ≥ 65 anos"],
  ];
  return (
    <Card title="CURB-65">
      {items.map(([k, l]) => <Check key={k} label={l} checked={s[k]} onChange={(v) => setS({ ...s, [k]: v })} />)}
      <Result><b>{t} ponto(s)</b> — {t <= 1 ? "baixo risco, considerar ambulatorial" : t === 2 ? "considerar internação" : "grave, considerar UTI"}</Result>
    </Card>
  );
}

function Glasgow() {
  const [o, setO] = useState(4); const [v, setV] = useState(5); const [m, setM] = useState(6);
  const sel = (label: string, val: number, set: (n: number) => void, opts: string[]) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <select aria-label={label} className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={val} onChange={(e) => set(Number(e.target.value))}>
        {opts.map((t, idx) => <option key={t} value={opts.length - idx}>{opts.length - idx} — {t}</option>)}
      </select>
    </div>
  );
  const t = glasgow(o, v, m);
  return (
    <Card title="Escala de Coma de Glasgow">
      <div className="grid gap-3">
        {sel("Abertura ocular", o, setO, ["Espontânea", "Ao som", "À pressão", "Ausente"])}
        {sel("Resposta verbal", v, setV, ["Orientada", "Confusa", "Palavras", "Sons", "Ausente"])}
        {sel("Resposta motora", m, setM, ["Obedece comandos", "Localiza", "Flexão normal", "Flexão anormal", "Extensão", "Ausente"])}
      </div>
      <Result><b>{t}/15</b> — {t >= 13 ? "TCE leve" : t >= 9 ? "TCE moderado" : "TCE grave (considerar IOT)"}</Result>
    </Card>
  );
}

function Cha() {
  const [s, setS] = useState({ icc: false, has: false, idade75: false, dm: false, avc: false, vascular: false, idade65: false, feminino: false });
  const items: [keyof typeof s, string][] = [
    ["icc", "ICC / disfunção VE (1)"], ["has", "Hipertensão (1)"], ["idade75", "Idade ≥ 75 (2)"], ["dm", "Diabetes (1)"],
    ["avc", "AVC / AIT / tromboembolismo (2)"], ["vascular", "Doença vascular (1)"], ["idade65", "Idade 65–74 (1)"], ["feminino", "Sexo feminino (1)"],
  ];
  const t = cha2ds2vasc(s);
  return (
    <Card title="CHA₂DS₂-VASc">
      {items.map(([k, l]) => <Check key={k} label={l} checked={s[k]} onChange={(v) => setS({ ...s, [k]: v })} />)}
      <Result><b>{t} ponto(s)</b></Result>
    </Card>
  );
}

function Evolucao() {
  const [f, setF] = useState({ s: "", o: "", a: "", p: "" });
  const [copiado, setCopiado] = useState(false);
  const texto = `#S: ${f.s}\n#O: ${f.o}\n#A: ${f.a}\n#P: ${f.p}`;
  const campos: [keyof typeof f, string, string][] = [
    ["s", "Subjetivo", "Queixas, evolução desde ontem, aceitação da dieta, diurese, evacuação..."],
    ["o", "Objetivo", "Sinais vitais, exame físico, exames laboratoriais..."],
    ["a", "Avaliação", "Hipóteses, problemas ativos..."],
    ["p", "Plano", "Condutas, exames a solicitar, ajustes de prescrição..."],
  ];
  return (
    <Card title="Evolução SOAP">
      <div className="grid gap-3">
        {campos.map(([k, l, ph]) => (
          <div key={k} className="space-y-1">
            <Label>{l}</Label>
            <Textarea aria-label={l} placeholder={ph} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <Button onClick={() => { void navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 1500); }}>
          {copiado ? "Copiado!" : "Copiar evolução"}
        </Button>
        <Button variant="outline" onClick={() => setF({ s: "", o: "", a: "", p: "" })}>Limpar</Button>
      </div>
    </Card>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-primary text-primary-foreground">
        <div className="mx-auto max-w-4xl px-5 py-10">
          <p className="text-sm uppercase tracking-widest opacity-80">Kit do interno</p>
          <h1 className="mt-2 font-serif text-4xl">Internato</h1>
          <p className="mt-2 max-w-xl opacity-90">Calculadoras rápidas e modelo de evolução para usar na enfermaria e no plantão.</p>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-8">
        <Tabs defaultValue="calc">
          <TabsList>
            <TabsTrigger value="calc">Calculadoras</TabsTrigger>
            <TabsTrigger value="evo">Evolução</TabsTrigger>
          </TabsList>
          <TabsContent value="calc" className="mt-6 grid gap-5 md:grid-cols-2">
            <Imc /><Clearance /><Curb /><Glasgow /><Cha />
          </TabsContent>
          <TabsContent value="evo" className="mt-6"><Evolucao /></TabsContent>
        </Tabs>
        <p className="mt-10 text-xs text-muted-foreground">Ferramenta de apoio. Confirme sempre condutas com o preceptor e as diretrizes vigentes.</p>
      </main>
    </div>
  );
}
