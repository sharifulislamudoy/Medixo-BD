// Our names start with the form ("Tablet Napa 500 mg (50 Pcs)"); people search for "Napa 500 mg tablet".
const FORMS: Record<string, string> = {
  tablet: "Tablet", teblet: "Tablet", capsule: "Capsule", capsul: "Capsule", syrup: "Syrup", suspension: "Suspension",
  suspention: "Suspension", cream: "Cream", ointment: "Ointment", oinment: "Ointment", injection: "Injection",
  inhaler: "Inhaler", inhelar: "Inhaler", lotion: "Lotion", gel: "Gel", suppository: "Suppository",
};

export function readName(name: string) {
  const clean = name.replace(/\s+/g, " ").trim();
  const pack = clean.match(/\(\s*(\d+)\s*pcs\s*\)/i)?.[1];
  const [first, ...others] = clean.replace(/\s*\(\s*\d+\s*pcs\s*\)/i, "").split(" ");
  const form = others.length ? FORMS[first.toLowerCase()] : undefined;
  const title = form ? `${others.join(" ")} ${form}` : [first, ...others].join(" ");
  return { title, form, pack: pack ? `${pack} pcs` : undefined };
}
