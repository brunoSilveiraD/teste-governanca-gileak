# Tecnologias para prevenir erros no fluxo de deploy

Pesquisa consolidada em `2026-06-01`, com foco em tecnologias que reduzem falhas antes, durante e depois do deploy.

## Ponto principal

Nao existe uma unica tecnologia que previna "todo tipo de erro" no deploy. O que funciona de verdade e combinar camadas de defesa:

- validacao de codigo
- validacao de dependencias
- validacao de infraestrutura
- seguranca do proprio pipeline
- protecao do artefato publicado
- estrategia de rollout seguro
- verificacao em runtime e rollback

O erro mais comum em governanca de deploy e tentar resolver tudo com uma ferramenta so.

## Mapa por tipo de falha

| Tipo de falha que voce quer reduzir | Camada recomendada | Tecnologias fortes |
| --- | --- | --- |
| bug funcional antes de subir | testes e contratos | `Playwright`, `Pact` |
| vulnerabilidade no codigo | SAST | `CodeQL`, `Semgrep` |
| pacote vulneravel | SCA | `Dependabot`, `Renovate`, `Snyk`, `Mend` |
| segredo exposto | secret scanning | `Gitleaks`, `TruffleHog`, `GitHub Secret Scanning` |
| IaC insegura ou inconsistente | IaC scanning e policy-as-code | `Checkov`, `OPA`, `Conftest` |
| pipeline inseguro | seguranca de workflow | `StepSecurity`, permissoes minimas, pin de actions por SHA |
| artefato adulterado | assinatura e provenance | `Cosign`, `SLSA` |
| deploy que quebra em producao | rollout progressivo | `Argo Rollouts`, `Flagger`, feature flags como `LaunchDarkly` |
| regressao apos liberar | observabilidade e analise automatica | `Prometheus`, analise no `Argo Rollouts` |

## 1. Validacao de codigo e comportamento

### `Playwright`

Bom para prevenir regressao funcional e quebra de fluxo critico em ambiente de CI.

Vantagens:

- cobre fluxo real de navegador e experiencia do usuario
- encaixa bem como gate antes de promover release
- ajuda a detectar erro que unit test nao pega

Desvantagens:

- pode ficar lento e instavel se o time nao cuidar da suite
- nao substitui testes de unidade e integracao

### `Pact`

Bom para reduzir quebra entre servicos e APIs em deploys independentes.

Vantagens:

- detecta incompatibilidade entre consumidor e provedor antes de producao
- muito util em arquitetura de microservicos

Desvantagens:

- exige disciplina entre equipes
- adiciona custo de modelagem e manutencao dos contratos

## 2. Analise estatica e seguranca de codigo

### `CodeQL`

Bom para quem usa GitHub e quer SAST sem sair do ecossistema.

Vantagens:

- integracao forte com GitHub Actions e code scanning
- encontra classes de vulnerabilidade sem depender so de regex
- ajuda tambem a revisar problemas em workflows GitHub Actions

Desvantagens:

- setup e tuning podem ser mais pesados que lint tradicional
- pode ser mais do que um projeto pequeno precisa no inicio

### `Semgrep`

Bom para criar regras mais rapidas e customizadas.

Vantagens:

- rapido para adicionar checks especificos do time
- bom equilibrio entre usabilidade e profundidade
- funciona bem em CI e fora do GitHub

Desvantagens:

- qualidade depende das regras escolhidas
- sem governanca, o numero de findings pode crescer rapido

## 3. Dependencias, imagens e supply chain

### `Renovate`, `Snyk`, `Mend`, `Dependabot`

Essas ferramentas ajudam a evitar deploy com dependencia velha, quebrada ou vulneravel.

Vantagens:

- reduzem backlog de atualizacao
- permitem tratar manutencao como rotina, nao como mutirao
- funcionam bem combinadas com CI obrigatorio nos PRs

Desvantagens:

- se o CI nao for confiavel, viram geradores de PR em massa
- podem aumentar ruido se a estrategia de agrupamento for ruim

### `Trivy`

Bom para escanear imagem de container e outros artefatos antes da publicacao.

Vantagens:

- ajuda a bloquear imagem com CVE conhecida
- muito util em pipelines baseados em Docker e Kubernetes

Desvantagens:

- exige politica clara de severidade e excecao
- vulnerabilidade sem contexto pode gerar ruido

## 4. Infraestrutura e policy-as-code

### `Checkov`

Bom para barrar misconfiguracoes de IaC, CI/CD e imagens ainda no PR.

Vantagens:

- cobre Terraform, Kubernetes e outros manifests
- ajuda a capturar erro estrutural antes do apply

Desvantagens:

- pode gerar falso positivo se usado sem calibragem
- nem toda regra faz sentido para todo contexto

### `OPA` e `Conftest`

Bom para transformar regra de governanca em codigo.

Vantagens:

- excelente para politicas organizacionais repetiveis
- permite bloquear padroes inseguros antes do deploy
- desacopla regra de governanca do pipeline especifico

Desvantagens:

- exige aprender `Rego`
- sem curadoria, a biblioteca de politicas vira outro passivo

## 5. Seguranca do proprio pipeline

### `StepSecurity`

Bom para reduzir risco no uso de GitHub Actions e terceiros dentro do workflow.

Vantagens:

- ajuda a endurecer o runner e avaliar actions usadas no pipeline
- melhora seguranca da cadeia de execucao do CI/CD

Desvantagens:

- adiciona mais uma camada para operar
- parte do valor aparece mais em ambientes com muitos workflows

### `GitHub OIDC`

Bom para eliminar segredos estaticos no CI e trocar por credenciais temporarias.

Vantagens:

- reduz risco de vazamento de segredo longo no pipeline
- melhora postura de seguranca sem depender de token persistente

Desvantagens:

- onboarding com cloud provider exige configuracao cuidadosa
- a modelagem de permissoes precisa ser bem feita

## 6. Integridade do artefato e confianca de release

### `Cosign`

Bom para assinar e verificar imagens e artefatos.

Vantagens:

- ajuda a garantir que o artefato promovido e o mesmo que foi construido
- encaixa bem em pipelines de container

Desvantagens:

- assinatura sem politica de verificacao nao resolve tudo
- requer processo de verificacao na esteira ou no cluster

### `SLSA`

Bom para elevar confianca no processo de build e provenance.

Vantagens:

- organiza maturidade de supply chain de forma objetiva
- ajuda a provar origem e processo do artefato

Desvantagens:

- nao e uma ferramenta unica, e uma estrutura de maturidade
- adocao completa pode ser longa

## 7. Rollout seguro e reducao de blast radius

### `Argo Rollouts`

Bom para `canary`, `blue-green` e promocao baseada em analise.

Vantagens:

- reduz impacto de release ruim
- permite promocoes graduais e rollback mais controlado
- combina bem com metricas e analises automatizadas

Desvantagens:

- exige maturidade maior em Kubernetes
- aumenta complexidade operacional do deploy

### `Flagger`

Bom para progressive delivery em Kubernetes com foco em automacao de release.

Vantagens:

- forte para canary e automacao baseada em metricas
- boa opcao para times GitOps

Desvantagens:

- mais util em stacks Kubernetes maduras
- traz mais componentes para operar

### `LaunchDarkly` ou outra plataforma de feature flags

Bom para separar deploy de release funcional.

Vantagens:

- reduz risco ao liberar funcionalidade gradualmente
- permite desligar recurso sem novo deploy

Desvantagens:

- pode criar divida de flags se o time nao fizer limpeza
- nao substitui qualidade tecnica do artefato

## 8. Observabilidade como gate

### `Prometheus`

Bom para usar sinais reais de saude como parte da decisao de promover ou reverter.

Vantagens:

- conecta deploy com comportamento real do sistema
- ajuda a automatizar rollback com base em erro, latencia ou saturacao

Desvantagens:

- sem metricas e alertas bem desenhados, o gate fica fraco
- ruido operacional pode atrapalhar promocoes automaticas

## Stack recomendada por maturidade

### Basico e de alto retorno

- `CI` com `lint`, testes e build obrigatorios
- `Gitleaks` ou equivalente para segredos
- `Dependabot` ou `Renovate` para dependencias
- `Trivy` para imagem
- `Checkov` para IaC

### Intermediario

- `CodeQL` ou `Semgrep`
- `GitHub OIDC` no lugar de credenciais estaticas
- `OPA` ou `Conftest` para politicas
- `Pact` para integracoes criticas

### Avancado

- `Cosign` e metas de `SLSA`
- `Argo Rollouts` ou `Flagger`
- feature flags
- promocao baseada em metricas de `Prometheus`
- endurecimento de workflows com `StepSecurity`

## Recomendacao objetiva para este laboratorio

Se a ideia for evoluir este repositorio sem explodir a complexidade de uma vez, a ordem mais pragmatica seria:

1. manter `Gitleaks` e adicionar comparacao com outra ferramenta de segredos
2. manter `Dependabot` ou testar `Renovate`
3. adicionar `CodeQL` ou `Semgrep` no CI
4. adicionar `Trivy` se houver imagem/container
5. adicionar `Checkov` se houver IaC
6. endurecer workflows com `OIDC`, permissoes minimas e pin de actions

## Referencias oficiais

- CodeQL: https://github.com/github/codeql-action
- Semgrep: https://semgrep.dev/docs/deployment/add-semgrep-to-ci
- Trivy: https://trivy.dev/docs/latest/ecosystem/cicd/
- Checkov: https://github.com/bridgecrewio/checkov-action
- OPA: https://www.openpolicyagent.org/docs/cicd
- Conftest: https://github.com/open-policy-agent/conftest
- GitHub OIDC: https://docs.github.com/en/actions/concepts/security/openid-connect
- StepSecurity: https://docs.stepsecurity.io/
- Cosign: https://docs.sigstore.dev/cosign/verifying/verify/
- SLSA: https://slsa.dev/how-to/get-started
- Argo Rollouts: https://argo-rollouts.readthedocs.io/en/stable/features/canary/
- Argo Rollouts analysis: https://argoproj.github.io/argo-rollouts/features/analysis/
- Flagger: https://github.com/fluxcd/flagger
- LaunchDarkly: https://launchdarkly.com/docs/home/
- Pact: https://docs.pact.io/
- Playwright CI: https://playwright.dev/docs/ci
- Prometheus alerting: https://prometheus.io/docs/alerting/latest/overview/
