# Alternativas ao Gitleaks

Pesquisa consolidada em `2026-06-01`, com base em documentacao oficial e repositorios mantidos pelos fornecedores ou projetos.

## Leitura rapida

Se a pergunta for "qual ferramenta entra no lugar do `Gitleaks`?", a resposta pratica costuma cair em quatro perfis:

- `GitHub Secret Scanning`: melhor quando voce quer integracao nativa com o GitHub
- `TruffleHog`: melhor quando voce quer amplitude de fontes e verificacao mais profunda
- `detect-secrets`: melhor quando voce quer algo leve, local e amigavel para `pre-commit`
- `GitGuardian`: melhor quando voce quer plataforma mais completa de monitoramento e resposta

O `Gitleaks` continua forte quando o objetivo e ter um scanner OSS simples, rapido, scriptavel e controlado no proprio pipeline.

## 1. GitHub Secret Scanning

### O que e

Recurso nativo do GitHub para detectar segredos expostos em repositorios, com alertas centralizados na aba de seguranca.

### Vantagens

- Integracao nativa com repositos, PRs e alertas do GitHub
- Menos atrito operacional para times que ja vivem no ecossistema GitHub
- Bom encaixe com `push protection` e governanca central de seguranca
- Facilita operacao empresarial quando a prioridade e visibilidade por org, repo e incidente

### Desvantagens

- Fica mais acoplado ao GitHub do que um scanner CLI independente
- Menos flexivel para cenarios fora do GitHub ou para pipelines multi-plataforma
- Customizacao e experiencia variam conforme plano e recursos do GitHub habilitados
- Nao substitui sozinho a necessidade de higiene local antes do commit

### Quando faz mais sentido

- Organizacoes centradas em GitHub
- Times que querem menos manutencao de ferramenta propria
- Cenarios em que alerta e governanca importam mais que portabilidade

## 2. TruffleHog

### O que e

Scanner de segredos com foco em multiplas fontes e deteccao mais profunda, incluindo integracoes alem do repositorio Git tradicional.

### Vantagens

- Escaneia mais do que apenas um repo local, incluindo outras fontes e integracoes
- Forte proposta de verificacao de credenciais validas, reduzindo ruida em alguns cenarios
- Bom para varredura historica e para investigacao mais ampla de exposicao
- Tem boa aderencia para pipelines, uso pontual e hunts de seguranca

### Desvantagens

- Pode ser mais pesado de operar do que o fluxo enxuto do `Gitleaks`
- Nem todo time precisa da profundidade adicional no dia a dia
- Dependendo do escopo, a configuracao e a leitura operacional ficam mais complexas
- Pode ser "tool overkill" para laboratorios pequenos ou repositorios simples

### Quando faz mais sentido

- Times de seguranca que querem fazer sweep mais profundo
- Ambientes com necessidade de scan fora do Git
- Casos em que verificacao de credenciais e uma prioridade alta

## 3. detect-secrets

### O que e

Ferramenta OSS mantida no GitHub com abordagem muito usada em `pre-commit`, baseada em `baseline` para separar achados conhecidos de novos achados.

### Vantagens

- Muito boa para bloquear introducao de novos segredos sem travar o legado inteiro
- Se encaixa bem em fluxo local de desenvolvedor
- Baseline ajuda a adotar a ferramenta gradualmente
- Simples de encaixar em repositos que ainda estao limpando historico ou divida tecnica

### Desvantagens

- A estrategia de `baseline` exige disciplina para nao normalizar lixo historico
- Menos orientado a plataforma centralizada de incidentes
- Em geral exige mais desenho manual se voce quiser experiencia parecida com produto corporativo
- Nao e a melhor opcao para quem procura visibilidade organizacional ampla nativa

### Quando faz mais sentido

- Times que querem comecar pelo `pre-commit`
- Repositorios com historico legado que nao podem quebrar tudo de uma vez
- Equipes que priorizam adocao incremental

## 4. GitGuardian

### O que e

Plataforma focada em secrets detection e resposta, com monitoramento continuo e cobertura de multiplas superficies.

### Vantagens

- Proposta mais ampla que um scanner puro de CI
- Boa cobertura para monitoramento continuo e auditoria
- Tende a oferecer melhor experiencia para triagem, remediacao e fluxo de resposta
- Pode fazer mais sentido para empresas que querem centralizar processo, nao so executar um binario

### Desvantagens

- Menos leve e menos simples que rodar apenas uma ferramenta OSS no pipeline
- Custo e operacao podem nao se pagar em times pequenos
- Aumenta dependencia de plataforma de terceiro
- Para alguns casos, pode ser mais do que o repositorio realmente precisa

### Quando faz mais sentido

- Empresas com necessidade de monitoramento continuo em escala
- Times com operacao formal de AppSec ou SecOps
- Ambientes onde resposta e remediacao importam tanto quanto a deteccao

## Comparativo direto contra Gitleaks

| Opcao | Ponto forte principal | Principal limitacao frente ao Gitleaks |
| --- | --- | --- |
| `GitHub Secret Scanning` | experiencia nativa no GitHub | menor portabilidade fora do GitHub |
| `TruffleHog` | cobertura profunda e verificacao | maior complexidade operacional |
| `detect-secrets` | adocao gradual com baseline | menos governanca central nativa |
| `GitGuardian` | plataforma completa de monitoramento | maior custo e dependencia externa |

## Recomendacao pratica

- Se voce quer algo simples e OSS no CI: mantenha `Gitleaks` ou teste `TruffleHog`
- Se voce quer melhorar a prevencao local antes do CI: avalie `detect-secrets`
- Se voce quer governanca nativa no GitHub: avalie `GitHub Secret Scanning`
- Se voce quer operacao corporativa mais madura: avalie `GitGuardian`

## Referencias oficiais

- Gitleaks: https://github.com/gitleaks/gitleaks
- GitHub Secret Scanning: https://docs.github.com/en/code-security/concepts/secret-security/about-secret-scanning
- TruffleHog: https://docs.trufflesecurity.com/scan-for-secrets
- detect-secrets: https://github.com/Yelp/detect-secrets
- GitGuardian: https://docs.gitguardian.com/internal-monitoring/core-concepts/how-internal-monitoring-works

