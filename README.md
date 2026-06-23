
## 1. Sobre o projeto

O Mecsys S.A. é uma aplicação mobile desenvolvida para auxiliar técnicos no gerenciamento de ordens de serviço.

Por meio do aplicativo, o técnico pode realizar seu cadastro, autenticar-se no sistema, abrir novas ordens de serviço, consultar as ordens registradas, concluir atendimentos e excluir registros.

A aplicação mobile está integrada a uma API REST responsável pela autenticação dos usuários, aplicação das regras do sistema e persistência das informações em banco de dados.

O projeto também possui funcionamento offline. Caso o dispositivo esteja sem comunicação com o servidor, determinadas informações são armazenadas localmente e podem ser sincronizadas posteriormente.

---

## 2. Situação-problema

Empresas que trabalham com manutenção e suporte técnico precisam registrar e acompanhar ordens de serviço de maneira organizada.

Quando o controle é realizado somente por anotações, planilhas ou sistemas disponíveis apenas em computadores, o técnico pode enfrentar dificuldades para consultar e atualizar as informações durante um atendimento externo.

Como solução, foi desenvolvido um aplicativo mobile integrado a um backend, permitindo que os técnicos tenham acesso remoto às ordens de serviço.

Além disso, o sistema utiliza armazenamento local para reduzir os impactos causados pela indisponibilidade temporária da internet ou do servidor.

---

## 3. Objetivo geral

Desenvolver uma aplicação mobile integrada a uma API REST para o gerenciamento de ordens de serviço, aplicando conceitos de arquitetura cliente-servidor, autenticação, persistência de dados, funcionamento offline e sincronização.

---

## 4. Objetivos específicos

- Permitir o cadastro de técnicos;
- Permitir a autenticação dos usuários;
- Proteger as rotas da API por meio de token;
- Permitir o cadastro de ordens de serviço;
- Listar as ordens vinculadas ao técnico autenticado;
- Atualizar o status de uma ordem de serviço;
- Excluir ordens de serviço;
- Armazenar informações localmente;
- Permitir a sincronização de registros pendentes;
- Integrar a aplicação mobile a um backend REST;
- Persistir as informações em banco de dados.

---

## 5. Requisitos do sistema

### 5.1 Requisitos funcionais

| Código | Requisito |
|---|---|
| RF01 | O sistema deve permitir o cadastro de um técnico. |
| RF02 | O sistema deve permitir que o técnico realize login. |
| RF03 | O sistema deve impedir o acesso às ordens sem autenticação. |
| RF04 | O técnico deve conseguir cadastrar uma nova ordem de serviço. |
| RF05 | O técnico deve conseguir visualizar suas ordens de serviço. |
| RF06 | O técnico deve conseguir alterar o status de uma ordem. |
| RF07 | O técnico deve conseguir excluir uma ordem de serviço. |
| RF08 | O sistema deve armazenar ordens pendentes quando o backend estiver indisponível. |
| RF09 | O sistema deve permitir a sincronização das ordens pendentes. |
| RF10 | O técnico deve conseguir encerrar sua sessão. |

### 5.2 Requisitos não funcionais

| Código | Requisito |
|---|---|
| RNF01 | A aplicação deve ser desenvolvida para dispositivos móveis. |
| RNF02 | A comunicação entre o aplicativo e o backend deve utilizar uma API REST. |
| RNF03 | Os dados devem ser enviados no formato JSON. |
| RNF04 | As rotas privadas devem utilizar autenticação por token. |
| RNF05 | Os dados devem ser armazenados em banco de dados. |
| RNF06 | O aplicativo deve possuir armazenamento local. |
| RNF07 | A interface deve ser simples e adequada ao uso mobile. |
| RNF08 | Cada usuário deve visualizar apenas as ordens vinculadas à sua conta. |

---

## 6. Tecnologias utilizadas

### Aplicação mobile

- React Native;
- Expo;
- JavaScript;
- React Navigation;
- Axios;
- AsyncStorage.

### Backend

- Node.js;
- Express;
- TypeScript;
- JSON Web Token — JWT;
- SQLite;
- CORS.

### Ferramentas

- Git;
- GitHub;
- Visual Studio Code;
- Expo Go;
- Insomnia ou Postman, caso utilizado para testar a API.

---

## 7. Arquitetura da solução

O projeto utiliza uma arquitetura cliente-servidor.

A aplicação mobile atua como cliente e envia requisições HTTP para a API REST. O backend recebe as requisições, valida a autenticação, executa as regras do sistema e acessa o banco de dados.

┌───────────────────────────┐
│ Aplicativo React Native   │
│                           │
│ Telas e navegação         │
│ AsyncStorage              │
└─────────────┬─────────────┘
              │
              │ HTTP / JSON
              │
              ▼
┌───────────────────────────┐
│ API REST                  │
│ Node.js + Express         │
│                           │
│ Autenticação JWT          │
│ Regras do sistema         │
└─────────────┬─────────────┘
              │
              ▼
┌───────────────────────────┐
│ Banco de dados SQLite     │
│                           │
│ Usuários                  │
│ Ordens de serviço         │
└───────────────────────────┘
