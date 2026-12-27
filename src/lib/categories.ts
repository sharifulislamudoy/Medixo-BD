// Category names shown to customers (the API's home page call sends the same names)
const LABELS: Record<string, string> = {
  MEDICINE: "Medicine",
  SURGICAL: "Surgical",
  HERBAL: "Herbal & Unani",
  EYE_DROPS: "Eye Drop",
  INJECTABLE: "Injectable",
  OTC: "OTC",
  DIABETES_CARE: "Diabetes Care",
  SOAP_SHAMPOO: "Soap & Shampoo",
  CONDOMS: "Condoms",
  CARDIAC: "Cardiac",
  MEDI_DEVICE: "Medi Device",
  UPDATE_CAMPAIGN: "Update Campaign",
  OTHER: "Other",
};

export const categoryLabel = (category: string) => LABELS[category] ?? category.replace(/_/g, " ");
