# Sistema de Matrículas

Sistema web para gerenciamento de matrículas universitárias, desenvolvido na disciplina de Desenvolvimento e Integração de Aplicações Web da PUC Minas.
https://sistema-matriculas-three.vercel.app
## Status do projeto

Protótipo funcional.

![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.10-green)
![React](https://img.shields.io/badge/React-Frontend-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)

## Índice

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades principais](#funcionalidades-principais)
- [Regras de negócio](#regras-de-negócio)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Histórias de usuário](#histórias-de-usuário)
- [Arquitetura](#arquitetura)
- [Modelagem UML](#modelagem-uml)
- [Instalação e execução](#instalação-e-execução)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Testes](#testes)
- [Documentações](#documentações)
- [Autor](#autor)

## Sobre o projeto

O sistema foi desenvolvido para facilitar a organização das matrículas de uma universidade, reunindo em uma única aplicação o gerenciamento acadêmico, a inscrição em disciplinas e a consulta de alunos matriculados.

## Funcionalidades principais

### Secretaria

- Gerenciar cursos, disciplinas, alunos e professores.
- Organizar o currículo de cada semestre.
- Configurar, abrir e encerrar o período de matrículas.
- Acompanhar as inscrições e notificações de cobrança.

  E-mail: secretaria@sistema.com
  Senha: K8!mR4#vT9@pL2xQ

A Secretaria é responsável pelo gerenciamento de alunos, professores,
cursos, disciplinas, currículos e períodos de matrícula.

### Aluno

- Consultar as disciplinas ofertadas.
- Realizar e cancelar matrículas.
- Acompanhar a situação das suas inscrições.

### Professor

- Consultar as disciplinas sob sua responsabilidade.
- Visualizar os alunos com matrículas confirmadas.

## Regras de negócio

- Cada aluno pode selecionar até quatro disciplinas obrigatórias e duas alternativas.
- As inscrições e os cancelamentos devem respeitar o período de matrículas.
- Uma disciplina precisa de pelo menos três alunos para ser ativada.
- Cada disciplina possui capacidade máxima de 60 alunos.
- Disciplinas que não atingirem o mínimo de alunos devem ser canceladas.
- Após a confirmação das matrículas, o sistema envia notificações ao serviço de cobranças simulado.
- O acesso às funcionalidades depende da autenticação do usuário.

## Tecnologias utilizadas

### Front-end

- React
- JavaScript
- Vite
- CSS Modules

### Back-end

- Java 25
- Spring Boot 4.0.10
- Apache Maven
- Spring Security
- Spring Data MongoDB

### Banco de dados

- MongoDB Atlas

## Histórias de usuário

| ID | História de usuário |
| --- | --- |
| HU01 | Como usuário, quero acessar o sistema com minhas credenciais para utilizar as funcionalidades do meu perfil. |
| HU02 | Como secretaria, quero cadastrar e atualizar informações acadêmicas para manter os registros da universidade organizados. |
| HU03 | Como secretaria, quero definir o currículo semestral para disponibilizar as disciplinas aos alunos. |
| HU04 | Como secretaria, quero configurar o período de matrículas para controlar o prazo das inscrições. |
| HU05 | Como aluno, quero consultar as disciplinas ofertadas para organizar minha grade semestral. |
| HU06 | Como aluno, quero realizar matrículas em disciplinas obrigatórias e alternativas para definir minhas preferências. |
| HU07 | Como aluno, quero cancelar inscrições durante o período permitido para modificar minhas escolhas. |
| HU08 | Como professor, quero consultar os alunos matriculados nas minhas disciplinas para acompanhar minhas turmas. |
| HU09 | Como secretaria, quero acompanhar as notificações de cobrança geradas após a confirmação das matrículas. |
| HU10 | Como secretaria, quero encerrar o período de matrículas para definir as disciplinas que serão ofertadas no semestre. |
| HU11 | Como sistema de cobranças, quero receber as informações das matrículas confirmadas para registrar as disciplinas de cada aluno. |

## Arquitetura

A aplicação utiliza uma arquitetura cliente-servidor, com o front-end desenvolvido em React e o back-end em Spring Boot.

A comunicação ocorre por meio de uma API REST. O back-end é organizado em controllers, services, repositories, models e DTOs, separando as responsabilidades da aplicação.

Os dados são armazenados no MongoDB Atlas e o controle de acesso é realizado pelo Spring Security. O serviço de cobranças funciona de maneira independente, recebendo notificações por requisições HTTP.

## Modelagem UML

### Diagrama de casos de uso

<img width="988" height="1364" alt="Diagrama de casos de uso" src="https://github.com/user-attachments/assets/43bbc0bf-c7ae-4fa5-ad49-04d87a71e1af" />

### Diagrama de classes

<img width="955" height="876" alt="Diagrama de classes" src="https://github.com/user-attachments/assets/334c996b-57a1-40da-bf0b-b6dfb2de52fe" />

### Diagrama de arquitetura

<img width="2626" height="662" alt="Diagrama de arquitetura" src="https://github.com/user-attachments/assets/f8b82772-cbe0-4820-9b95-be73585c27d2" />

## Instalação e execução

### Pré-requisitos

- Java JDK 25
- Node.js compatível com o Vite
- NPM
- Git
- MongoDB Atlas configurado

### Clonando o repositório

```bash
git clone https://github.com/MateusRibasMarques/SistemaMatriculas.git
cd SistemaMatriculas
```

### Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| SISTEMA_MATRICULAS_MONGODB_URI | Endereço de conexão com o MongoDB Atlas. |
| SECRETARIA_EMAIL | E-mail para criação inicial da conta da secretaria. |
| SECRETARIA_SENHA | Senha para criação inicial da conta da secretaria. |
| COBRANCA_API_URL | Endereço do serviço de cobranças. |
| VITE_API_URL | Endereço da API utilizada pelo front-end. |

As credenciais devem ser configuradas localmente, sem serem compartilhadas no repositório.

### Terminal 1 - Back-end

```powershell
cd Back
$env:SISTEMA_MATRICULAS_MONGODB_URI = "SUA_URI_MONGODB"
.\mvnw.cmd spring-boot:run
```

Na primeira execução, caso ainda não exista uma conta da secretaria, configure também SECRETARIA_EMAIL e SECRETARIA_SENHA antes de iniciar o back-end.

Endereço: http://localhost:8080

### Terminal 2 - Front-end

```bash
cd Front
npm install
npm run dev
```

Endereço: http://localhost:5173

### Terminal 3 - Sistema de cobranças

```bash
cd Cobrancas
java CobrancasSimulador.java
```

Endereço: http://localhost:8081

Os três serviços devem permanecer em execução durante a utilização do sistema. Cada terminal deve ser iniciado na raiz do projeto antes de executar os comandos.

## Estrutura de pastas

```text
SistemaMatriculas/
├── Back/
│   ├── src/
│   └── pom.xml
├── Front/
│   ├── src/
│   └── package.json
├── Cobrancas/
│   ├── CobrancasSimulador.java
│   └── .gitignore
└── README.md
```

- Back: API, regras de negócio e persistência dos dados.
- Front: interfaces e comunicação com a API.
- Cobrancas: simulador de recebimento das notificações.

## Testes

Durante o desenvolvimento, foram realizados testes manuais para verificar:

- Autenticação dos três perfis.
- Proteção das rotas.
- Gerenciamento dos registros acadêmicos.
- Realização e cancelamento de matrículas.
- Contagem de vagas disponíveis.
- Bloqueio do encerramento antecipado das matrículas.
- Consulta de disciplinas pelo professor.
- Recebimento de notificações pelo simulador de cobranças.
- Tratamento de notificações duplicadas.

Também foram realizadas a compilação do back-end e as verificações de lint e build do front-end.

A validação completa do encerramento das matrículas e do envio automático das cobranças permanece pendente.

## Documentações

- [Java](https://docs.oracle.com/en/java/)
- [Spring Boot](https://spring.io/projects/spring-boot)
- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [MongoDB](https://www.mongodb.com/docs/)

## Autor

- [Mateus Ribas](https://github.com/MateusRibasMarques)

Projeto acadêmico desenvolvido na PUC Minas, na disciplina de Desenvolvimento e Integração de Aplicações Web, ministrada pelo professor João Paulo Carneiro Aramuni.
