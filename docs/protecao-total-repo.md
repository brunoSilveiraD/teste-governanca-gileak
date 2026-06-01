# Protecao Total de um Repositorio no GitHub

Este guia concentra uma trilha unica para endurecer um repositorio no GitHub contra segredos expostos, PRs inseguros, dependencias arriscadas, CI superficial e falhas que so aparecem em runtime ou no deploy.

O ponto central e simples: protecao total nao vem de uma ferramenta unica. Ela vem de camadas que se complementam no repositorio, no pipeline e no ambiente de deploy.

## Ordem recomendada de adocao

1. Habilitar `GitHub Secret Scanning` e `Push Protection`
2. Proteger a branch principal com reviews obrigatorios e status checks obrigatorios
3. Adicionar `lint` como gate rapido em todo PR
4. Adicionar CI basico com `install`, `test` e `build` ou `smoke test`
5. Adicionar `Gitleaks` em workflow para complementar o scanner nativo
6. Configurar `Dependabot` para manter dependencias atualizadas
7. Adicionar `Dependency Review` no PR para avaliar mudancas de dependencias
8. Adicionar `runtime readiness` com startup real e `health check`
9. Adicionar `deploy readiness` como gate antes de promover release
10. Acrescentar extensoes para projeto grande: `CODEOWNERS`, `rulesets`, `merge queue`, `OIDC`, `environments`, `artifact attestations`, `SBOM`, `matrix builds` e `reusable workflows`

## 1. GitHub Secret Scanning

### O que protege

Detecta segredos ja expostos no conteudo hospedado no GitHub e gera alertas para credenciais suportadas.

### Como ativar

- Em repositorio publico, o `Secret Scanning` ja faz parte da cobertura nativa do GitHub.
- Em repositorio privado ou interno de organizacao, habilite o recurso de secret protection no GitHub e depois habilite `Secret Scanning` no repositorio.
- No GitHub, abra a pagina do repositorio e procure a area de seguranca ou code security para ativar `Secret Scanning`.

### Onde configurar

- Interface do GitHub
- Nao depende de arquivo versionado no repo

### Como validar

- Abra a aba de seguranca ou qualidade do repositorio e confirme que `Secret Scanning` aparece como habilitado
- Verifique se os alertas aparecem na area de `Secret Scanning`

### Limites

- Ele detecta depois que o segredo ja entrou no historico
- Cobertura depende dos padroes suportados pelo GitHub
- Nao substitui um scanner complementar no CI

## 2. GitHub Push Protection

### O que protege

Bloqueia pushes com segredos suportados antes que eles entrem no repositorio.

### Como ativar

- Depois de habilitar `Secret Scanning`, procure a configuracao de `Push Protection` no repositorio, organizacao ou enterprise
- Habilite a protecao no nivel do repositorio quando quiser bloquear bypasses e gerar alertas ligados ao projeto

### Onde configurar

- Interface do GitHub
- Nao depende de arquivo versionado no repo

### Como validar

- Confirme no painel de secret security que `Push Protection` esta ligada
- Use um teste controlado com um segredo de laboratorio suportado para verificar se o push e bloqueado

### Limites

- Cobre um subconjunto de segredos e cenarios
- Nao substitui `Gitleaks`, que da mais controle no pipeline
- Tem limites praticos em arquivos muito grandes e em alguns casos de falso positivo

## 3. Branch protection ou rulesets

### O que protege

Impede merge direto sem revisao e sem os checks minimos do fluxo de qualidade.

### Como ativar

- Se o repositorio for simples, crie protecao para a branch principal e exija reviews e status checks
- Se houver muitos repositorios ou politicas por org, prefira `rulesets`
- No GitHub, abra as configuracoes do repositorio e procure `Branches` ou `Rules`
- Exija pelo menos:
  - review obrigatoria
  - status checks obrigatorios
  - bloqueio de push direto na branch principal

### Onde configurar

- Interface do GitHub
- `CODEOWNERS` entra como arquivo versionado se voce quiser revisao obrigatoria por area

### Como validar

- Abra uma PR de teste sem aprovacoes ou com check falhando e confirme que o merge e bloqueado

### Limites

- So protege bem se os checks realmente representam risco real
- Nao resolve falha de runtime se o CI continuar superficial

## 4. Lint

### O que protege

Mata erros baratos cedo: inconsistencias de codigo, problemas simples, padroes ruins e parte do ruido que nao deveria chegar a testes ou runtime.

### Como ativar

- Exponha um script no projeto, por exemplo:

```json
{
  "scripts": {
    "lint": "eslint ."
  }
}
```

- Chame `npm run lint` ou o equivalente do seu stack no workflow de CI
- Rode o `lint` antes de testes mais pesados

### Onde configurar

- Arquivos do projeto, como `package.json`, `eslint.config.js`, `.eslintrc.*` ou equivalente
- Workflow de CI em `.github/workflows/*.yml`

### Como validar

- Gere um erro simples de lint em uma branch de teste e confirme que a PR falha antes do merge

### Limites

- `lint` nao substitui teste
- `lint` nao substitui `CodeQL` ou `Semgrep`
- `lint` nao valida startup real

## 5. CI basico

### O que protege

Valida o minimo operacional do projeto antes de pensar em deploy: instalar dependencias, rodar testes e montar build ou smoke test.

### Como ativar

- Crie um workflow de CI que rode em `pull_request` e `push` para a branch principal
- Estrutura minima recomendada:
  - checkout
  - setup do runtime
  - install
  - lint
  - test
  - build ou smoke test

### Onde configurar

- Workflow em `.github/workflows/ci.yml`

### Como validar

- Abra uma PR que quebre `test` ou `build` e confirme que o merge e bloqueado

### Limites

- CI verde nao garante runtime saudavel
- Teste de unidade nao prova que a aplicacao sobe com configuracao real

## 6. Gitleaks

### O que protege

Adiciona um scanner complementar de segredos no CI, independente da deteccao nativa do GitHub.

### Como ativar

- Crie ou mantenha um workflow dedicado, por exemplo `.github/workflows/gitleaks.yml`
- Rode em:
  - `pull_request`
  - `push` na branch principal
  - opcionalmente `workflow_dispatch`
- Quando quiser cobertura historica melhor, use `fetch-depth: 0` no checkout

Exemplo minimo:

```yaml
name: Gitleaks

on:
  pull_request:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Onde configurar

- Workflow versionado no repo
- Regras extras podem ficar em arquivos do proprio repositorio, como `.gitleaksignore` ou config dedicada

### Como validar

- Introduza um finding controlado de laboratorio e confirme que o job falha
- Revise o report e teste a estrategia de excecao antes de precisar dela em caso real

### Limites

- Pode gerar falso positivo
- Precisa de criterio para excecoes rastreaveis
- Nao substitui `Push Protection`

## 7. Dependabot

### O que protege

Reduz backlog de dependencia velha e ajuda a remediar parte do risco de supply chain.

### Como ativar

- Crie `.github/dependabot.yml`
- Declare os ecossistemas e diretorios que devem ser monitorados

Exemplo minimo:

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: daily
```

- Diferencie tres recursos:
  - `Dependabot alerts`: alerta sobre vulnerabilidade conhecida
  - `Dependabot security updates`: abre PR de correcao de seguranca quando suportado
  - `Dependabot version updates`: abre PR de manutencao de versao conforme `dependabot.yml`

### Onde configurar

- Arquivo versionado em `.github/dependabot.yml`
- Parte da experiencia aparece na interface do GitHub em alerts e PRs

### Como validar

- Confirme que o GitHub detectou manifests e lockfiles
- Aguarde o ciclo configurado ou force uma mudanca controlada para observar PRs do bot

### Limites

- Nao substitui revisao tecnica de impacto
- Nao garante que a atualizacao seja segura em runtime
- Pode gerar ruido se a estrategia de agrupamento for ruim

## 8. Dependency Review

### O que protege

Mostra o impacto de mudancas de dependencia em PR antes do merge, incluindo vulnerabilidades conhecidas.

### Como ativar

- Adicione a action oficial em um workflow de `pull_request`

Exemplo minimo:

```yaml
name: Dependency Review

on:
  pull_request:

permissions:
  contents: read

jobs:
  dependency-review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/dependency-review-action@v4
```

### Onde configurar

- Workflow versionado em `.github/workflows/dependency-review.yml`

### Como validar

- Abra uma PR que altere manifest ou lockfile e confirme que a analise aparece

### Limites

- Nao substitui `Dependabot`
- Nao substitui teste de integracao nem readiness de runtime

## 9. Runtime readiness

### O que protege

Garante que a aplicacao sobe de verdade, aceita a configuracao minima e responde a um endpoint de saude antes de qualquer deploy.

### Como ativar

- Crie um script que suba a aplicacao e consulte um `health check`, por exemplo `/health`
- Injete a configuracao minima exigida pela app
- Falhe o job se a app nao subir, nao responder ou responder status inesperado

Exemplo de ideia:

- subir o processo
- aguardar a porta ficar pronta
- fazer `GET /health`
- encerrar o processo com sucesso so se o retorno for `200`

### Onde configurar

- Script do projeto, por exemplo `src/runtime-lab/verify-runtime.js`
- Script em `package.json`, por exemplo `verify:runtime`
- Workflow de readiness ou CI

### Como validar

- Rode sem a configuracao obrigatoria e confirme falha
- Rode com configuracao minima e confirme sucesso

### Limites

- Ainda nao substitui um deploy real em ambiente parecido com producao
- So vale se o `health check` representar algo util de verdade

## 10. Deploy readiness

### O que protege

Cria um gate proprio para promocao de release, separado do CI basico.

### Como ativar

- Crie um workflow dedicado de readiness de deploy
- Use `environment` quando fizer sentido
- Injete configuracao minima controlada
- Rode o readiness real antes de permitir deploy

Boas praticas:

- usar `concurrency` para evitar corridas
- amarrar o job a um `environment`
- bloquear se a startup falhar

### Onde configurar

- Workflow dedicado, por exemplo `.github/workflows/deploy-readiness.yml`
- `environment` configurado no GitHub quando houver aprovacao ou protecao extra

### Como validar

- Execute o workflow com e sem a configuracao minima
- Confirme que a promocao falha quando a aplicacao nao atende os requisitos

### Limites

- Ainda nao substitui observabilidade e rollback em producao
- Pode dar falsa seguranca se o teste nao representar o comportamento real de startup

## 11. CODEOWNERS

### O que protege

Garante revisao especializada em areas criticas, como seguranca, infraestrutura, billing, identidade ou pipelines.

### Como ativar

- Crie um arquivo `CODEOWNERS`
- Prefira armazenar em `.github/CODEOWNERS`
- Defina donos por caminho
- Combine com regra de aprovacao obrigatoria de code owners

Exemplo:

```text
/.github/ @org/platform-team
/infra/ @org/sre-team
/src/payments/ @org/payments-team
```

### Onde configurar

- Arquivo versionado: `.github/CODEOWNERS`, raiz do repo ou `docs/`
- Interface do GitHub para exigir aprovacao de code owner na branch protegida ou no ruleset

### Como validar

- Abra uma PR alterando um caminho protegido e confirme que os owners corretos recebem review request

### Limites

- Nao substitui status checks
- So funciona bem se o mapa de ownership estiver atualizado

## 12. Merge queue

### O que protege

Reduz quebradeira causada por PRs que passam isoladas, mas falham quando varias mudancas entram quase ao mesmo tempo na branch principal.

### Como ativar

- Habilite `merge queue` na protecao da branch principal quando o recurso estiver disponivel para o seu plano e tipo de repositorio

### Onde configurar

- Interface do GitHub, junto das regras de merge da branch

### Como validar

- Coloque multiplas PRs aprovadas na fila e confirme que o GitHub coordena o merge somente depois dos checks exigidos

### Limites

- Nao substitui um bom conjunto de checks
- Pode aumentar tempo de merge em repos muito concorridos

## 13. Environments

### O que protege

Controla quem pode liberar deploy, quais branches podem usar determinado ambiente e quando segredos daquele ambiente ficam acessiveis.

### Como ativar

- Crie `environments` como `dev`, `staging` e `production`
- Adicione:
  - reviewers obrigatorios quando fizer sentido
  - restricao por branch ou tag
  - secrets e variables por ambiente

### Onde configurar

- Interface do GitHub em `Environments`
- Workflow referencia o ambiente com `environment: nome-do-ambiente`

### Como validar

- Dispare um workflow que referencie o ambiente e confira se a aprovacao, a restricao de branch e os segredos se comportam como esperado

### Limites

- Nao endurece nada sozinho se o workflow nao referenciar o ambiente
- Recurso varia por plano e por tipo de repositorio

## 14. OIDC

### O que protege

Troca segredos estaticos de cloud por credenciais curtas emitidas em tempo de execucao.

### Como ativar

- Configure a confianca entre GitHub Actions e o provider de cloud
- No workflow, habilite permissao de `id-token`
- Troque o uso de chave fixa por autenticacao OIDC

Exemplo de permissao:

```yaml
permissions:
  id-token: write
  contents: read
```

### Onde configurar

- Workflow do GitHub Actions
- IAM ou equivalente no cloud provider

### Como validar

- Remova o segredo estatico do fluxo e confirme que o deploy continua autenticando com token temporario

### Limites

- Exige configuracao correta no provider
- Nao substitui controles de ambiente e aprovacao

## 15. Artifact attestations

### O que protege

Ajuda a provar origem e integridade do artefato gerado no pipeline.

### Como ativar

- Gere a attestation no workflow de build ou release
- Verifique a attestation no ponto de consumo quando isso fizer sentido

### Onde configurar

- Workflow do GitHub Actions
- Processo de verificacao do consumidor ou do pipeline de promocao

### Como validar

- Gere um artefato com attestation e use o fluxo de verificacao correspondente

### Limites

- So gera valor real se houver verificacao do lado consumidor
- Nao substitui teste, scan ou readiness

## 16. SBOM e dependency submission API

### O que protege

Melhora visibilidade de dependencias quando parte da cadeia nao e descoberta automaticamente por manifest e lockfile.

### Como ativar

- Use `SBOM` quando quiser inventario formal do que foi para o artefato
- Use `dependency submission API` quando dependencias so aparecem no build ou compilacao

### Onde configurar

- Workflow de build
- Integracao via API ou action dedicada

### Como validar

- Confirme que as dependencias aparecem no dependency graph e passam a alimentar recursos como dependency review e alerts quando suportado

### Limites

- Nao substitui o `dependabot.yml`
- Exige disciplina para refletir o build real

## 17. Reusable workflows

### O que protege

Reduz drift entre pipelines de varios repositorios ou modulos.

### Como ativar

- Extraia checks comuns para um workflow reutilizavel
- Faca os pipelines dos repos chamarem esse workflow

### Onde configurar

- Arquivos em `.github/workflows`

### Como validar

- Atualize a regra comum uma vez e confirme que os chamadores herdaram o comportamento esperado

### Limites

- Nao resolve ownership nem politicas de merge sozinho
- Pode esconder complexidade se o time nao documentar bem

## 18. Matrix builds

### O que protege

Evita falsa seguranca de testar uma unica combinacao de runtime quando o sistema roda em varias.

### Como ativar

- Configure estrategia de `matrix` no workflow para validar versoes, SOs ou stacks relevantes

### Onde configurar

- Workflow de CI

### Como validar

- Confirme que o workflow executa em cada combinacao importante e que uma falha localizada quebra o check

### Limites

- Aumenta custo e tempo de CI
- Deve focar combinacoes que realmente importam

## 19. Self-hosted runners

### O que protege

Nao e uma protecao por si so. E um ponto de risco que precisa de governanca.

### Como ativar

- So use quando houver necessidade real de rede, hardware, compliance ou software que nao cabe em runner hospedado pelo GitHub
- Trate o runner como infraestrutura sensivel

### Onde configurar

- GitHub Actions runner management
- Infraestrutura da sua organizacao

### Como validar

- Confirme patching, isolamento, controle de acesso e limpeza entre execucoes

### Limites

- Runner auto-hospedado aumenta superficie de ataque
- Segredos e artefatos exigem cuidado extra

## 20. Camadas adicionais por stack

### CodeQL ou Semgrep

### O que protege

Adiciona analise mais profunda de seguranca e de fluxo do codigo.

### Como ativar

- `CodeQL`: habilitar code scanning no GitHub, normalmente por setup default ou workflow
- `Semgrep`: adicionar workflow ou integracao correspondente no CI

### Onde configurar

- Interface do GitHub e ou workflows

### Como validar

- Confirmar que findings aparecem no code scanning ou no job correspondente

### Limites

- Nao substitui `lint`
- Nao substitui teste
- Nao substitui `runtime readiness`

### Trivy

### O que protege

Escaneia imagem de container e outros artefatos por vulnerabilidades conhecidas.

### Como ativar

- Adicionar step ou workflow de scan antes de publicar imagem

### Onde configurar

- Workflow de build ou release

### Como validar

- Confirmar falha em imagem com vulnerabilidade acima do limiar definido

### Limites

- Nao substitui `Dependabot`
- Nao substitui teste de runtime

### Checkov

### O que protege

Ajuda a barrar misconfiguracoes de IaC e manifests antes do apply.

### Como ativar

- Adicionar workflow ou step de scan para Terraform, Kubernetes e afins

### Onde configurar

- Workflow de CI

### Como validar

- Confirmar bloqueio em regra de IaC violada

### Limites

- Nao substitui revisao humana de arquitetura
- Precisa de calibragem para nao virar ruido

## Checklist minimo

Se voce quiser um baseline forte sem exagerar na complexidade, use pelo menos:

- `Secret Scanning`
- `Push Protection`
- branch protection ou `ruleset`
- `lint`
- CI basico
- `Gitleaks`
- `Dependabot`
- `Dependency Review`
- `runtime readiness`
- `deploy readiness`

## Checklist para projeto grande

Quando o repositorio crescer, acrescente:

- `CODEOWNERS`
- `merge queue`
- `environments`
- `OIDC`
- `artifact attestations`
- `SBOM` ou `dependency submission API`
- `reusable workflows`
- `matrix builds`
- controles fortes para `self-hosted runners`

## Referencias oficiais

- Secret Scanning: https://docs.github.com/en/code-security/concepts/secret-security/about-secret-scanning
- Enabling secret scanning features: https://docs.github.com/en/code-security/secret-scanning/enabling-secret-scanning-features
- Push Protection: https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection
- Rulesets: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- CODEOWNERS: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
- Merge queue: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/merging-a-pull-request-with-a-merge-queue?tool=webui
- Deployments and environments: https://docs.github.com/en/actions/reference/deployments-and-environments
- OIDC: https://docs.github.com/en/actions/concepts/security/openid-connect
- Dependency Review: https://docs.github.com/en/code-security/concepts/supply-chain-security/about-dependency-review
- Reusable workflows: https://docs.github.com/en/actions/reference/workflows-and-actions/reusable-workflows
- Reusing workflow configurations: https://docs.github.com/en/actions/concepts/workflows-and-actions/reusing-workflow-configurations
- Dependency submission API: https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/using-the-dependency-submission-api
- Artifact attestations: https://docs.github.com/actions/security-for-github-actions/using-artifact-attestations/using-artifact-attestations-to-establish-provenance-for-builds
- Self-hosted runners: https://docs.github.com/en/actions/concepts/runners/self-hosted-runners
