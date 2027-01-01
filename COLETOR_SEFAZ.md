# Coletor de preços SEFAZ/AM com GitHub Actions

Usa o arquivo de **Dados Abertos** do Busca Preço AM (https://buscapreco.sefaz.am.gov.br, botão "Acessar Dados Abertos"). Não faz raspagem das páginas.

## Configurar
1. Envie `coletor/` e `.github/workflows/coletar-precos.yml` para o repositório.
2. Copie o link direto do arquivo de preços e crie em Settings > Secrets and variables > Actions > Variables: `SEFAZ_CSV_URL`. Se os acentos saírem errados, crie `SEFAZ_CODIFICACAO` = `latin1`.
3. Em Secrets, crie `FIREBASE_SERVICE_ACCOUNT` com o JSON da conta de serviço do Firebase. Nunca coloque esse JSON no repositório.
4. Em Actions, rode "Coletar preços SEFAZ/AM". Para testar antes, rode sem o secret: nada é gravado.

## Ainda não confirmado
O formato do arquivo real não foi verificado. Os nomes de colunas em `coletor/config.json` são palpites: se não baterem, o log mostra o cabeçalho encontrado para você ajustar. Se o link mudar a cada publicação, atualize a variável.

O site só mostra preços dos últimos 7 dias. Se os dados abertos saírem com mais atraso, nada aparecerá.

## Licença
Dados sob CC BY-NC 4.0: cite a SEFAZ/AM e não use para fins comerciais. Anúncios no site podem ser considerados uso comercial: confirme com a SEFAZ/AM antes de ligá-los.
