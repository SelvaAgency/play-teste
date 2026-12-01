# Planilha de leads do diagnóstico

A página manda três eventos para um Web App do Google Apps Script, que grava na planilha uma linha por tentativa do teste:

| Coluna | Preenchida quando |
|---|---|
| ID, E-mail, UTMs, Referrer, Página | a pessoa digita o e-mail |
| Início | a pessoa digita o e-mail e começa |
| Resultado, Pontuação, Competências a desenvolver, Respostas | termina as 9 questões |
| Clicou em comprar | clica em "Inscreva-se" ou "Começar jornada" |

Quem refaz o teste ganha uma linha nova, com o mesmo e-mail.

## Instalar (uma vez)

1. Crie uma planilha no Google Drive da SELVA (ex.: "Leads · Diagnóstico Play").
2. Na planilha: **Extensões → Apps Script**.
3. Apague o conteúdo do `Código.gs` e cole o conteúdo de `leads.gs`. Salve.
4. **Implantar → Nova implantação**. Em "Tipo", escolha **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Clique em **Implantar** e autorize o acesso à sua conta (o Google avisa que o app não é verificado: "Avançado" → "Acessar").
6. Copie a **URL do app da Web** (termina em `/exec`). Abrindo essa URL no navegador, deve aparecer "planilha de leads do diagnóstico no ar".
7. Cole a URL em `LEAD_ENDPOINT`, no topo de `js/app.js`, e publique.

A aba "Leads" e o cabeçalho são criados no primeiro envio.

## Alterar o script depois

Depois de editar o código no Apps Script: **Implantar → Gerenciar implantações → editar (lápis) → Versão: Nova versão → Implantar**. Assim a URL continua a mesma. Uma "Nova implantação" geraria outra URL.

## Métricas rápidas

Numa aba nova, por exemplo:

- Começaram: `=CONT.VALORES(Leads!C2:C)`
- Terminaram: `=CONT.VALORES(Leads!D2:D)`
- Clicaram em comprar: `=CONT.VALORES(Leads!H2:H)`
- E-mails únicos: `=CONT.VALORES(ÚNICO(FILTRO(Leads!B2:B; Leads!B2:B<>"")))`
- Abandonaram no meio do teste: `=CONT.SES(Leads!C2:C; "<>"; Leads!D2:D; "")`

## Observações

- A URL fica visível no código da página, então qualquer pessoa poderia mandar dados falsos. O script só aceita os três eventos, com ID e e-mail válidos, e neutraliza fórmulas.
- São dados pessoais de leads do Play, coletados sob a política de privacidade deles. Combine com o Play quem acessa a planilha e por quanto tempo os dados ficam guardados.
