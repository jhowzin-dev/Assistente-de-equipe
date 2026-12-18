import type { Documento } from "../../data/types";
import { mockHeader } from "../format";
import type { CommandContext, CommandResult } from "../types";

export const renderDoc = (
  term: string,
  documentos: Documento[],
  updatedAt: string,
): string => {
  const consulta = term.trim();
  const lista = documentos
    .map((documento) => `• ${documento.id} — ${documento.titulo}`)
    .join("\n");

  if (!consulta) {
    return `${mockHeader("/doc", updatedAt)}

Uso: /doc [termo ou ID]
Exemplo: /doc adaptive

Documentos disponíveis:
${lista}`;
  }

  const alvo = consulta.toLowerCase();
  const encontrados = documentos.filter((documento) =>
    [documento.id, documento.titulo, documento.resumo, ...documento.tags].some((valor) =>
      valor.toLowerCase().includes(alvo),
    ),
  );

  if (encontrados.length === 0) {
    return `${mockHeader("/doc", updatedAt, "vazio")}

Nenhum documento encontrado para "${consulta}".
Tente outro termo ou use /doc sem argumento para listar os documentos disponíveis.

Documentos disponíveis:
${lista}`;
  }

  const blocos = encontrados
    .map(
      (documento) =>
        `Documento: ${documento.titulo}
ID: ${documento.id}
Resumo: ${documento.resumo}
Link: ${documento.link}
Atualizado em: ${documento.atualizadoEm}`,
    )
    .join("\n\n");

  return `${mockHeader("/doc", updatedAt)}

${blocos}`;
};

export const handleDoc = ({ request, operations }: CommandContext): CommandResult => ({
  text: renderDoc(request.rest, operations.listDocumentos(), operations.updatedAt),
});
