import { describe, expect, it } from "vitest";
import {
  DVA_SPECS,
  anionGap,
  calcioCorrigido,
  calcularDoseFormula,
  calcularDosesPediatricas,
  cha2ds2va,
  cha2ds2vasc,
  ckdEpi2021,
  classificaCha2ds2va,
  classificaImc,
  cockcroftGault,
  curb65,
  dvaDoseParaMlHora,
  dvaMlHoraParaDose,
  glasgow,
  hollidaySegar,
  idadeGestacionalDpp,
  imc,
  parkland,
  pesoPreditoVm,
  pressaoArterialMedia,
  sodioCorrigido,
} from "../lib/calculos";

describe("calculos clínicos", () => {
  it("IMC", () => {
    expect(imc(70, 1.75)).toBeCloseTo(22.86, 2);
    expect(classificaImc(31)).toBe("Obesidade grau I");
  });

  it("Cockcroft-Gault com fator feminino", () => {
    expect(cockcroftGault(60, 72, 1, false)).toBeCloseTo(80, 5);
    expect(cockcroftGault(60, 72, 1, true)).toBeCloseTo(68, 5);
  });

  it("CURB-65", () => {
    expect(
      curb65({
        confusao: true,
        ureia: false,
        fr: true,
        pa: false,
        idade: true,
      }),
    ).toBe(3);
  });

  it("Glasgow", () => expect(glasgow(4, 5, 6)).toBe(15));

  it("CHA2DS2-VASc não soma 65+ junto com 75+", () => {
    const base = {
      icc: false,
      has: false,
      idade75: true,
      dm: false,
      avc: false,
      vascular: false,
      idade65: true,
      feminino: true,
    };
    expect(cha2ds2vasc(base)).toBe(3);
  });

  it("CHA2DS2-VA (ESC 2024) sem critério de sexo", () => {
    const score = cha2ds2va({
      icc: true,
      has: true,
      idade75: true,
      dm: false,
      avc: false,
      vascular: false,
      idade65: true,
    });
    expect(score).toBe(4);
    expect(classificaCha2ds2va(score)).toContain("Alto risco");
  });

  it("Parkland para queimados", () => {
    const res = parkland(70, 20);
    expect(res.total24hMl).toBe(5600);
    expect(res.primeiras8hMl).toBe(2800);
    expect(res.taxaPrimeiras8hMlH).toBe(350);
    expect(res.proximas16hMl).toBe(2800);
    expect(res.taxaProximas16hMlH).toBe(175);
  });

  it("Holliday-Segar nas três faixas de peso", () => {
    expect(hollidaySegar(8).totalMlDia).toBe(800);
    expect(hollidaySegar(15).totalMlDia).toBe(1250);
    expect(hollidaySegar(25).totalMlDia).toBe(1600);
    expect(hollidaySegar(25).taxaMlH).toBeCloseTo(66.67, 2);
  });

  it("calcularDoseFormula em mL, gotas e com teto de dose máxima", () => {
    const amox = calcularDoseFormula(
      {
        drug: "Amoxicilina 250 mg/5 mL",
        concentration_mg_per_ml: 50,
        mg_per_kg_per_day: 50,
        doses_per_day: 3,
        max_daily_dose_mg: 1500,
        unit: "mL",
        route: "VO",
        schedule_label: "de 8/8h",
      },
      15,
    );
    expect(amox.dailyMg).toBe(750);
    expect(amox.volumeMl).toBeCloseTo(5, 2);
    expect(amox.clampedByMax).toBe(false);

    // Peso alto (60 kg) deve respeitar o teto diário de 1500 mg
    const amoxCapped = calcularDoseFormula(
      {
        drug: "Amoxicilina 250 mg/5 mL",
        concentration_mg_per_ml: 50,
        mg_per_kg_per_day: 50,
        doses_per_day: 3,
        max_daily_dose_mg: 1500,
        unit: "mL",
        route: "VO",
        schedule_label: "de 8/8h",
      },
      60,
    );
    expect(amoxCapped.dailyMg).toBe(1500);
    expect(amoxCapped.clampedByMax).toBe(true);

    // Dipirona gotas 500 mg/mL (20 gotas/mL) para 15 kg -> 300 mg -> 12 gotas
    const dipirona = calcularDoseFormula(
      {
        drug: "Dipirona Gotas",
        concentration_mg_per_ml: 500,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 20,
        doses_per_day: 4,
        max_single_dose_mg: 1000,
        unit: "gotas",
        route: "VO",
        schedule_label: "de 6/6h",
      },
      15,
    );
    expect(dipirona.gotas).toBe(12);
    expect(dipirona.clampedByMax).toBe(false);
  });

  it("calcularDosesPediatricas retorna analgésicos, antibióticos, corticoides, antiemético e SRO", () => {
    const doses = calcularDosesPediatricas(15);
    expect(doses.length).toBeGreaterThanOrEqual(15);
    const dipironaGotas = doses.find((d) => d.id === "dipirona-gotas");
    expect(dipironaGotas?.doseSummary).toContain("12 gotas");
    const azitro = doses.find((d) => d.id === "azitromicina");
    expect(azitro?.doseSummary).toContain("3.8 mL");
    const sroB = doses.find((d) => d.id === "sro-plano-b");
    expect(sroB?.doseSummary).toContain("750 a 1500 mL");
  });

  it("Drogas Vasoativas BIC (Noradrenalina e Vasopressina) bidirecional", () => {
    const nora = DVA_SPECS.find((d) => d.id === "noradrenalina")!;
    // 0,1 mcg/kg/min em 70 kg com conc 64 mcg/mL -> (0.1 * 70 * 60) / 64 = 6.5625 mL/h
    const mlH = dvaDoseParaMlHora(nora, 0.1, 70);
    expect(mlH).toBeCloseTo(6.56, 2);
    expect(dvaMlHoraParaDose(nora, mlH, 70)).toBeCloseTo(0.1, 4);

    const vaso = DVA_SPECS.find((d) => d.id === "vasopressina")!;
    // 0,03 UI/min em 0,2 UI/mL -> 9 mL/h
    expect(dvaDoseParaMlHora(vaso, 0.03, 70)).toBeCloseTo(9, 2);
  });

  it("Sódio corrigido, Ânion Gap, Cálcio corrigido e PAM", () => {
    const na = sodioCorrigido(130, 500);
    expect(na.katz16).toBeCloseTo(136.4, 2);
    expect(na.hillier24).toBeCloseTo(139.6, 2);
    expect(na.usarFatorAlto).toBe(true);

    const ag = anionGap(140, 100, 18, 2.0);
    expect(ag.ag).toBe(22);
    expect(ag.agCorrigido).toBeCloseTo(27, 2);

    expect(calcioCorrigido(7.5, 2.5)).toBeCloseTo(8.7, 2);
    expect(pressaoArterialMedia(120, 60)).toBeCloseTo(80, 2);
  });

  it("Peso predito em VM (ARDSNet), CKD-EPI 2021 e Idade Gestacional/DPP", () => {
    const vm = pesoPreditoVm(175, false);
    expect(vm.pesoPreditoKg).toBeCloseTo(70.57, 1);
    expect(vm.vt6Ml).toBeGreaterThanOrEqual(420);

    const renal = ckdEpi2021(1.0, 50, false);
    expect(renal.tfg).toBeGreaterThan(80);

    const gest = idadeGestacionalDpp("2026-01-01", new Date(2026, 3, 11)); // 100 dias = 14s 2d
    expect(gest?.semanas).toBe(14);
    expect(gest?.dias).toBe(2);
    expect(gest?.trimestre).toBe("2º trimestre");
    expect(gest?.dppStr).toBe("08/10/2026");
  });
});
