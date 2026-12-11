export function imc(pesoKg: number, alturaM: number) {
  return pesoKg / (alturaM * alturaM);
}

export function classificaImc(v: number) {
  if (v < 18.5) return "Baixo peso";
  if (v < 25) return "Eutrófico";
  if (v < 30) return "Sobrepeso";
  if (v < 35) return "Obesidade grau I";
  if (v < 40) return "Obesidade grau II";
  return "Obesidade grau III";
}

/** Cockcroft-Gault, mL/min */
export function cockcroftGault(idade: number, pesoKg: number, creat: number, feminino: boolean) {
  const v = ((140 - idade) * pesoKg) / (72 * creat);
  return feminino ? v * 0.85 : v;
}

export function curb65(c: { confusao: boolean; ureia: boolean; fr: boolean; pa: boolean; idade: boolean }) {
  return [c.confusao, c.ureia, c.fr, c.pa, c.idade].filter(Boolean).length;
}

export function glasgow(ocular: number, verbal: number, motora: number) {
  return ocular + verbal + motora;
}

export function cha2ds2vasc(c: {
  icc: boolean; has: boolean; idade75: boolean; dm: boolean; avc: boolean;
  vascular: boolean; idade65: boolean; feminino: boolean;
}) {
  return (
    (c.icc ? 1 : 0) + (c.has ? 1 : 0) + (c.idade75 ? 2 : 0) + (c.dm ? 1 : 0) +
    (c.avc ? 2 : 0) + (c.vascular ? 1 : 0) + (c.idade65 && !c.idade75 ? 1 : 0) + (c.feminino ? 1 : 0)
  );
}
