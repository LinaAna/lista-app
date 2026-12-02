'use client';

import { useEffect, useState } from 'react';

type Vaga = { estado: string; visto: number };

// TODO: ajuste para os valores reais que o seu broker publica
const ESTADO_LIVRE = 'livre';
const ESTADO_OCUPADA = 'ocupada';
// TODO: ajuste o tempo (ms) sem sinal para considerar o sensor offline
const LIMITE_OFFLINE_MS = 30_000;

export default function Home() {
  // ===== Estados que já existem no seu código =====
  const [vagas, setVagas] = useState<Record<string, Vaga>>({});
  const [conectado, setConectado] = useState(false);

  // Relógio apenas visual (para atualizar o "visto há Xs")
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // TODO: cole aqui o seu useEffect com mqtt.connect, cliente.on('connect')
  // e cliente.on('message') chamando setConectado(...) e setVagas(...)

  // ===== Cálculos (TODO: substitua pela sua lógica se necessário) =====
  const lista = Object.entries(vagas).sort(([a], [b]) =>
    a.localeCompare(b, undefined, { numeric: true })
  );
  const total = lista.length;
  const ocupadas = lista.filter(([, v]) => v.estado === ESTADO_OCUPADA).length;
  const livres = lista.filter(([, v]) => v.estado === ESTADO_LIVRE).length;
  const taxa = total > 0 ? Math.round((ocupadas / total) * 100) : 0;

  const tempoDesde = (ts: number) => {
    const s = Math.max(0, Math.floor((agora - ts) / 1000));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}min`;
    return `${Math.floor(m / 60)}h`;
  };

  // Tags no estilo Notion
  const estiloEstado = (v: Vaga) => {
    if (agora - v.visto > LIMITE_OFFLINE_MS)
      return {
        rotulo: 'Sem sinal',
        icone: '⚪',
        tag: 'bg-[#e3e2e0] text-[#32302c] dark:bg-[#373737] dark:text-[#e6e6e6]',
      };
    if (v.estado === ESTADO_OCUPADA)
      return {
        rotulo: 'Ocupada',
        icone: '🔴',
        tag: 'bg-[#ffe2dd] text-[#5d1715] dark:bg-[#5e2c2c] dark:text-[#ffd7d2]',
      };
    if (v.estado === ESTADO_LIVRE)
      return {
        rotulo: 'Livre',
        icone: '🟢',
        tag: 'bg-[#dbeddb] text-[#1c3829] dark:bg-[#244a35] dark:text-[#cdeed9]',
      };
    return {
      rotulo: v.estado || 'Desconhecido',
      icone: '🟡',
      tag: 'bg-[#fdecc8] text-[#402c1b] dark:bg-[#594a22] dark:text-[#f6e3b4]',
    };
  };

  const linhasResumo = [
    { icone: '🅿️', rotulo: 'Total de vagas', valor: total },
    { icone: '🟢', rotulo: 'Vagas livres', valor: livres },
    { icone: '🔴', rotulo: 'Vagas ocupadas', valor: ocupadas },
    { icone: '📊', rotulo: 'Taxa de ocupação', valor: `${taxa}%` },
  ];

  return (
    <main className="min-h-screen bg-white font-serif text-[#37352f] transition-colors dark:bg-[#191919] dark:text-[#ffffffcf]">
      {/* Capa */}
      <div className="h-40 w-full bg-gradient-to-r from-[#e9e5dc] via-[#dfe7ef] to-[#ece3ea] dark:from-[#2b2926] dark:via-[#222a33] dark:to-[#2d2530] sm:h-56" />

      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Ícone sobre a capa */}
        <div className="-mt-9 select-none text-6xl leading-none sm:-mt-11 sm:text-7xl">🅿️</div>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#37352f] dark:text-white sm:text-5xl">
          Estacionamento Conectado
        </h1>

        <blockquote className="mt-6 border-l-[3px] border-[#37352f] pl-4 text-[15px] leading-relaxed dark:border-[#ffffffcf] sm:text-base">
          Monitoramento em tempo real das vagas, com sensores IoT enviando o estado de cada
          uma via MQTT.
        </blockquote>

        {/* Duas colunas */}
        <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {/* Coluna 1 */}
          <section>
            <h2 className="text-3xl font-bold text-[#37352f] dark:text-white">Visão geral</h2>
            <p className="mt-4 text-[15px]">→ Resumo das vagas</p>

            <div className="mt-6 rounded-xl bg-[#f7f6f5] p-5 transition-colors dark:bg-[#202020] dark:ring-1 dark:ring-white/5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#37352f] dark:text-white">
                <span>🗂️</span> Ocupação
              </h3>

              <ul className="mt-4 space-y-2.5">
                {linhasResumo.map((l) => (
                  <li key={l.rotulo} className="flex items-center justify-between text-[15px]">
                    <span className="flex items-center gap-2.5">
                      <span className="w-5 text-center">{l.icone}</span>
                      <span className="border-b border-[#37352f]/25 dark:border-white/25">{l.rotulo}</span>
                    </span>
                    <span className="font-bold tabular-nums">{l.valor}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#e3e2e0] dark:bg-[#373737]">
                <div
                  className="h-full rounded-full bg-[#37352f] transition-all duration-500 dark:bg-[#ffffffcf]"
                  style={{ width: `${taxa}%` }}
                />
              </div>
            </div>
          </section>

          {/* Coluna 2 */}
          <section>
            <h2 className="text-3xl font-bold text-[#37352f] dark:text-white">Conexão</h2>
            <p className="mt-4 text-[15px]">→ Broker MQTT</p>

            <div className="mt-6 rounded-xl bg-[#f7f6f5] p-5 transition-colors dark:bg-[#202020] dark:ring-1 dark:ring-white/5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#37352f] dark:text-white">
                <span>📡</span> Status do broker
              </h3>

              <blockquote className="mt-4 border-l-[3px] border-[#37352f] pl-4 text-[15px] dark:border-[#ffffffcf]">
                {conectado
                  ? 'Recebendo dados dos sensores em tempo real.'
                  : 'Tentando conectar ao broker...'}
              </blockquote>

              <div className="mt-4 flex items-center gap-2.5 text-[15px]">
                <span className="w-5 text-center">{conectado ? '🟢' : '🔴'}</span>
                <span
                  className={`rounded px-2 py-0.5 text-sm ${
                    conectado
                      ? 'bg-[#dbeddb] text-[#1c3829] dark:bg-[#244a35] dark:text-[#cdeed9]'
                      : 'bg-[#ffe2dd] text-[#5d1715] dark:bg-[#5e2c2c] dark:text-[#ffd7d2]'
                  }`}
                >
                  {conectado ? 'Conectado' : 'Desconectado'}
                </span>
              </div>

              {/* TODO: exiba aqui o host/tópico do broker, se quiser */}
            </div>
          </section>
        </div>

        {/* Vagas */}
        <section className="mt-12 pb-16">
          <h2 className="text-3xl font-bold text-[#37352f] dark:text-white">Vagas</h2>
          <p className="mt-4 text-[15px]">→ Estado de cada sensor</p>

          {lista.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#f7f6f5] px-6 py-12 text-center transition-colors dark:bg-[#202020] dark:ring-1 dark:ring-white/5">
              <div className="text-4xl">🚗</div>
              <p className="mt-3 font-bold text-[#37352f] dark:text-white">Aguardando dados dos sensores</p>
              <p className="mt-1 text-[15px] text-[#37352f]/60 dark:text-white/50">
                {conectado
                  ? 'Conectado ao broker. Nenhuma vaga publicou estado ainda.'
                  : 'Conectando ao broker MQTT...'}
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {lista.map(([id, vaga]) => {
                const e = estiloEstado(vaga);
                return (
                  <article key={id} className="rounded-xl bg-[#f7f6f5] p-5 transition-colors dark:bg-[#202020] dark:ring-1 dark:ring-white/5">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-[#37352f] dark:text-white">
                      <span>{e.icone}</span>
                      {/* TODO: formate o nome da vaga, se preferir */}
                      Vaga {id}
                    </h3>

                    <div className="mt-4">
                      <span className={`rounded px-2 py-0.5 text-sm ${e.tag}`}>
                        {e.rotulo}
                      </span>
                    </div>

                    <p className="mt-4 text-sm text-[#37352f]/60 dark:text-white/50">
                      Visto há {tempoDesde(vaga.visto)}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
