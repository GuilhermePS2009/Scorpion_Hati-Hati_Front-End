
import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./css/chat.css";
import api from "../services/api";

export default function Chat() {
    const location = useLocation();

   
    const usuarioLogado = (() => {
        try {
            return JSON.parse(
                localStorage.getItem("usuario") || "null"
            );
        } catch {
            return null;
        }
    })();

    const tipoUsuario = usuarioLogado?.tipo === false
        ? "prestador"
        : usuarioLogado?.tipo === true
            ? "contratante"
            : location.state?.tipoUsuario || "contratante";

    const feedPath = tipoUsuario === "prestador"
        ? "/feedPrestador"
        : "/feedContratante";

    const perfilPath = tipoUsuario === "prestador"
        ? "/perfilPrestador"
        : "/perfilContratante";

    const [contatos, setContatos] = useState([]);
    const [reagendamentos, setReagendamentos] = useState([]);
    const [agendamentosCancelados, setAgendamentosCancelados] = useState([]);
    const [contatoSelecionado, setContatoSelecionado] = useState(null);
    const [mensagem, setMensagem] = useState("");
    const [arquivo, setArquivo] = useState(null);
    const [mostrarFormularioPrivado, setMostrarFormularioPrivado] = useState(false);
    const [propostaPrivada, setPropostaPrivada] = useState({
        descricao: "",
        dataHora: "",
        duracao: "",
        valor: "",
        localServico: ""
    });

    
    useEffect(() => {
        async function carregarReagendamentos() {
            if (tipoUsuario !== "contratante") return;

            try {
                const usuario = JSON.parse(
                    localStorage.getItem("usuario") || "null"
                );

                if (!usuario?.id || usuario.tipo !== true) return;

                const resposta = await api.get(
                    `/reagendamentos/contratante/${usuario.id}`
                );

                setReagendamentos(resposta.data);

                console.log(
                    "Reagendamentos recebidos:",
                    resposta.data
                );

            } catch (erro) {
                console.error(
                    "Erro ao carregar reagendamentos:",
                    erro
                );
            }
        }

        carregarReagendamentos();
    }, [tipoUsuario]);


useEffect(() => {
    async function carregarCancelamentos() {
        if (tipoUsuario !== "contratante") return;

        try {
            const usuario = JSON.parse(
                localStorage.getItem("usuario") || "null"
            );

            if (!usuario?.id || usuario.tipo !== true) return;

            const resposta = await api.get(
                `/agendamentos/contratante/${usuario.id}`
            );

            const cancelados = resposta.data.filter(
                agendamento => agendamento.status === "CANCELADO"
            );

            setAgendamentosCancelados(cancelados);

        } catch (erro) {
            console.error(
                "Erro ao carregar cancelamentos:",
                erro
            );
        }
    }

    carregarCancelamentos();
}, [tipoUsuario]);



    // Um contato por pessoa, com todas as candidaturas e propostas na mesma conversa.
    useEffect(() => {
        let ativo = true;

        async function carregarConversas() {
            if (!usuarioLogado?.id) return;

            try {
                const grupos = new Map();

                function obterGrupo(idPessoa, nome) {
                    if (idPessoa == null) return null;
                    const chave = `${tipoUsuario}-${idPessoa}`;
                    if (!grupos.has(chave)) {
                        grupos.set(chave, {
                            id: chave,
                            nome: nome || (tipoUsuario === "contratante" ? "Prestador" : "Contratante"),
                            prestadorId: tipoUsuario === "contratante" ? idPessoa : usuarioLogado.id,
                            servico: "Conversa",
                            notificacoes: 0,
                            candidaturas: [],
                            propostas: [],
                            mensagens: []
                        });
                    }
                    return grupos.get(chave);
                }

                if (tipoUsuario === "contratante") {
                    const [candidaturasResposta, propostasResposta] = await Promise.all([
                        api.get(`/candidaturas/contratante/${usuarioLogado.id}`),
                        api.get(`/vagas-privadas/contratante/${usuarioLogado.id}`)
                    ]);

                    for (const candidatura of candidaturasResposta.data) {
                        const grupo = obterGrupo(candidatura.prestador?.id, candidatura.prestador?.nome);
                        if (!grupo) continue;
                        grupo.candidaturas.push({
                            id: candidatura.id,
                            servico: candidatura.vaga?.tipoServico || "Serviço",
                            status: candidatura.status
                        });
                        if (candidatura.status === "PENDENTE") grupo.notificacoes++;
                    }

                    for (const proposta of propostasResposta.data) {
                        const grupo = obterGrupo(proposta.idPrestadorDeServico?.id, proposta.idPrestadorDeServico?.nome);
                        if (!grupo) continue;
                        grupo.propostas.push({
                            id: proposta.id,
                            descricao: proposta.especificacaoSolicitacao,
                            status: proposta.statusSolicitacao,
                            dataHora: proposta.dataHora,
                            duracao: proposta.duracao,
                            valor: proposta.valor,
                            localServico: proposta.localServico
                        });
                    }
                } else if (tipoUsuario === "prestador") {
                    const resposta = await api.get(`/vagas-privadas/prestador/${usuarioLogado.id}`);
                    for (const proposta of resposta.data) {
                        const grupo = obterGrupo(proposta.idContratante?.id, proposta.idContratante?.nome);
                        if (!grupo) continue;
                        grupo.propostas.push({
                            id: proposta.id,
                            descricao: proposta.especificacaoSolicitacao,
                            status: proposta.statusSolicitacao,
                            dataHora: proposta.dataHora,
                            duracao: proposta.duracao,
                            valor: proposta.valor,
                            localServico: proposta.localServico
                        });
                        if (proposta.statusSolicitacao === "PENDENTE") grupo.notificacoes++;
                    }
                }

                if (ativo) {
                    setContatos(anteriores => Array.from(grupos.values()).map(grupo => {
                        const anterior = anteriores.find(item => item.id === grupo.id);
                        return { ...grupo, mensagens: anterior?.mensagens || [] };
                    }));
                }
            } catch (erro) {
                console.error("Erro ao carregar conversas:", erro);
            }
        }

        carregarConversas();
        return () => { ativo = false; };
    }, [tipoUsuario, usuarioLogado?.id]);

    // Mantém o contato aberto atualizado depois das respostas.
    useEffect(() => {
        if (!contatoSelecionado) return;
        const atualizado = contatos.find(item => item.id === contatoSelecionado.id);
        if (atualizado && atualizado !== contatoSelecionado) {
            setContatoSelecionado(atualizado);
        }
    }, [contatos]);

    const imagemRef = useRef(null);
    const arquivoRef = useRef(null);

    function abrirConversa(contato) {
        setContatoSelecionado(contato);

        setContatos(lista =>
            lista.map(item =>
                item.id === contato.id
                    ? { ...item, notificacoes: 0 }
                    : item
            )
        );
    }

    function atualizarConversa(novaMensagem) {
        setContatos(lista =>
            lista.map(item =>
                item.id === contatoSelecionado.id
                    ? {
                        ...item,
                        mensagens: [...item.mensagens, novaMensagem]
                    }
                    : item
            )
        );

        setContatoSelecionado(atual => ({
            ...atual,
            mensagens: [...atual.mensagens, novaMensagem]
        }));
    }

    function enviarMensagem() {
        if (!mensagem.trim() || !contatoSelecionado) return;

        const novaMensagem = {
            id: Date.now(),
            autor: "eu",
            conteudo: mensagem,
            horario: new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            })
        };

        atualizarConversa(novaMensagem);
        setMensagem("");
    }

    function selecionarArquivo(event) {
        const selecionado = event.target.files[0];

        if (selecionado) {
            setArquivo({
                arquivo: selecionado,
                url: URL.createObjectURL(selecionado)
            });
        }

        event.target.value = "";
    }

    function enviarArquivo() {
        if (!arquivo || !contatoSelecionado) return;

        const novaMensagem = {
            id: Date.now(),
            autor: "eu",
            tipo: arquivo.arquivo.type.startsWith("image/")
                ? "imagem"
                : "arquivo",
            nome: arquivo.arquivo.name,
            url: arquivo.url,
            horario: new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            })
        };

        atualizarConversa(novaMensagem);
        setArquivo(null);
    }

   
    async function alterarStatus(idCandidatura, novoStatus) {
        if (!idCandidatura || usuarioLogado?.tipo !== true || !contatoSelecionado) return;
        const acao = novoStatus === "ACEITA" ? "aceitar" : "recusar";
        const contatoId = contatoSelecionado.id;

        try {
            const resposta = await api.post(
                `/candidaturas/${idCandidatura}/${acao}/contratante/${usuarioLogado.id}`
            );
            setContatos(lista => lista.map(contato => contato.id === contatoId
                ? { ...contato, candidaturas: contato.candidaturas.map(c => c.id === idCandidatura
                    ? { ...c, status: resposta.data.status }
                    : c) }
                : contato));
            alert(novoStatus === "ACEITA"
                ? "Candidatura aceita! Agendamento criado."
                : "Candidatura recusada.");
        } catch (erro) {
            console.error("Erro ao responder candidatura:", erro);
            alert("Não foi possível responder à candidatura.");
        }
    }

    async function responderPropostaPrivada(idProposta, acao) {
        if (!idProposta || usuarioLogado?.tipo !== false || !contatoSelecionado) return;
        const contatoId = contatoSelecionado.id;

        try {
            const resposta = await api.post(
                `/vagas-privadas/${idProposta}/${acao}/prestador/${usuarioLogado.id}`
            );
            setContatos(lista => lista.map(contato => contato.id === contatoId
                ? { ...contato, propostas: contato.propostas.map(p => p.id === idProposta
                    ? { ...p, status: resposta.data.statusSolicitacao }
                    : p) }
                : contato));
            alert(acao === "aceitar"
                ? "Proposta aceita! Agendamento criado."
                : "Proposta recusada.");
        } catch (erro) {
            console.error("Erro ao responder proposta privada:", erro);
            alert("Não foi possível responder à proposta.");
        }
    }


    async function responderReagendamento(idReagendamento, acao) {
        let usuario;

        try {
            usuario = JSON.parse(
                localStorage.getItem("usuario") || "null"
            );
        } catch {
            alert("Faça login novamente.");
            return;
        }

        if (!usuario?.id || usuario.tipo !== true) {
            alert("Entre com uma conta de contratante.");
            return;
        }

        try {
            const resposta = await api.post(
                `/reagendamentos/${idReagendamento}/${acao}/contratante/${usuario.id}`
            );

            setReagendamentos(lista =>
                lista.map(pedido =>
                    pedido.id === idReagendamento
                        ? resposta.data
                        : pedido
                )
            );

            alert(
                acao === "aceitar"
                    ? "Reagendamento aprovado! O calendário foi atualizado."
                    : "Reagendamento recusado. A data original foi mantida."
            );

        } catch (erro) {
            console.error("Erro ao responder reagendamento:", erro);
            alert("Não foi possível responder ao reagendamento.");
        }
    }


    return (
        <div className={`chat-container ${contatoSelecionado ? "conversa-aberta" : ""}`}>

            {/* MENU LATERAL */}
            <aside className="chat-sidebar">

                <Link to={feedPath} className="sidebar-item">
                    <img src="/src/assets/feedFoto.png" alt="" />
                    <span>Feed</span>
                </Link>

                <Link
                    to="/chat"
                    state={{ tipoUsuario }}
                    className="sidebar-item active"
                >
                    <img src="/src/assets/chatFoto.png" alt="" />
                    <span>Chat</span>
                </Link>

                <Link to={perfilPath} className="sidebar-item">
                    <img src="/src/assets/perfilFoto.png" alt="" />
                    <span>Perfil</span>
                </Link>

            </aside>

            {/* LISTA DE CONTATOS */}
            <section className="chat-contatos">

                <div className="contatos-header">
                    <h2>Conversas</h2>
                </div>

                {contatos.map(contato => (
                    <button
                        key={contato.id}
                        className={`contato-item ${
                            contatoSelecionado?.id === contato.id
                                ? "contato-selecionado"
                                : ""
                        }`}
                        onClick={() => abrirConversa(contato)}
                    >
                        <div className="contato-avatar">
                            {contato.nome.charAt(0)}
                        </div>

                        <div className="contato-info">
                            <strong>{contato.nome}</strong>
                            <span>{contato.propostas.at(-1)?.descricao || contato.candidaturas.at(-1)?.servico || "Conversa"}</span>
                        </div>

                        {contato.notificacoes > 0 && (
                            <div className="contato-notificacao">
                                <small>{contato.notificacoes}</small>
                            </div>
                        )}
                    </button>
                ))}

            </section>

            {/* ÁREA DA CONVERSA */}
            <main className="chat-conversa">

                {contatoSelecionado ? (
                    <>

                        <header className="conversa-header">

                            <button
                                className="voltar-contatos"
                                onClick={() => setContatoSelecionado(null)}
                            >
                                ←
                            </button>

                            <div className="contato-avatar">
                                {contatoSelecionado.nome.charAt(0)}
                            </div>

                            <div>
                                <strong>{contatoSelecionado.nome}</strong>
                                <span>Propostas e serviços</span>
                            </div>

                        </header>


                        {/* CRIAR VAGA PRIVADA */}
                        {tipoUsuario === "contratante" &&
                            contatoSelecionado?.prestadorId && (
                                <div style={{ padding: "12px 20px" }}>
                                    <button
                                        type="button"
                                        
                                            onClick={() => setMostrarFormularioPrivado(true)}

                                        style={{
                                            backgroundColor: "#7c3aed",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "8px",
                                            padding: "12px 18px",
                                            cursor: "pointer",
                                            fontWeight: "bold"
                                        }}
                                    >
                                        + Criar vaga privada
                                    </button>
                                </div>
                            )}


                        {mostrarFormularioPrivado && (
                            <div style={{
                                padding: "20px",
                                margin: "12px 20px",
                                border: "1px solid #ddd",
                                borderRadius: "12px",
                                backgroundColor: "#f9f7ff"
                            }}>
                                <h3>Nova vaga privada</h3>

                                
                                    <form onSubmit={async (e) => {
                                        e.preventDefault();

                                        let usuarioSalvo;

                                        try {
                                            usuarioSalvo = JSON.parse(
                                                localStorage.getItem("usuario") || "null"
                                            );
                                        } catch {
                                            alert("Faça login novamente.");
                                            return;
                                        }

                                        if (usuarioSalvo?.tipo !== true || !usuarioSalvo?.id) {
                                            alert("Entre com uma conta de contratante.");
                                            return;
                                        }

                                        if (!contatoSelecionado?.prestadorId) {
                                            alert("Prestador não identificado.");
                                            return;
                                        }

                                        try {
                                            const resposta = await api.post(
                                                `/vagas-privadas/contratante/${usuarioSalvo.id}/prestador/${contatoSelecionado.prestadorId}`,
                                                {
                                                    descricao: propostaPrivada.descricao,
                                                    dataHora: propostaPrivada.dataHora,
                                                    duracao: propostaPrivada.duracao,
                                                    valor: Number(propostaPrivada.valor),
                                                    localServico: propostaPrivada.localServico
                                                }
                                            );

                                            const enviada = resposta.data;
                                             const contatoId = contatoSelecionado.id;
                                             setContatos(lista => lista.map(contato => contato.id === contatoId
                                                 ? { ...contato, propostas: [...contato.propostas, {
                                                     id: enviada.id,
                                                     descricao: enviada.especificacaoSolicitacao,
                                                     status: enviada.statusSolicitacao,
                                                     dataHora: enviada.dataHora,
                                                     duracao: enviada.duracao,
                                                     valor: enviada.valor,
                                                     localServico: enviada.localServico
                                                 }] }
                                                 : contato));

                                             alert("Proposta privada enviada com sucesso!");

                                            setMostrarFormularioPrivado(false);
                                            setPropostaPrivada({
                                                descricao: "",
                                                dataHora: "",
                                                duracao: "",
                                                valor: "",
                                                localServico: ""
                                            });

                                        } catch (erro) {
                                            console.error("Erro ao enviar vaga privada:", erro);
                                            alert("Não foi possível enviar a proposta.");
                                        }
                                    }}>

                                    <label htmlFor="descricaoPrivada">Descrição do serviço</label>
                                    <textarea
                                        id="descricaoPrivada"
                                        required
                                        maxLength={255}
                                        value={propostaPrivada.descricao}
                                        onChange={(e) => setPropostaPrivada({
                                            ...propostaPrivada,
                                            descricao: e.target.value
                                        })}
                                        style={{ display: "block", width: "100%", marginBottom: "12px" }}
                                    />

                                    <label htmlFor="dataHoraPrivada">Data e horário</label>
                                    <input
                                        id="dataHoraPrivada"
                                        type="datetime-local"
                                        required
                                        value={propostaPrivada.dataHora}
                                        onChange={(e) => setPropostaPrivada({
                                            ...propostaPrivada,
                                            dataHora: e.target.value
                                        })}
                                        style={{ display: "block", marginBottom: "12px" }}
                                    />

                                    <label htmlFor="duracaoPrivada">Duração do serviço</label>
                                    <input
                                        id="duracaoPrivada"
                                        type="text"
                                        placeholder="Ex.: 4 horas"
                                        required
                                        value={propostaPrivada.duracao}
                                        onChange={(e) => setPropostaPrivada({
                                            ...propostaPrivada,
                                            duracao: e.target.value
                                        })}
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            marginBottom: "12px"
                                        }}
                                    />

                                    <label htmlFor="valorPrivada">Valor do serviço (R$)</label>
                                    <input
                                        id="valorPrivada"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        placeholder="Ex.: 200"
                                        required
                                        value={propostaPrivada.valor}
                                        onChange={(e) => setPropostaPrivada({
                                            ...propostaPrivada,
                                            valor: e.target.value
                                        })}
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            marginBottom: "12px"
                                        }}
                                    />

                                    <label htmlFor="localPrivada">Local do serviço</label>
                                    <input
                                        id="localPrivada"
                                        type="text"
                                        placeholder="Endereço do atendimento"
                                        required
                                        value={propostaPrivada.localServico}
                                        onChange={(e) => setPropostaPrivada({
                                            ...propostaPrivada,
                                            localServico: e.target.value
                                        })}
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            marginBottom: "16px"
                                        }}
                                    />

                                    <button type="submit">Enviar proposta</button>

                                    <button
                                        type="button"
                                        onClick={() => setMostrarFormularioPrivado(false)}
                                        style={{ marginLeft: "10px" }}
                                    >
                                        Cancelar
                                    </button>
                                </form>
                            </div>
                        )}


                        {/* HISTÓRICO DAS PROPOSTAS E CANDIDATURAS DESTA PESSOA */}
                        <section style={{ padding: "12px 20px", display: "grid", gap: "12px" }}>
                            {contatoSelecionado.candidaturas.map(candidatura => (
                                <div className="solicitacao-card" key={`candidatura-${candidatura.id}`}>
                                    <strong>Vaga pública: {candidatura.servico}</strong>
                                    <p>Status: {candidatura.status}</p>
                                    {tipoUsuario === "contratante" && candidatura.status === "PENDENTE" && (
                                        <div className="solicitacao-botoes">
                                            <button className="aceitar" onClick={() => alterarStatus(candidatura.id, "ACEITA")}>Aceitar</button>
                                            <button className="recusar" onClick={() => alterarStatus(candidatura.id, "RECUSADA")}>Recusar</button>
                                        </div>
                                    )}
                                </div>
                            ))}
                            {contatoSelecionado.propostas.map(proposta => (
                                <div className="solicitacao-card" key={`proposta-${proposta.id}`}>
                                    <strong>Proposta privada: {proposta.descricao}</strong>
                                    <p>Status: {proposta.status}</p>
                                    <p>Data: {proposta.dataHora ? new Date(proposta.dataHora).toLocaleString("pt-BR") : "Não informada"}</p>
                                    <p>Duração: {proposta.duracao || "Não informada"}</p>
                                    <p>Valor: {proposta.valor != null ? Number(proposta.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "Não informado"}</p>
                                    <p>Local: {proposta.localServico || "Não informado"}</p>
                                    {tipoUsuario === "prestador" && proposta.status === "PENDENTE" && (
                                        <div className="solicitacao-botoes">
                                            <button className="aceitar" onClick={() => responderPropostaPrivada(proposta.id, "aceitar")}>Aceitar proposta</button>
                                            <button className="recusar" onClick={() => responderPropostaPrivada(proposta.id, "recusar")}>Recusar proposta</button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </section>

                        {/* PEDIDOS DE REAGENDAMENTO */}
                        {reagendamentos
                            .filter((pedido) =>
                                String(pedido.agendamento?.idPrestadorDeServico?.id) ===
                                String(contatoSelecionado?.prestadorId)
                            )
                            .map((pedido) => (
                                <div
                                    key={`reagendamento-${pedido.id}`}
                                    className="solicitacao-card"
                                    style={{ margin: "12px 20px", padding: "16px" }}
                                >
                                    <h3>Solicitação de reagendamento</h3>

                                    <p>
                                        Data atual:{" "}
                                        {new Date(
                                            pedido.agendamento.dataHoraAgendamento
                                        ).toLocaleString("pt-BR")}
                                    </p>

                                    <p>
                                        Nova data:{" "}
                                        {new Date(pedido.novaDataHora)
                                            .toLocaleString("pt-BR")}
                                    </p>

                                    <p>Status: {pedido.statusReagendamento}</p>

                                    {tipoUsuario === "contratante" &&
                                        pedido.statusReagendamento === "PENDENTE" && (
                                            <div className="solicitacao-botoes">
                                                <button
                                                    type="button"
                                                    className="aceitar"
                                                   onClick={() => responderReagendamento(pedido.id, "aceitar")}
                                                >
                                                    Aceitar nova data
                                                </button>

                                                <button
                                                    type="button"
                                                    className="recusar"
                                                   onClick={() => responderReagendamento(pedido.id, "recusar")}
                                                >
                                                    Recusar nova data
                                                </button>
                                            </div>
                                        )}
                                </div>
                            ))}



                        
                        {/* NOTIFICAÇÕES DE CANCELAMENTO */}
                        {tipoUsuario === "contratante" &&
                            agendamentosCancelados
                                .filter((agendamento) =>
                                    String(agendamento.idPrestador) ===
                                    String(contatoSelecionado?.prestadorId)
                                )
                                .map((agendamento) => (
                                    <div
                                        key={`cancelamento-${agendamento.id}`}
                                        className="solicitacao-card"
                                        style={{
                                            margin: "12px 20px",
                                            padding: "16px"
                                        }}
                                    >
                                        <h3>Serviço cancelado</h3>

                                        <p>
                                            O prestador cancelou o serviço:
                                            <strong> {agendamento.descricao || "Serviço"}</strong>
                                        </p>

                                        <p>
                                            Data do serviço:{" "}
                                            {new Date(agendamento.dataHora)
                                                .toLocaleString("pt-BR")}
                                        </p>

                                        <p>Status: CANCELADO</p>
                                    </div>
                                ))}

                        {/* MENSAGENS */}
                        <section className="mensagens-area">

                            {contatoSelecionado.mensagens.map(msg => (
                                <div
                                    key={msg.id}
                                    className={`mensagem ${
                                        msg.autor === "eu"
                                            ? "mensagem-enviada"
                                            : "mensagem-recebida"
                                    }`}
                                >

                                    {msg.tipo === "imagem" ? (
                                        <img
                                            src={msg.url}
                                            alt={msg.nome}
                                            className="imagem-mensagem"
                                        />
                                    ) : msg.tipo === "arquivo" ? (
                                        <a
                                            href={msg.url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            📎 {msg.nome}
                                        </a>
                                    ) : (
                                        <p>{msg.conteudo}</p>
                                    )}

                                    <small>{msg.horario}</small>

                                </div>
                            ))}

                        </section>

                        {/* ARQUIVO SELECIONADO */}
                        {arquivo && (
                            <div className="arquivo-selecionado">

                                <span>📎 {arquivo.arquivo.name}</span>

                                <button onClick={() => setArquivo(null)}>
                                    ✕
                                </button>

                                <button onClick={enviarArquivo}>
                                    Enviar anexo
                                </button>

                            </div>
                        )}

                        {/* ENVIO DE MENSAGENS */}
                        <footer className="chat-input-area">

                            <input
                                type="file"
                                accept="image/*"
                                hidden
                                ref={imagemRef}
                                onChange={selecionarArquivo}
                            />

                            <input
                                type="file"
                                hidden
                                ref={arquivoRef}
                                onChange={selecionarArquivo}
                            />

                            <button
                                className="anexo-botao"
                                title="Enviar imagem"
                                onClick={() => imagemRef.current.click()}
                            >
                                ▧
                            </button>

                            <button
                                className="anexo-botao"
                                title="Enviar arquivo"
                                onClick={() => arquivoRef.current.click()}
                            >
                                📎
                            </button>

                            <input
                                type="text"
                                placeholder="Digite uma mensagem..."
                                value={mensagem}
                                onChange={e => setMensagem(e.target.value)}
                                onKeyDown={e => {
                                    if (e.key === "Enter") enviarMensagem();
                                }}
                            />

                            <button
                                className="enviar-botao"
                                onClick={enviarMensagem}
                            >
                                ➤
                            </button>

                        </footer>

                    </>
                ) : (

                    <div className="chat-vazio">
                        <span>✉</span>
                        <h2>Suas conversas</h2>
                        <p>Selecione uma conversa para começar.</p>
                    </div>

                )}

            </main>

        </div>
    );
}
