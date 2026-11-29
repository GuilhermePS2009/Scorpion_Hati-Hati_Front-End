
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

import "./css/botao.css";
import "./css/feedContratante.css";

import api from "../services/api";

const siglaParaEstado = {
  SP: "São Paulo",
  RJ: "Rio de Janeiro",
  GO: "Goiás",
};

const tiposFiltro = {
  "Área de Serviço": [
    "Cuidador de idosos",
    "Cuidador infantil",
    "Cuidador de pessoas com deficiência (PcD)",
    "Cuidador de pessoas com doenças crônicas",
    "Cuidador pós-operatório",
    "Enfermagem",
    "Psicologia",
    "Psiquiatria",
    "Neuropsicologia",
    "Psicopedagogia",
    "Fisioterapia",
    "Acupuntura",
    "Intérprete de Libras",
    "Babá",
  ],
  Local: [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES",
    "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR",
    "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
    "SP", "SE", "TO",
  ],
  3: ["3.1", "3.2", "3.3", "3.4", "3.5"],
};

const formularioInicial = {
  tipoServico: "Cuidador",
  descricaoServicoVaga: "",
  dataHoraVaga: "",
  prestadorRequerido: "Cuidador",
  duracao: "",
  valor: "",
  localizacao: "",
  pessoaCuidada: "",
  idadePessoaCuidada: "",
  nomeContratante: "Contratante Teste",
};

function FeedContratante() {
  // Dados dos prestadores
  const [prestadores, setPrestadores] = useState([]);

  // Dados das vagas
  const [vagas, setVagas] = useState([]);
  const [candidaturasPorVaga, setCandidaturasPorVaga] = useState({});

  // Estados dos filtros
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [tipoAberto, setTipoAberto] = useState(null);
  const [filtros, setFiltros] = useState({
    1: null,
    2: null,
    3: null,
  });

  const selecionados = Object.values(filtros).filter(Boolean);

  // Estados do formulário
  const [erro, setErro] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [publicando, setPublicando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const idContratante = 1; // Somente para testes

  // Seleção dos filtros
  function escolherOpcao(tipo, opcao) {
    setFiltros({
      ...filtros,
      [tipo]: filtros[tipo] === opcao ? null : opcao,
    });
  }

  // Buscar prestadores
  function buscarPrestadores() {
    return api
      .get("/prestadores/getAll")
      .then((response) => setPrestadores(response.data))
      .catch((err) =>
        console.error("Ops! Ocorreu um erro: " + err)
      );
  }

  // Buscar candidaturas de cada vaga
  async function carregarCandidaturas(listaVagas) {
    const resultados = await Promise.all(
      listaVagas.map(async (vaga) => {
        const resposta = await api.get(
          `/candidaturas/vaga/${vaga.id}`
        );

        return [vaga.id, resposta.data];
      })
    );

    setCandidaturasPorVaga(Object.fromEntries(resultados));
  }

  // Buscar vagas do contratante
  async function carregarVagas() {
    try {
      const resposta = await api.get("/vagas/GetAll");

      const minhasVagas = resposta.data.filter(
        (vaga) => vaga.idContratante?.id === idContratante
      );

      setVagas(minhasVagas);

      await carregarCandidaturas(minhasVagas);

      setErro("");
    } catch (error) {
      console.error("Erro ao carregar vagas:", error);
      setErro("Não foi possível carregar as vagas.");
    }
  }

  // Carregar prestadores e vagas ao iniciar
  useEffect(() => {
    buscarPrestadores();
    carregarVagas();
  }, []);

  // Aceitar candidatura
  async function aceitarCandidatura(idCandidatura) {
    try {
      await api.post(
        `/candidaturas/${idCandidatura}/aceitar/contratante/${idContratante}`
      );

      await carregarCandidaturas(vagas);

      alert("Candidatura aceita! Agendamento criado.");
    } catch (error) {
      console.error("Erro ao aceitar candidatura:", error);
      alert("Não foi possível aceitar a candidatura.");
    }
  }

  // Atualizar campos do formulário
  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }



  return (
    <>
      <div className="botoes">
        <Link to="/feedContratante">
          <div className="botao botaoSel">
            <img src="src/assets/feedFoto.png" alt="Feed" />
            Feed
          </div>
        </Link>

        <Link to="/perfilContratante">
          <div className="botao">
            <img src="src/assets/chatFoto.png" alt="Chat" />
            Chat
          </div>
        </Link>

        <Link to="/perfilContratante">
          <div className="botao">
            <img src="src/assets/perfilFoto.png" alt="Perfil" />
            Perfil
          </div>
        </Link>
      </div>

      <main className="conteudoC">
        <input
          type="search"
          placeholder="Pesquisar..."
          aria-label="Pesquisar"
        />

        {/* FILTROS */}
        <div className="filtro-boxC">
          <button
            type="button"
            className="filtro-botao"
            onClick={() => setFiltroAberto(!filtroAberto)}
            aria-expanded={filtroAberto}
          >
            <span
              className="icone-filtroC"
              aria-hidden="true"
            ></span>

            <span>
              {selecionados.length > 0
                ? selecionados.join(", ")
                : "Todos"}
            </span>
          </button>

          {filtroAberto && (
            <div className="filtro-painel">
              {Object.keys(tiposFiltro).map((tipo) => (
                <div key={tipo} className="filtro-tipo">
                  <button
                    type="button"
                    className={
                      "filtro-tipo-botao" +
                      (filtros[tipo] ? " ativo" : "")
                    }
                    onClick={() =>
                      setTipoAberto(
                        tipoAberto === tipo ? null : tipo
                      )
                    }
                  >
                    {tipo}
                  </button>

                  {tipoAberto === tipo && (
                    <div className="filtro-opcoes">
                      {tiposFiltro[tipo].map((op) => (
                        <button
                          type="button"
                          key={op}
                          className={
                            "filtro-opcao" +
                            (filtros[tipo] === op ? " sel" : "")
                          }
                          onClick={() =>
                            escolherOpcao(tipo, op)
                          }
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        
        <div className="lista-prestadores">
          {prestadores.map((p) => (
            <div className="prestador" key={p.id}>
              <p className="prestador-titulo">{p.nome || "Prestador"}</p>

              <div className="prestador-info">
                {p.estado && (
                  <p>Estado: {siglaParaEstado[p.estado] || p.estado}</p>
                )}

                {p.cidade && <p>Cidade: {p.cidade}</p>}

                <p>Nota: {p.avaliacoes ? p.avaliacoes : "Não avaliado"}</p>

                {p.cep && <p>CEP: {p.cep}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="lista-vagas">
          {vagas.map((vaga) => (
            <div className="vaga" key={vaga.id}>
              <h2>{vaga.tipoServico || "Serviço"}</h2>

              <p>{vaga.descricaoServicoVaga}</p>

              <p>
                Data:{" "}
                {vaga.dataHoraVaga
                  ? new Date(
                      vaga.dataHoraVaga
                    ).toLocaleString("pt-BR")
                  : "Não informada"}
              </p>

              <p>Local: {vaga.localizacao}</p>

              <p>
                Valor: R${" "}
                {Number(vaga.valor || 0).toFixed(2)}
              </p>

              <h3>Candidaturas recebidas</h3>

              {(candidaturasPorVaga[vaga.id] || []).length ===
              0 ? (
                <p>Nenhuma candidatura recebida.</p>
              ) : (
                (candidaturasPorVaga[vaga.id] || []).map(
                  (candidatura) => (
                    <div key={candidatura.id}>
                      <p>
                        Prestador:{" "}
                        {candidatura.prestador?.nome ||
                          "Não informado"}
                      </p>

                      <p>Status: {candidatura.status}</p>

                      {candidatura.status === "PENDENTE" && (
                        <button
                          type="button"
                          onClick={() =>
                            aceitarCandidatura(candidatura.id)
                          }
                        >
                          Aceitar candidatura
                        </button>
                      )}
                    </div>
                  )
                )
              )}
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

export default FeedContratante;
