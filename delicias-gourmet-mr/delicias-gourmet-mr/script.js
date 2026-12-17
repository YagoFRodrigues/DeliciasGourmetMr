/* ==========================================================================
   Delícias Gourmet MR — lógica do site
   --------------------------------------------------------------------------
   Você NÃO precisa mexer aqui para atualizar cardápio, preços ou contato:
   tudo isso fica em cardapio.js.

   Organização (módulos dentro de um único arquivo, funciona até abrindo o
   index.html direto do computador, sem servidor):
     Util        formatação de dinheiro e datas
     Catalogo    leitura dos dados de cardapio.js
     Sacola      estado da encomenda (salvo no navegador)
     Vitrine     filtros e cartões do cardápio
     SacolaUI    painel da sacola, totais e formulário
     WhatsApp    montagem e envio da mensagem
   ========================================================================== */

(() => {
  "use strict";

  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  /* ------------------------------------------------------------------ Util */
  const Util = {
    moeda: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }),
    dinheiro(v) { return Util.moeda.format(v || 0); },

    /** Data local no formato AAAA-MM-DD (usado pelo <input type="date">). */
    isoLocal(data) {
      const p = (n) => String(n).padStart(2, "0");
      return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
    },
    hojeMaisDias(dias) {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() + dias);
      return d;
    },
    /** "2026-12-20" → "20/12/2026 (domingo)" */
    dataPorExtenso(iso) {
      if (!iso) return "";
      const [a, m, d] = iso.split("-").map(Number);
      const data = new Date(a, m - 1, d, 12);
      const semana = data.toLocaleDateString("pt-BR", { weekday: "long" });
      return `${data.toLocaleDateString("pt-BR")} (${semana})`;
    },
    plural(qtd, unidade) {
      if (unidade === "un") return `${qtd} un.`;
      return `${qtd} ${unidade}${qtd === 1 ? "" : "s"}`;
    },
    escapar(txt) {
      return String(txt).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },
  };

  /* -------------------------------------------------------------- Catalogo */
  const Catalogo = {
    config: typeof CONFIG !== "undefined" ? CONFIG : {},
    categorias: typeof CATEGORIAS !== "undefined" ? CATEGORIAS : [],
    itens: (typeof CARDAPIO !== "undefined" ? CARDAPIO : []).filter((i) => i.ativo !== false),
    galeria: typeof GALERIA !== "undefined" ? GALERIA : [],

    porId(id) { return Catalogo.itens.find((i) => i.id === id); },
    passo(item) { return Math.max(1, Number(item.passo) || 1); },
    minimo(item) { return Math.max(1, Number(item.quantidadeMinima) || 1); },
    percentualSinal() { return Number(Catalogo.config.percentualSinal) || 50; },
  };

  /* ---------------------------------------------------------------- Sacola */
  const Sacola = {
    CHAVE: "dg-mr-sacola-v1",
    itens: {}, // { idDoDoce: quantidade }
    ouvintes: [],

    carregar() {
      try {
        const salvo = JSON.parse(localStorage.getItem(Sacola.CHAVE) || "{}");
        // Ignora doces que saíram do cardápio e corrige quantidades abaixo do mínimo
        for (const [id, qtd] of Object.entries(salvo)) {
          const item = Catalogo.porId(id);
          if (item) Sacola.itens[id] = Math.max(Catalogo.minimo(item), Number(qtd) || 0);
        }
      } catch { /* navegador sem armazenamento: a sacola só não fica salva */ }
    },
    salvar() {
      try { localStorage.setItem(Sacola.CHAVE, JSON.stringify(Sacola.itens)); } catch { /* ignorado */ }
    },
    mudou() { Sacola.salvar(); Sacola.ouvintes.forEach((fn) => fn()); },
    aoMudar(fn) { Sacola.ouvintes.push(fn); },

    adicionar(id) {
      const item = Catalogo.porId(id);
      if (!item) return;
      Sacola.itens[id] = Sacola.itens[id] ? Sacola.itens[id] + Catalogo.passo(item) : Catalogo.minimo(item);
      Sacola.mudou();
    },
    alterar(id, direcao) {
      const item = Catalogo.porId(id);
      if (!item || !Sacola.itens[id]) return;
      const nova = Sacola.itens[id] + direcao * Catalogo.passo(item);
      if (nova < Catalogo.minimo(item)) return; // nunca abaixo do mínimo; use "remover"
      Sacola.itens[id] = nova;
      Sacola.mudou();
    },
    remover(id) { delete Sacola.itens[id]; Sacola.mudou(); },
    limpar() { Sacola.itens = {}; Sacola.mudou(); },

    linhas() {
      return Object.entries(Sacola.itens)
        .map(([id, qtd]) => ({ item: Catalogo.porId(id), qtd }))
        .filter((l) => l.item)
        .map((l) => ({ ...l, subtotal: l.qtd * (Number(l.item.preco) || 0) }));
    },
    quantidadeItens() { return Sacola.linhas().length; },
    total() { return Sacola.linhas().reduce((s, l) => s + l.subtotal, 0); },
    sinal() { return Sacola.total() * (Catalogo.percentualSinal() / 100); },

    /** Maior prazo entre os itens escolhidos e o prazo geral da loja. */
    antecedencia() {
      const geral = Number(Catalogo.config.antecedenciaMinimaDias) || 0;
      return Sacola.linhas().reduce((max, l) => Math.max(max, Number(l.item.antecedenciaDias) || 0), geral);
    },
  };

  /* ------------------------------------------------------- Config na página */
  function aplicarConfig() {
    const c = Catalogo.config;
    $$("[data-config]").forEach((el) => {
      const valor = c[el.dataset.config];
      if (valor !== undefined && valor !== null && valor !== "") el.textContent = valor;
    });

    const textoEntrega = c.taxaEntrega != null
      ? `Entrega com taxa de ${Util.dinheiro(c.taxaEntrega)}.`
      : c.textoEntrega || "Entrega com taxa a consultar.";
    $$("[data-texto-entrega], [data-dica-entrega]").forEach((el) => (el.textContent = textoEntrega));

    const linkWpp = `https://wa.me/${c.whatsapp}`;
    $$("[data-link-whatsapp]").forEach((a) => (a.href = linkWpp));

    const insta = (c.instagram || "").replace("@", "").trim();
    const itemInsta = $("[data-item-instagram]");
    if (!insta || insta === "SEU_INSTAGRAM") {
      itemInsta?.remove();
    } else {
      $("[data-link-instagram]").href = `https://instagram.com/${insta}`;
      $("[data-link-instagram]").textContent = `Instagram @${insta}`;
    }

    if (c.precosDeExemplo) $("[data-aviso-precos]").hidden = false;
  }

  /* --------------------------------------------------------------- Vitrine */
  const Vitrine = {
    categoriaAtual: "todos",

    iniciar() {
      const filtros = $("[data-filtros]");
      const opcoes = [{ id: "todos", nome: "Todos" }, ...Catalogo.categorias.filter(
        (cat) => Catalogo.itens.some((i) => i.categoria === cat.id),
      )];
      filtros.innerHTML = opcoes.map((cat) =>
        `<button class="filtro" type="button" data-categoria="${cat.id}" aria-pressed="${cat.id === "todos"}">${Util.escapar(cat.nome)}</button>`,
      ).join("");
      filtros.addEventListener("click", (e) => {
        const botao = e.target.closest("[data-categoria]");
        if (botao) Vitrine.filtrar(botao.dataset.categoria);
      });

      $("[data-vitrine]").addEventListener("click", (e) => {
        const botao = e.target.closest("[data-adicionar]");
        if (!botao) return;
        const id = botao.dataset.adicionar;
        if (Sacola.itens[id]) { SacolaUI.abrir(); return; }
        Sacola.adicionar(id);
        SacolaUI.avisar(botao, Catalogo.porId(id));
      });

      Vitrine.renderizar();
      Sacola.aoMudar(Vitrine.atualizarBotoes);
    },

    filtrar(id) {
      Vitrine.categoriaAtual = id;
      $$("[data-categoria]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.categoria === id)));
      const cat = Catalogo.categorias.find((c) => c.id === id);
      $("[data-descricao-categoria]").textContent = cat ? cat.descricao : "";
      Vitrine.renderizar();
    },

    renderizar() {
      const lista = Vitrine.categoriaAtual === "todos"
        ? Catalogo.itens
        : Catalogo.itens.filter((i) => i.categoria === Vitrine.categoriaAtual);

      $("[data-vitrine]").innerHTML = lista.map((item) => {
        const unidade = item.unidade || "un";
        return `
        <li class="doce">
          <img class="doce__foto onda-baixo" src="${Util.escapar(item.foto)}" alt="${Util.escapar(item.nome)}" loading="lazy" width="400" height="300">
          <div class="doce__corpo">
            <h3 class="doce__nome">${Util.escapar(item.nome)}</h3>
            <p class="doce__descricao">${Util.escapar(item.descricao || "")}</p>
            <p class="doce__info">
              <span>Mínimo ${Util.plural(Catalogo.minimo(item), unidade)}</span>
              <span>Pedir com ${item.antecedenciaDias || Catalogo.config.antecedenciaMinimaDias} dias</span>
            </p>
            <div class="doce__rodape">
              <p class="doce__preco">${Util.dinheiro(item.preco)} <small>/${unidade === "un" ? "un." : unidade}</small></p>
              <button class="doce__adicionar" type="button" data-adicionar="${item.id}" aria-label="Adicionar ${Util.escapar(item.nome)} à encomenda">Adicionar</button>
            </div>
          </div>
        </li>`;
      }).join("");
      Vitrine.atualizarBotoes();
    },

    atualizarBotoes() {
      $$("[data-adicionar]").forEach((b) => {
        const naSacola = Boolean(Sacola.itens[b.dataset.adicionar]);
        const nome = Catalogo.porId(b.dataset.adicionar)?.nome || "";
        b.dataset.naSacola = String(naSacola);
        b.textContent = naSacola ? "Na sacola" : "Adicionar";
        b.setAttribute("aria-label", naSacola ? `${nome} já está na sacola. Abrir sacola` : `Adicionar ${nome} à encomenda`);
      });
    },
  };

  /* -------------------------------------------------------------- SacolaUI */
  const SacolaUI = {
    dialog: null,
    form: null,

    iniciar() {
      SacolaUI.dialog = $("[data-sacola]");
      SacolaUI.form = $("[data-form-sacola]");

      $$("[data-abrir-sacola]").forEach((b) => b.addEventListener("click", SacolaUI.abrir));
      $$("[data-fechar-sacola]").forEach((b) => b.addEventListener("click", () => {
        SacolaUI.fechar();
        if (b.hasAttribute("data-ir-cardapio")) $("#cardapio").scrollIntoView();
      }));
      // Clique fora do painel fecha (no fundo escurecido)
      SacolaUI.dialog.addEventListener("click", (e) => { if (e.target === SacolaUI.dialog) SacolaUI.fechar(); });

      $("[data-sacola-itens]").addEventListener("click", (e) => {
        const b = e.target.closest("button[data-acao]");
        if (!b) return;
        const id = b.dataset.id;
        if (b.dataset.acao === "mais") Sacola.alterar(id, +1);
        if (b.dataset.acao === "menos") Sacola.alterar(id, -1);
        if (b.dataset.acao === "remover") Sacola.remover(id);
      });

      // Entrega x retirada
      SacolaUI.form.addEventListener("change", (e) => {
        if (e.target.name === "recebimento") {
          $("[data-campo-endereco]").hidden = e.target.value !== "Entrega";
        }
      });
      SacolaUI.form.addEventListener("input", () => { $("[data-erro]").hidden = true; });
      SacolaUI.form.addEventListener("submit", (e) => { e.preventDefault(); WhatsApp.enviar(); });

      SacolaUI.restaurarRascunho();
      SacolaUI.form.addEventListener("input", SacolaUI.salvarRascunho);

      Sacola.aoMudar(SacolaUI.renderizar);
      SacolaUI.renderizar();
    },

    abrir() {
      if (typeof SacolaUI.dialog.showModal === "function") SacolaUI.dialog.showModal();
      else SacolaUI.dialog.setAttribute("open", "");
      document.body.style.overflow = "hidden";
    },
    fechar() {
      if (typeof SacolaUI.dialog.close === "function") SacolaUI.dialog.close();
      else SacolaUI.dialog.removeAttribute("open");
      document.body.style.overflow = "";
    },

    /** Pequena confirmação visual ao adicionar, sem abrir a sacola. */
    avisar(botao, item) {
      botao.textContent = `+ ${Util.plural(Catalogo.minimo(item), item.unidade || "un")}`;
      setTimeout(Vitrine.atualizarBotoes, 1400);
    },

    renderizar() {
      const linhas = Sacola.linhas();
      const vazia = linhas.length === 0;

      $("[data-sacola-vazia]").hidden = !vazia;
      $("[data-sacola-detalhes]").hidden = vazia;

      $("[data-sacola-itens]").innerHTML = linhas.map(({ item, qtd, subtotal }) => {
        const no = qtd <= Catalogo.minimo(item);
        const unidade = item.unidade || "un";
        return `
        <li class="item">
          <img class="item__foto" src="${Util.escapar(item.foto)}" alt="" width="64" height="64">
          <div class="item__topo">
            <span class="item__nome">${Util.escapar(item.nome)}</span>
            <span class="item__subtotal">${Util.dinheiro(subtotal)}</span>
          </div>
          <div class="item__controles">
            <div class="passo-qtd">
              <button type="button" data-acao="menos" data-id="${item.id}" ${no ? "disabled" : ""} aria-label="Diminuir ${Util.escapar(item.nome)}">−</button>
              <output aria-live="polite">${qtd}</output>
              <button type="button" data-acao="mais" data-id="${item.id}" aria-label="Aumentar ${Util.escapar(item.nome)}">+</button>
            </div>
            <button class="remover" type="button" data-acao="remover" data-id="${item.id}">Remover</button>
          </div>
          <p class="item__meta">${Util.dinheiro(item.preco)} por ${unidade === "un" ? "unidade" : unidade} · mínimo ${Util.plural(Catalogo.minimo(item), unidade)}, de ${Catalogo.passo(item)} em ${Catalogo.passo(item)}</p>
        </li>`;
      }).join("");

      // Totais
      $("[data-total]").textContent = Util.dinheiro(Sacola.total());
      $("[data-sinal]").textContent = Util.dinheiro(Sacola.sinal());
      const c = Catalogo.config;
      const notas = [];
      if (c.precosDeExemplo) notas.push("Valores de exemplo.");
      notas.push("Estimativa sem taxa de entrega; o valor final é confirmado no WhatsApp.");
      $("[data-nota-resumo]").textContent = notas.join(" ");

      // Data mínima conforme os doces escolhidos
      const dias = Sacola.antecedencia();
      const minima = Util.isoLocal(Util.hojeMaisDias(dias));
      const campoData = $("[data-campo-data]");
      campoData.min = minima;
      $("[data-dica-data]").textContent =
        `Data mais próxima para estes doces: ${Util.dataPorExtenso(minima)}, pelo prazo de ${dias} dias de produção. A confirmação depende da agenda.`;

      // Contadores
      const n = Sacola.quantidadeItens();
      $$("[data-contador]").forEach((el) => { el.hidden = n === 0; el.textContent = n; });
      $("[data-abrir-sacola].botao-sacola").setAttribute("aria-label", n ? `Abrir sacola de encomenda, ${n} ${n === 1 ? "sabor" : "sabores"}` : "Abrir sacola de encomenda");
      const flutuante = $("[data-sacola-flutuante]");
      flutuante.hidden = n === 0;
      $("[data-total-flutuante]").textContent = Util.dinheiro(Sacola.total());
      $("[data-rotulo-flutuante]").textContent = `Ver encomenda (${n})`;
    },

    /* Guarda nome/observações enquanto o cliente navega (só neste navegador) */
    CHAVE_RASCUNHO: "dg-mr-rascunho-v1",
    salvarRascunho() {
      try {
        const dados = Object.fromEntries(new FormData(SacolaUI.form));
        localStorage.setItem(SacolaUI.CHAVE_RASCUNHO, JSON.stringify(dados));
      } catch { /* ignorado */ }
    },
    restaurarRascunho() {
      try {
        const dados = JSON.parse(localStorage.getItem(SacolaUI.CHAVE_RASCUNHO) || "{}");
        for (const [nome, valor] of Object.entries(dados)) {
          const campos = SacolaUI.form.elements[nome];
          if (!campos) continue;
          if (campos instanceof RadioNodeList) {
            [...campos].forEach((r) => (r.checked = r.value === valor));
          } else {
            campos.value = valor;
          }
        }
        $("[data-campo-endereco]").hidden = dados.recebimento !== "Entrega";
      } catch { /* ignorado */ }
    },
  };

  /* -------------------------------------------------------------- WhatsApp */
  const WhatsApp = {
    validar(dados) {
      const erros = [];
      const campos = SacolaUI.form.elements;
      $$("[aria-invalid]", SacolaUI.form).forEach((el) => el.removeAttribute("aria-invalid"));

      if (!dados.nome.trim()) { erros.push("informe seu nome"); campos.nome.setAttribute("aria-invalid", "true"); }
      const minima = campos.data.min;
      if (!dados.data) {
        erros.push("escolha a data do evento");
        campos.data.setAttribute("aria-invalid", "true");
      } else if (dados.data < minima) {
        erros.push(`escolha uma data a partir de ${Util.dataPorExtenso(minima)}, por causa do prazo de produção`);
        campos.data.setAttribute("aria-invalid", "true");
      }
      if (dados.recebimento === "Entrega" && !dados.endereco.trim()) {
        erros.push("informe o endereço ou bairro da entrega");
        campos.endereco.setAttribute("aria-invalid", "true");
      }
      return erros;
    },

    montarMensagem(dados) {
      const c = Catalogo.config;
      const pct = Catalogo.percentualSinal();
      const linhas = Sacola.linhas().map(({ item, qtd, subtotal }) =>
        `• ${item.nome}: ${Util.plural(qtd, item.unidade || "un")} x ${Util.dinheiro(item.preco)} = ${Util.dinheiro(subtotal)}`,
      );

      const recebimento = dados.recebimento === "Entrega"
        ? `Entrega em: ${dados.endereco.trim()}`
        : "Retirada";

      return [
        `*Pedido | ${c.nomeLoja}*`,
        "",
        `Olá! Meu nome é ${dados.nome.trim()} e gostaria de fazer um pedido:`,
        "",
        "*Itens*",
        ...linhas,
        "",
        `*Valor estimado:* ${Util.dinheiro(Sacola.total())}`,
        `*Sinal (${pct}%):* ${Util.dinheiro(Sacola.sinal())}`,
        "",
        `*Data pretendida:* ${Util.dataPorExtenso(dados.data)}`,
        `*Recebimento:* ${recebimento}`,
        `*Observações:* ${dados.observacoes.trim() || "nenhuma"}`,
        "",
        `Estou ciente de que o pedido só será iniciado após a confirmação do pagamento de ${pct}% de sinal.`,
      ].join("\n");
    },

    enviar() {
      if (Sacola.quantidadeItens() === 0) return;
      const dados = {
        nome: "", data: "", recebimento: "Retirada", endereco: "", observacoes: "",
        ...Object.fromEntries(new FormData(SacolaUI.form)),
      };
      const erros = WhatsApp.validar(dados);
      const caixaErro = $("[data-erro]");
      if (erros.length) {
        caixaErro.textContent = `Antes de enviar, ${erros.join("; ")}.`;
        caixaErro.hidden = false;
        SacolaUI.form.querySelector("[aria-invalid='true']")?.focus();
        return;
      }
      const url = `https://wa.me/${Catalogo.config.whatsapp}?text=${encodeURIComponent(WhatsApp.montarMensagem(dados))}`;
      window.open(url, "_blank", "noopener");

      Sacola.limpar();
      SacolaUI.form.elements.data.value = "";
      SacolaUI.form.elements.observacoes.value = "";
      SacolaUI.salvarRascunho();
    },
  };

  /* --------------------------------------------------------------- Galeria */
  function renderizarGaleria() {
    const alvo = $("[data-galeria]");
    if (!Catalogo.galeria.length) { alvo.closest("section").hidden = true; return; }
    alvo.innerHTML = Catalogo.galeria.map((g) => `
      <li><figure>
        <img src="${Util.escapar(g.foto)}" alt="${Util.escapar(g.legenda || "")}" loading="lazy" width="600" height="800">
        ${g.legenda ? `<figcaption>${Util.escapar(g.legenda)}</figcaption>` : ""}
      </figure></li>`).join("");
  }

  /* ---------------------------------------------------------------- Início */
  document.addEventListener("DOMContentLoaded", () => {
    if (!Catalogo.itens.length) {
      console.error("Cardápio vazio ou cardapio.js não carregado. Confira se o arquivo está na mesma pasta do index.html.");
    }
    aplicarConfig();
    Sacola.carregar();
    Vitrine.iniciar();
    SacolaUI.iniciar();
    renderizarGaleria();
  });

  // Exposto só para testes no console do navegador (ex.: DG.Sacola.linhas())
  window.DG = { Sacola, Catalogo, WhatsApp };
})();
