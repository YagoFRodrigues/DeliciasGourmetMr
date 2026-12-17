# Delícias Gourmet MR · site de encomendas

Site leve (HTML, CSS e JavaScript puro) para pedidos sob encomenda. O cliente monta a sacola, escolhe a data e envia o pré-orçamento pronto pelo WhatsApp.

```
index.html      estrutura da página
styles.css      visual (cores e fontes nas variáveis do topo)
script.js       sacola, filtros e mensagem do WhatsApp (não precisa editar)
cardapio.js     ← doces, preços, prazos, regras e contato (edite aqui)
assets/images/
  doces/        uma foto por doce do cardápio
  galeria/      fotos da seção "Encomendas que já saíram daqui"
  marca/        selo "Feito com amor"
```

Para ver o site, basta abrir o `index.html` no navegador (não precisa de servidor). Para publicar, envie a pasta inteira para qualquer hospedagem estática (GitHub Pages, Netlify, Vercel).

## 1. Número do WhatsApp

Em `cardapio.js`, no bloco `CONFIG`:

```js
whatsapp: "5534999975379",          // 55 + DDD + número, só dígitos
whatsappExibicao: "(34) 99997-5379", // como aparece no rodapé
instagram: "SEU_INSTAGRAM",          // seu @ sem o arroba, ou "" para esconder
```

## 2. Fotos

- Coloque as fotos em `assets/images/doces/` e aponte o campo `foto` do doce em `cardapio.js` para elas.
- Estes doces ainda estão com **placeholder** (`.svg` escrito "foto em breve"): olho de sogra, brigadeiro com Nutella, paçoca, Ovomaltine, café e Oreo. Salve a foto real com o mesmo nome em `.jpg` (ex.: `pacoca.jpg`) e troque `pacoca.svg` por `pacoca.jpg` no `cardapio.js`.
- Prefira fotos com no máximo ~1000 px de largura para o site abrir rápido no celular.
- Galeria: edite a lista `GALERIA` no fim de `cardapio.js`.

## 3. Atualizar o cardápio

Tudo fica em `cardapio.js`, com comentários explicando cada campo:

| Campo | O que faz |
|---|---|
| `preco` | preço por unidade (use ponto: `2.50`) |
| `quantidadeMinima` | menor quantidade aceita (ex.: `25`) |
| `passo` | de quanto em quanto aumenta na sacola (ex.: `25`) |
| `antecedenciaDias` | prazo mínimo deste doce; a sacola usa o maior prazo entre os itens |
| `categoria` | `tradicionais`, `gourmet` ou `sobremesas` (ou crie outra em `CATEGORIAS`) |
| `ativo` | `false` esconde o doce sem apagar |

Para incluir um doce novo, copie o bloco **MODELO** comentado no arquivo.

> ⚠ **Os preços atuais são de exemplo.** Revise todos e depois troque `precosDeExemplo: true` para `false` no `CONFIG`: isso remove o aviso de "valores de exemplo" do site.

Também no `CONFIG`: `antecedenciaMinimaDias`, `percentualSinal`, `retirada`, `taxaEntrega` (número ou `null` para "a consultar") e `textoEntrega`.

Os nomes das três sobremesas (copinho de morango, copinho de uva e travessa de uva com chocolate) foram sugeridos a partir das fotos; ajuste para os nomes que você usa.
