import { describe, expect, it } from "vitest";
import { imc, classificaImc, cockcroftGault, curb65, glasgow, cha2ds2vasc } from "../lib/calculos";

describe("calculos", () => {
  it("IMC", () => {
    expect(imc(70, 1.75)).toBeCloseTo(22.86, 2);
    expect(classificaImc(31)).toBe("Obesidade grau I");
  });
  it("Cockcroft-Gault com fator feminino", () => {
    expect(cockcroftGault(60, 72, 1, false)).toBeCloseTo(80, 5);
    expect(cockcroftGault(60, 72, 1, true)).toBeCloseTo(68, 5);
  });
  it("CURB-65", () => {
    expect(curb65({ confusao: true, ureia: false, fr: true, pa: false, idade: true })).toBe(3);
  });
  it("Glasgow", () => expect(glasgow(4, 5, 6)).toBe(15));
  it("CHA2DS2-VASc não soma 65+ junto com 75+", () => {
    const base = { icc: false, has: false, idade75: true, dm: false, avc: false, vascular: false, idade65: true, feminino: true };
    expect(cha2ds2vasc(base)).toBe(3);
  });
});
