import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "ArchProgress",
  version: packageJson.version,
  copyright: `© ${currentYear} ArchProgress. Todos os direitos reservados.`,
  meta: {
    title: "ArchProgress — Plataforma de Acompanhamento de Projetos e Obras",
    description:
      "ArchProgress é uma plataforma SaaS para escritórios de arquitetura e engenharia acompanharem projetos e obras com diário de obra, pendências e portal do cliente.",
  },
};
