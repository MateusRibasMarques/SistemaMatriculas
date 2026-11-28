
# Sistema de Matrículas

## Sobre o projeto

O sistema foi desenvolvido para facilitar a organização das matrículas de uma universidade, reunindo em uma única aplicação o gerenciamento acadêmico, a inscrição em disciplinas e a consulta de alunos matriculados.



### Secretaria

- Gerenciar cursos, disciplinas, alunos e professores.
- Organizar o currículo de cada semestre.
- Configurar o período de matrículas.
- Acompanhar as inscrições e notificações de cobrança.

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
- Após a confirmação das matrículas, o sistema envia notificações ao serviço de cobranças simulado.
- O acesso às funcionalidades depende da autenticação do usuário.

## Tecnologias utilizadas

- Java 25
- Spring Boot
- Apache Maven
- React
- Vite
- MongoDB Atlas
- Spring Security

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

## Modelagem UML

### Diagrama de casos de uso
<img width="988" height="1364" alt="USO" src="https://github.com/user-attachments/assets/43bbc0bf-c7ae-4fa5-ad49-04d87a71e1af" />

### Diagrama de classes
<img width="955" height="876" alt="CLASSE" src="https://github.com/user-attachments/assets/334c996b-57a1-40da-bf0b-b6dfb2de52fe" />


### Diagrama de arquitetura
<img width="2626" height="662" alt="mermaid-diagram" src="https://github.com/user-attachments/assets/f8b82772-cbe0-4820-9b95-be73585c27d2" />


