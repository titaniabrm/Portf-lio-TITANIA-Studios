import marca from "@/conteudo/marca.json";

/** O símbolo em 2D, desenhado das mesmas peças que geram o modelo 3D. */
export function SimboloPlano({ className, unica }: { className?: string; unica?: number }) {
  const pecas = unica === undefined ? [...marca.pecas].sort((a, b) => a.ordem - b.ordem) : [marca.pecas[unica % marca.pecas.length]!];
  let caixa = `0 0 ${marca.largura} ${marca.altura}`;
  if (unica !== undefined) {
    const pts = pecas[0]!.pontos;
    const xs = pts.map((p) => p[0]!);
    const ys = pts.map((p) => p[1]!);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    caixa = `${x} ${y} ${Math.max(...xs) - x} ${Math.max(...ys) - y}`;
  }
  return (
    <svg className={className} viewBox={caixa} aria-hidden="true">
      {pecas.map((p) => (
        <polygon key={p.id} data-id={p.id} fill={p.cor} points={p.pontos.map((q) => q.join(",")).join(" ")} />
      ))}
    </svg>
  );
}

/** Assinatura do cabeçalho e do rodapé. O símbolo entra quando a logo oficial estiver em marca.json. */
export function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span className="marca" data-marca={grande ? undefined : "cabecalho"}>
      {marca.oficial && <SimboloPlano className={grande ? "h-14 w-auto" : "h-8 w-auto"} />}
      <span>
        <span className="marca-nome" style={grande ? { fontSize: "1.9rem" } : undefined}>
          TITANIA
        </span>{" "}
        <span className="marca-sub" style={grande ? { fontSize: "1.55rem" } : undefined}>
          Studios
        </span>
      </span>
    </span>
  );
}
