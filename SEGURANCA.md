# Segurança do PreçoAí

A chave do Firebase no navegador não pode ser escondida (F12 mostra tudo). Ela só identifica o projeto. Proteja assim:

1. **Regras do Firestore**: `firestore.rules` é a do seu repositório (somente leitura no app).
2. **Restrinja a chave**: Google Cloud > APIs e serviços > Credenciais > chave do navegador > Restrições de sites: seu domínio (e `localhost/*` para testes).
3. **App Check**: crie uma chave reCAPTCHA Enterprise, registre o app em Firebase > App Check, cole a chave em `CHAVE_APP_CHECK`, confira as métricas e só então ative a imposição.
4. **Nunca** publique a conta de serviço (`FIREBASE_SERVICE_ACCOUNT`) no front-end ou no GitHub; use Secrets.

## Dados
O app lê a coleção `resumo` (um documento por produto), com cache de 20 minutos.

## Teste local
`python -m http.server 8000` e abra http://localhost:8000
