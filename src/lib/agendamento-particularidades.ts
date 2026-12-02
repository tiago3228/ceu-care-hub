export const CATEGORIAS_PARTICULARIDADES = [
  { id: "schedules", label: "Agenda e horários" },
  { id: "generalRules", label: "Regras gerais" },
  { id: "insuranceRestrictions", label: "Convênios e pagamentos" },
  { id: "notPerformed", label: "Exames ou situações não realizados" },
  { id: "ultrasoundRules", label: "Regras de ultrassom" },
  { id: "densitometry", label: "Densitometria" },
  { id: "interventions", label: "Intervenções" },
  { id: "elastography", label: "Elastografia" },
  { id: "diuGuidance", label: "Orientações sobre DIU" },
  { id: "exams", label: "Exames e condições" },
  { id: "conflicts", label: "Conflitos e pontos para confirmar" },
  { id: "other", label: "Outras orientações" },
] as const;

export type CategoriaParticularidade = (typeof CATEGORIAS_PARTICULARIDADES)[number]["id"];

/** Classificação de uma linha do texto original; não guarda uma cópia do texto. */
export type AtribuicaoParticularidade = {
  lineNumber: number;
  categories: CategoriaParticularidade[];
};

type CamposParticularidades = {
  schedules: string[];
  generalRules: string[];
  insuranceRestrictions: string[];
  notPerformed: string[];
  ultrasoundRules: string[];
  densitometry: string[];
  interventions: string[];
  elastography: string[];
  diuGuidance: string[];
  examRuleTexts: string[];
  conflicts: string[];
  otherRules: string[];
};

const IDS_CATEGORIAS = new Set<string>(CATEGORIAS_PARTICULARIDADES.map((item) => item.id));

function isCategoriaParticularidade(value: unknown): value is CategoriaParticularidade {
  return typeof value === "string" && IDS_CATEGORIAS.has(value);
}

export function validarAtribuicoesParticularidades(
  sourceText: readonly string[],
  assignments: unknown,
): assignments is AtribuicaoParticularidade[] {
  if (!Array.isArray(assignments)) return false;

  const linhasComTexto = new Set(
    sourceText.flatMap((line, index) => (line.trim() ? [index + 1] : [])),
  );
  const linhasClassificadas = new Set<number>();

  for (const assignment of assignments) {
    if (
      !assignment ||
      typeof assignment !== "object" ||
      !Number.isInteger((assignment as AtribuicaoParticularidade).lineNumber) ||
      !Array.isArray((assignment as AtribuicaoParticularidade).categories)
    ) {
      return false;
    }

    const { lineNumber, categories } = assignment as AtribuicaoParticularidade;
    if (
      !linhasComTexto.has(lineNumber) ||
      linhasClassificadas.has(lineNumber) ||
      categories.length === 0 ||
      categories.some((category) => !isCategoriaParticularidade(category)) ||
      new Set(categories).size !== categories.length
    ) {
      return false;
    }
    linhasClassificadas.add(lineNumber);
  }

  return (
    linhasClassificadas.size === linhasComTexto.size &&
    [...linhasComTexto].every((lineNumber) => linhasClassificadas.has(lineNumber))
  );
}

export function obterRegrasPorCategoria(
  sourceText: readonly string[],
  assignments: readonly AtribuicaoParticularidade[],
): Record<CategoriaParticularidade, string[]> {
  const result = Object.fromEntries(
    CATEGORIAS_PARTICULARIDADES.map(({ id }) => [id, [] as string[]]),
  ) as Record<CategoriaParticularidade, string[]>;

  for (const assignment of [...assignments].sort((a, b) => a.lineNumber - b.lineNumber)) {
    const text = sourceText[assignment.lineNumber - 1];
    if (typeof text !== "string" || !text.trim()) continue;
    for (const category of assignment.categories) result[category].push(text);
  }

  return result;
}

export function projetarParticularidadesCanonicas<
  T extends {
    sourceText?: string[];
    ruleAssignments?: AtribuicaoParticularidade[];
    schedules?: string[];
    generalRules?: string[];
    insuranceRestrictions?: string[];
    notPerformed?: string[];
    ultrasoundRules?: string[];
    densitometry?: string[];
    interventions?: string[];
    elastography?: string[];
    diuGuidance?: string[];
    conflicts?: string[];
    examRuleTexts?: string[];
    otherRules?: string[];
    exams?: unknown[];
    legacyExams?: unknown[];
  },
>(medico: T): T & CamposParticularidades & { exams: unknown[]; legacyExams: unknown[] } {
  const sourceText = medico.sourceText ?? [];
  const assignments = medico.ruleAssignments;
  if (!assignments || !validarAtribuicoesParticularidades(sourceText, assignments)) {
    return {
      ...medico,
      legacyExams: medico.legacyExams ?? [],
    } as T & CamposParticularidades & { exams: unknown[]; legacyExams: unknown[] };
  }

  const porCategoria = obterRegrasPorCategoria(sourceText, assignments);
  return {
    ...medico,
    // Slots e condições legados não podem ser reconstruídos com segurança a partir de frases.
    // Mantemos o catálogo acessível, separado e explicitamente não canônico.
    legacyExams: medico.legacyExams ?? medico.exams ?? [],
    schedules: porCategoria.schedules,
    generalRules: porCategoria.generalRules,
    insuranceRestrictions: porCategoria.insuranceRestrictions,
    notPerformed: porCategoria.notPerformed,
    ultrasoundRules: porCategoria.ultrasoundRules,
    densitometry: porCategoria.densitometry,
    interventions: porCategoria.interventions,
    elastography: porCategoria.elastography,
    diuGuidance: porCategoria.diuGuidance,
    conflicts: porCategoria.conflicts,
    examRuleTexts: porCategoria.exams,
    otherRules: porCategoria.other,
    exams: [],
  } as T & CamposParticularidades & { exams: unknown[]; legacyExams: unknown[] };
}
