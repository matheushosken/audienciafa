"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const INTERVALO = 5000;
const MAX_HISTORICO = 60;

export default function Home() {
  const [audiencia, setAudiencia] = useState(null);
  const [musica, setMusica] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState(null);
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const atualizar = useCallback(async () => {
    try {
      const [a, m] = await Promise.all([
        fetch("/api/audiencia", { cache: "no-store" }),
        fetch("/api/musica", { cache: "no-store" }),
      ]);

      if (!a.ok) throw new Error("Audiência indisponível");

      const audienciaData = await a.json();
      const musicaData = m.ok ? await m.json() : {};

      const agora = new Date();

      setAudiencia(audienciaData);
      setMusica(musicaData);
      setUltimaAtualizacao(agora);
      setErro(false);
      setCarregando(false);

      setHistorico((atual) => [
        ...atual.slice(-(MAX_HISTORICO - 1)),
        { hora: agora, valor: Number(audienciaData?.total || 0) },
      ]);
    } catch (e) {
      console.error(e);
      setErro(true);
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    atualizar();
    const timer = setInterval(atualizar, INTERVALO);
    return () => clearInterval(timer);
  }, [atualizar]);

  const ouvintes = Number(audiencia?.total || 0);
  const transmitindo =
    audiencia?.transmitindo === 1 ||
    audiencia?.transmitindo === "1" ||
    audiencia?.transmitindo === true;

  const sistemas = audiencia?.total_os || [];

  const os = (nomes) =>
    sistemas
      .filter((item) => nomes.includes(String(item.os).toLowerCase()))
      .reduce((soma, item) => soma + Number(item.qnt || 0), 0);

  const android = os(["androidos", "android"]);
  const ios = os(["ios", "iphone"]);
  const windows = os(["windows"]);
  const outros = Math.max(0, ouvintes - android - ios - windows);

  const nomeMusica =
    musica?.nome ||
    musica?.musica ||
    musica?.titulo ||
    musica?.track ||
    "Música não identificada";

  const artista =
    musica?.artista ||
    musica?.artist ||
    musica?.cantor ||
    musica?.interprete ||
    "";

  const maxGrafico = Math.max(
    1,
    ...historico.map((ponto) => ponto.valor)
  );

  const pontosGrafico = useMemo(() => {
    if (!historico.length) return "";
    const largura = 800;
    const altura = 180;
    const margem = 8;
    return historico
      .map((ponto, i) => {
        const x =
          historico.length === 1
            ? largura / 2
            : margem + (i / (historico.length - 1)) * (largura - margem * 2);
        const y =
          altura -
          margem -
          (ponto.valor / maxGrafico) * (altura - margem * 2);
        return `${x},${y}`;
      })
      .join(" ");
  }, [historico, maxGrafico]);

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <div className="marca">RÁDIO Fã FM</div>
          <div className="subtitulo">PAINEL DE AUDIÊNCIA - Aplicativo </div>
        </div>

        <div className={`status ${transmitindo ? "online" : "offline"}`}>
          <span className="bolinha" />
          {transmitindo ? "NO AR" : "OFFLINE"}
        </div>
      </header>

      <section className="grid-principal">
        <article className="card audiencia-card">
          <div className="label">OUVINTES AGORA</div>
          <div className="numero">
            {carregando ? "—" : ouvintes.toLocaleString("pt-BR")}
          </div>
          <div className="descricao">ouvintes conectados neste momento</div>
        </article>

        <article className="card musica-card">
          <div className="label">TOCANDO AGORA</div>
          <div className="disco">♫</div>
          <div className="musica">{nomeMusica}</div>
          {artista && <div className="artista">{artista}</div>}
        </article>
      </section>

      <section className="estatisticas">
        <Stat icon="📱" value={android} label="ANDROID" />
        <Stat icon="" value={ios} label="IOS" />
        <Stat icon="💻" value={windows} label="WINDOWS" />
        <Stat icon="🌐" value={outros} label="OUTROS" />
      </section>

      <section className="card grafico-card">
        <div className="grafico-topo">
          <div>
            <div className="label">AUDIÊNCIA AO VIVO</div>
            <div className="grafico-desc">
              Histórico dos últimos {Math.min(historico.length, MAX_HISTORICO)} pontos
            </div>
          </div>
          <div className="atualizando">
            <span className="pulso" />
            Atualização a cada 5 segundos
          </div>
        </div>

        <div className="grafico">
          {historico.length > 0 ? (
            <svg viewBox="0 0 800 180" preserveAspectRatio="none">
              <polyline
                points={pontosGrafico}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <div className="sem-dados">Aguardando dados...</div>
          )}
        </div>
      </section>

      <footer>
        <div>
          {ultimaAtualizacao
            ? `Última atualização: ${ultimaAtualizacao.toLocaleTimeString("pt-BR")}`
            : "Conectando..."}
        </div>
        <div>Rádio Liberdade • Monitoramento em tempo real</div>
      </footer>

      {erro && (
        <div className="erro">
          ⚠️ Falha temporária na atualização. Tentando novamente em 5 segundos.
        </div>
      )}
    </main>
  );
}

function Stat({ icon, value, label }) {
  return (
    <article className="card pequeno">
      <div className="icone">{icon}</div>
      <div className="valor">{Number(value || 0).toLocaleString("pt-BR")}</div>
      <div className="label">{label}</div>
    </article>
  );
}
