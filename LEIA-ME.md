# Pôr o Pass Turn online

Faz isto num computador. Os nomes dos menus podem variar um pouco.

## 1. Firebase (login e dados)

1. Em https://console.firebase.google.com cria um projeto chamado `pass-turn`. O plano gratuito serve.
2. Em **Authentication**, ativa só o método de login **Email/Password**.
3. Em **Firestore Database**, cria a base de dados em modo de produção.
4. No separador **Rules** do Firestore, cola o conteúdo de `firestore.rules`. Publica.
5. Ainda no Firestore, em **Data**, cria a coleção `config` com um documento `convite`. Dentro dele, cria o campo `codigo`, do tipo string, com o código do teu grupo. Escolhe algo difícil de adivinhar, com 12 caracteres ou mais.
6. Nas definições do projeto, adiciona uma app **Web** e copia o bloco `firebaseConfig`.
7. Cola esses valores em `config.js`, no lugar de `null`.

Os valores do `firebaseConfig` podem ficar visíveis no site. Quem protege os dados são as regras do passo 4 e o código do passo 5.

## 2. Alojar o site

1. Cria um repositório público no GitHub chamado `pass-turn` e carrega os ficheiros desta pasta.
2. Nas definições do repositório, abre **Pages** e publica a partir do ramo `main`.
3. Copia o endereço que aparece, por exemplo `https://o-teu-nome.github.io/pass-turn/`.

## 3. Instalar nos telemóveis

Usa o botão **Instalar no telemóvel** na página de entrada. No Android costuma instalar logo; no iPhone mostra os passos, porque a Apple não deixa instalar por um botão. À mão:

- **iPhone:** abre o link no Safari, toca em Partilhar e em **Adicionar ao ecrã principal**.
- **Android:** abre o link no Chrome e, no menu, toca em **Instalar app** ou **Adicionar ao ecrã principal**.

## Adicionar ou tirar amigos

- **Adicionar:** manda o link e o código do grupo. A pessoa cria conta com email e palavra-passe.
- **Tirar:** apaga o documento dessa pessoa em `membros`, no Firestore, e muda o `codigo` para ela não voltar a entrar. Quem já é membro continua com acesso. O identificador (UID) de cada pessoa está em **Authentication > Users**.

As imagens e os dados das cartas vêm da Scryfall. Projeto de fãs, sem ligação à Wizards of the Coast.
