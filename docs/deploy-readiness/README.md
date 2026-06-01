# Laboratorio de falha so em producao

Este laboratorio demonstra um risco comum: o pipeline basico fica verde, mas a aplicacao falha apenas quando alguem tenta subir de verdade.

## O que foi montado

- `npm test` continua superficial e nao valida startup real
- `npm start` agora exige `APP_RUNTIME_SECRET`
- `npm run verify:runtime` sobe a app, consulta `/health` e falha se a aplicacao nao ficar disponivel
- `.github/workflows/ci.yml` permanece vulneravel de proposito, para mostrar a brecha
- `.github/workflows/deploy-readiness.yml` representa a esteira endurecida antes de um deploy

## Como reproduzir localmente

1. CI superficial passa:

```bash
npm test
```

2. Startup falha sem configuracao obrigatoria:

```bash
npm start
```

Resultado esperado: erro informando que `APP_RUNTIME_SECRET` e obrigatoria.

3. Startup funciona com configuracao minima:

```bash
APP_RUNTIME_SECRET=lab-runtime-secret npm start
```

No Windows PowerShell:

```powershell
$env:APP_RUNTIME_SECRET='lab-runtime-secret'
npm start
```

4. Validacao endurecida de runtime:

```bash
APP_RUNTIME_SECRET=lab-runtime-secret npm run verify:runtime
```

Esse comando so termina com sucesso se a app subir e responder `200` em `/health`.

## Por que o CI passa e a producao falha

O workflow `CI` continua rodando apenas:

- `npm ci`
- `npm test`

Isso prova dependencias e um teste minimo, mas nao garante:

- que a configuracao de runtime exista
- que a aplicacao realmente suba
- que endpoints de disponibilidade respondam

Esse e exatamente o tipo de gap que deixa um deploy "parecendo seguro" antes de quebrar em ambiente real.

## Workflow endurecido

O workflow `Deploy Readiness` adiciona um gate de startup:

- usa `concurrency` para evitar execucoes simultaneas do mesmo fluxo
- declara `environment: dev-lab`, preparando o uso de reviewers e protection rules do GitHub
- injeta configuracao minima de runtime
- roda `npm run verify:runtime`

Se o input `inject_runtime_config` for marcado como `false`, a execucao deve falhar. Isso simula um bloqueio preventivo antes do deploy por falta de configuracao critica.

## Outros cenarios que valem testar

### Node/npm

- versao de Node diferente entre CI e runtime
- `NODE_ENV=production` removendo dependencia usada por engano em runtime
- arquivo de configuracao presente localmente, mas ausente na imagem final
- dependencia opcional ou binario nativo funcionando em dev e falhando no host de deploy

### C#

O projeto em `src/TesteDependabot/` ja evidencia outro risco: hoje o pipeline principal nao roda `dotnet restore` nem `dotnet build`, entao uma falha real de restore pode passar despercebida.

Para endurecer uma esteira .NET, incluir pelo menos:

- `dotnet restore`
- `dotnet build --no-restore`
- `dotnet test --no-build`
- `dotnet publish`
- validacao de configuracao por ambiente
- health checks com `AddHealthChecks` e endpoint como `/health`

Tambem vale validar diferencas entre `DOTNET_ENVIRONMENT` e `ASPNETCORE_ENVIRONMENT`, alem de `appsettings.Production.json` ausente ou incompleto.

### Python

Para Python, os gaps mais comuns sao:

- dependencia nao travada em lockfile
- import funciona em teste unitario, mas falha no processo real de startup
- variavel obrigatoria ausente em producao
- host, secret ou banco incorretos apenas no ambiente de deploy

Minimo recomendado:

- `pytest`
- smoke test que importe a aplicacao ou suba o servidor
- endpoint `/health`
- lockfile ou estrategia equivalente de reproducibilidade

Em Django, adicionar `python manage.py check --deploy` contra as configuracoes de producao e um gate muito util, alem de validar `DEBUG=False`, `ALLOWED_HOSTS` e `SECRET_KEY`.

## Referencias

- GitHub Actions environments e protection rules: https://docs.github.com/en/actions/reference/deployments-and-environments
- GitHub Actions concurrency: https://docs.github.com/en/actions/concepts/workflows-and-actions/concurrency
- npm scripts: https://docs.npmjs.com/cli/using-npm/scripts/
- Node environment variables: https://nodejs.org/api/environment_variables.html
- ASP.NET Core configuration: https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/?view=aspnetcore-8.0
- ASP.NET Core health checks: https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-9.0
- Django deployment checklist: https://docs.djangoproject.com/en/4.2/howto/deployment/checklist/
- Kubernetes probes: https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/
