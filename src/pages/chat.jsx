
import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./css/chat.css";
import api from "../services/api";

const contatosIniciais = [
    {
        id: 1,
        nome: "Usuário 1",
        servico: "Conserto de torneira",
        notificacoes: 2,
        status: "Pendente",
        mensagens: [
            {
                id: 1,
                autor: "outro",
                conteudo: "Olá! Gostaria de saber mais sobre o serviço.",
                horario: "10:30"
            },
            {
                id: 2,
                autor: "eu",
                conteudo: "Olá! Claro, posso ajudar.",
                horario: "10:32"
            }
        ]
    },
    {
        id: 2,
        nome: "Usuário 2",
        servico: "Instalação de chuveiro",
        notificacoes: 1,
        status: "Aceito",
        mensagens: []
    },
    {
        id: 3,
        nome: "Usuário 3",
        servico: "Reparo hidráulico",
        notificacoes: 0,
        status: "Pendente",
        mensagens: []
    },
    {
        id: 4,
        nome: "Usuário 4",
        servico: "Manutenção elétrica",
        notificacoes: 0,
        status: "Recusado",
        mensagens: []
    },
    {
        id: 5,
        nome: "Usuário 5",
        servico: "Pintura",
        notificacoes: 0,
        status: "Pendente",
        mensagens: []
    }
];

export default function Chat() {
    const location = useLocation();

    // O tipo de usuário será enviado pela página que abriu o chat.
    const tipoUsuario = location.state?.tipoUsuario || "contratante";

    const feedPath = tipoUsuario === "prestador"
        ? "/feedPrestador"
        : "/feedContratante";

    const perfilPath = tipoUsuario === "prestador"
        ? "/perfilPrestador"
        : "/perfilContratante";

    const [contatos, setContatos] = useState([]);
    const [contatoSelecionado, setContatoSelecionado] = useState(null);
    const [mensagem, setMensagem] = useState("");
    const [arquivo, setArquivo] = useState(null);

        useEffect(() => {
            async function carregarCandidaturas() {
                if (tipoUsuario !== "contratante") return;

                try {
                    const usuarioSalvo = JSON.parse(
                        localStorage.getItem("usuario") || "null"
                    );

                    if (!usuarioSalvo?.id || usuarioSalvo.tipo !== true) {
                        console.log("Entre como contratante.");
                        return;
                    }

                    const resposta = await api.get(
                        `/candidaturas/contratante/${usuarioSalvo.id}`
                    );

                    const contatosReais = resposta.data.map((candidatura) => ({
                        id: candidatura.id,
                        candidaturaId: candidatura.id,
                        nome: candidatura.prestador?.nome || "Prestador",
                        servico: candidatura.vaga?.tipoServico || "Serviço",
                        notificacoes: candidatura.status === "PENDENTE" ? 1 : 0,
                        status:
                            candidatura.status === "PENDENTE"
                                ? "Pendente"
                                : candidatura.status === "ACEITA"
                                ? "Aceito"
                                : "Recusado",
                        mensagens: []
                    }));

                    setContatos(contatosReais);
                    console.log(
                        "Candidaturas carregadas:",
                        contatosReais.length
                    );
                } catch (erro) {
                    console.error("Erro ao carregar candidaturas:", erro);
                }
            }

            carregarCandidaturas();
        }, [tipoUsuario]);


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

   
    async function alterarStatus(novoStatus) {
        if (!contatoSelecionado?.candidaturaId) return;

        let usuarioSalvo;

        try {
            usuarioSalvo = JSON.parse(
                localStorage.getItem("usuario") || "null"
            );
        } catch {
            alert("Faça login novamente.");
            return;
        }

        if (!usuarioSalvo?.id || usuarioSalvo.tipo !== true) {
            alert("Entre com uma conta de contratante.");
            return;
        }

        const idCandidatura = contatoSelecionado.candidaturaId;
        const idContratante = usuarioSalvo.id;

        const acao = novoStatus === "Aceito"
            ? "aceitar"
            : "recusar";

        try {
            const resposta = await api.post(
                `/candidaturas/${idCandidatura}/${acao}/contratante/${idContratante}`
            );

            const statusAtualizado =
                resposta.data.status === "ACEITA"
                    ? "Aceito"
                    : resposta.data.status === "RECUSADA"
                    ? "Recusado"
                    : "Pendente";

            setContatos(lista =>
                lista.map(contato =>
                    contato.id === idCandidatura
                        ? { ...contato, status: statusAtualizado }
                        : contato
                )
            );

            setContatoSelecionado(atual =>
                atual?.id === idCandidatura
                    ? { ...atual, status: statusAtualizado }
                    : atual
            );

            alert(
                statusAtualizado === "Aceito"
                    ? "Candidatura aceita! Agendamento criado."
                    : "Candidatura recusada."
            );

        } catch (erro) {
            console.error("Erro ao responder candidatura:", erro);
            alert("Não foi possível atualizar a candidatura.");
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
                            <span>{contato.servico}</span>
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
                                <span>{contatoSelecionado.servico}</span>
                            </div>

                        </header>

                        {/* SOLICITAÇÃO */}
                        <section className="solicitacao-card">

                            <strong>{contatoSelecionado.servico}</strong>

                            <p>Status: {contatoSelecionado.status}</p>
                                {contatoSelecionado.status === "Pendente" && (
                                <div className="solicitacao-botoes">

                                    <button
                                        className="aceitar"
                                        onClick={() => alterarStatus("Aceito")}
                                    >
                                        Aceitar
                                    </button>

                                    <button
                                        className="recusar"
                                        onClick={() => alterarStatus("Recusado")}
                                    >
                                        Recusar
                                    </button>

                                </div>
                            )}

                        </section>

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
