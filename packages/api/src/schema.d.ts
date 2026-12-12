// GERADO por `pnpm --filter @app/api gen` a partir do openapi.json do autonominhos-back.
// Não edite à mão: mude a API e gere de novo.

export type paths = {
    "/auth/cadastro": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cria a família e o primeiro responsável; já devolve os tokens
         * @description Os dados do usuário não vêm aqui: chame GET /auth/eu com o token de acesso.
         */
        post: operations["AuthController_signUp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/entrar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Login do responsável por e-mail e senha
         * @description Devolve só os tokens. O JWT de acesso carrega o id do usuário (`sub`) e o papel (`role`); nome, e-mail e família vêm de GET /auth/eu.
         */
        post: operations["AuthController_signIn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/eu": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Dados de quem está logado (responsável ou criança)
         * @description O "user info": chame logo depois de entrar, cadastrar ou parear o aparelho.
         */
        get: operations["AuthController_me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/renovar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Troca o refresh token por um par novo (o antigo deixa de valer) */
        post: operations["AuthController_refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/sair": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Encerra a sessão deste aparelho */
        post: operations["AuthController_signOut"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/blocos-de-escolha": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Blocos "Eu escolho" da família */
        get: operations["BlocosDeEscolhaController_list"];
        put?: never;
        /** Cria um bloco (depois ligue as tarefas pelo `choiceGroupId`) */
        post: operations["BlocosDeEscolhaController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/blocos-de-escolha/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove o bloco (as tarefas continuam, fora do bloco) */
        delete: operations["BlocosDeEscolhaController_remove"];
        options?: never;
        head?: never;
        /** Renomeia o bloco */
        patch: operations["BlocosDeEscolhaController_update"];
        trace?: never;
    };
    "/criancas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Crianças da família */
        get: operations["FamiliasController_list"];
        put?: never;
        /** Cadastra uma criança (com preferências padrão) */
        post: operations["FamiliasController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/criancas/{childId}/agenda": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Linha do tempo da criança (padrão: hoje; até 31 dias)
         * @description Cria as ocorrências que faltam e marca como `nao_realizada` as de dias que já passaram.
         */
        get: operations["OcorrenciasController_agenda"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/criancas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Uma criança */
        get: operations["FamiliasController_get"];
        put?: never;
        post?: never;
        /** Remove a criança e tudo dela (tarefas, pontos, agenda) */
        delete: operations["FamiliasController_remove"];
        options?: never;
        head?: never;
        /** Altera os dados de uma criança */
        patch: operations["FamiliasController_update"];
        trace?: never;
    };
    "/familia": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A família de quem está logado, com responsáveis e crianças */
        get: operations["FamiliasController_getFamily"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Altera nome ou fuso da família */
        patch: operations["FamiliasController_updateFamily"];
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** API e banco respondendo */
        get: operations["HealthController_check"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ocorrencias/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Uma ocorrência */
        get: operations["OcorrenciasController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Marca etapas feitas ou a ordem escolhida (não muda o estado) */
        patch: operations["OcorrenciasController_update"];
        trace?: never;
    };
    "/ocorrencias/{id}/iniciar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Começa a tarefa (só no dia dela) */
        post: operations["OcorrenciasController_start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ocorrencias/{id}/pausar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Pausa a tarefa */
        post: operations["OcorrenciasController_pause"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ocorrencias/{id}/retomar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Retoma a tarefa pausada */
        post: operations["OcorrenciasController_resume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ocorrencias/{id}/tentar-novamente": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Recomeça uma tarefa devolvida com recado */
        post: operations["OcorrenciasController_retry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ocorrencias/{id}/terminar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Termina a tarefa: `auto` conclui e credita os pontos; `foto` e `responsavel` vão para a fila */
        post: operations["OcorrenciasController_finish"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tarefas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tarefas da família (ativas; `archived=true` para as arquivadas) */
        get: operations["TarefasController_list"];
        put?: never;
        /** Cria uma tarefa */
        post: operations["TarefasController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tarefas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Uma tarefa */
        get: operations["TarefasController_get"];
        put?: never;
        post?: never;
        /** Arquiva a tarefa (o histórico e os pontos continuam) */
        delete: operations["TarefasController_archive"];
        options?: never;
        head?: never;
        /**
         * Altera uma tarefa
         * @description As ocorrências ainda não começadas, de hoje em diante, passam a seguir o modelo novo.
         */
        patch: operations["TarefasController_update"];
        trace?: never;
    };
};
export type webhooks = Record<string, never>;
export type components = {
    schemas: {
        Agenda: {
            items: components["schemas"]["Ocorrencia"][];
            timezone: string;
            /** Format: date */
            today: string;
        };
        AlterarCrianca: {
            avatar?: string;
            birthYear?: number;
            color?: string;
            grade?: string;
            name?: string;
        };
        AlterarFamilia: {
            name?: string;
            timezone?: string;
        };
        AlterarOcorrencia: {
            completedSteps?: string[];
            order?: number;
        };
        AlterarTarefa: {
            /** @enum {string} */
            category?: "autocuidado" | "estudo" | "casa" | "organizacao" | "saude" | "familia";
            childIds?: string[];
            /** Format: uuid */
            choiceGroupId?: string | null;
            /** @enum {string} */
            confirmationLevel?: "auto" | "foto" | "responsavel";
            estimatedMinutes?: number;
            icon?: string;
            /** @enum {string} */
            period?: "manha" | "tarde" | "noite";
            points?: number;
            /** Format: uuid */
            skillId?: string;
            steps?: {
                icon?: string;
                id?: string;
                label: string;
            }[];
            time?: string;
            title?: string;
            weekdays?: number[];
        };
        BlocoDeEscolha: {
            /** Format: uuid */
            id: string;
            templateIds: string[];
            title: string;
        };
        BlocoDeEscolhaEntrada: {
            title: string;
        };
        Cadastro: {
            displayName: string;
            email: string;
            familyName: string;
            password: string;
            timezone?: string;
        };
        Crianca: {
            avatar: string;
            birthYear: number;
            color: string;
            /** Format: date-time */
            createdAt: string;
            grade: string;
            /** Format: uuid */
            id: string;
            name: string;
        };
        CriarCrianca: {
            avatar: string;
            birthYear: number;
            color: string;
            grade: string;
            name: string;
        };
        CriarTarefa: {
            /** @enum {string} */
            category: "autocuidado" | "estudo" | "casa" | "organizacao" | "saude" | "familia";
            childIds: string[];
            /** Format: uuid */
            choiceGroupId?: string | null;
            /** @enum {string} */
            confirmationLevel: "auto" | "foto" | "responsavel";
            estimatedMinutes: number;
            icon: string;
            /** @enum {string} */
            period: "manha" | "tarde" | "noite";
            points: number;
            /** Format: uuid */
            skillId: string;
            /** @default [] */
            steps: {
                icon?: string;
                id?: string;
                label: string;
            }[];
            time: string;
            title: string;
            weekdays: number[];
        };
        Entrar: {
            email: string;
            password: string;
        };
        Erro: {
            /** @enum {string} */
            code: "VALIDACAO" | "NAO_AUTENTICADO" | "SEM_PERMISSAO" | "NAO_ENCONTRADO" | "CONFLITO" | "JA_EXISTE" | "REFERENCIA_INVALIDA" | "REGRA_DE_NEGOCIO" | "CORPO_GRANDE_DEMAIS" | "MUITAS_REQUISICOES" | "ERRO_INTERNO" | "SERVICO_INDISPONIVEL" | "CREDENCIAIS_INVALIDAS" | "TRANSICAO_INVALIDA" | "ESCOLHA_JA_FEITA" | "FORA_DO_DIA" | "SALDO_INSUFICIENTE";
            details?: {
                message: string;
                path: string;
            }[];
            message: string;
            statusCode: number;
        };
        Etapa: {
            icon?: string;
            id: string;
            label: string;
        };
        Familia: {
            children: components["schemas"]["Crianca"][];
            guardians: components["schemas"]["ResponsavelResumo"][];
            /** Format: uuid */
            id: string;
            name: string;
            timezone: string;
        };
        ListaDeBlocosDeEscolha: {
            items: components["schemas"]["BlocoDeEscolha"][];
        };
        ListaDeCriancas: {
            items: components["schemas"]["Crianca"][];
        };
        ListaDeTarefas: {
            items: components["schemas"]["Tarefa"][];
        };
        Ocorrencia: {
            /** Format: uuid */
            childId: string;
            /** Format: date-time */
            completedAt: string | null;
            completedSteps: string[];
            /** Format: date */
            date: string;
            evidencePath: string | null;
            /** Format: uuid */
            id: string;
            note: string | null;
            order: number | null;
            /** Format: date-time */
            startedAt: string | null;
            /** @enum {string} */
            status: "agendada" | "em_andamento" | "pausada" | "enviada" | "tentar_de_novo" | "concluida" | "nao_realizada";
            /** Format: date-time */
            submittedAt: string | null;
            task: components["schemas"]["TarefaDaOcorrencia"];
            /** Format: uuid */
            templateId: string;
        };
        RefreshToken: {
            refreshToken: string;
        };
        ResponsavelResumo: {
            /** Format: email */
            email: string;
            /** Format: uuid */
            id: string;
            name: string;
        };
        Saude: {
            /** @enum {string} */
            database: "up";
            /** @enum {string} */
            status: "ok";
        };
        Tarefa: {
            archived: boolean;
            /** @enum {string} */
            category: "autocuidado" | "estudo" | "casa" | "organizacao" | "saude" | "familia";
            childIds: string[];
            /** Format: uuid */
            choiceGroupId: string | null;
            /** @enum {string} */
            confirmationLevel: "auto" | "foto" | "responsavel";
            /** Format: date-time */
            createdAt: string;
            estimatedMinutes: number;
            icon: string;
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            period: "manha" | "tarde" | "noite";
            points: number;
            /** Format: uuid */
            skillId: string;
            steps: components["schemas"]["Etapa"][];
            time: string;
            title: string;
            /** Format: date-time */
            updatedAt: string;
            weekdays: number[];
        };
        TarefaDaOcorrencia: {
            /** @enum {string} */
            category: "autocuidado" | "estudo" | "casa" | "organizacao" | "saude" | "familia";
            /** Format: uuid */
            choiceGroupId: string | null;
            /** @enum {string} */
            confirmationLevel: "auto" | "foto" | "responsavel";
            estimatedMinutes: number;
            icon: string;
            /** @enum {string} */
            period: "manha" | "tarde" | "noite";
            points: number;
            /** Format: uuid */
            skillId: string;
            steps: components["schemas"]["Etapa"][];
            time: string;
            title: string;
        };
        TerminarOcorrencia: {
            completedSteps?: string[];
            evidencePath?: string;
        };
        Tokens: {
            accessToken: string;
            expiresIn: number;
            refreshToken: string;
            /** @enum {string} */
            tokenType: "Bearer";
        };
        Usuario: components["schemas"]["UsuarioResponsavel"] | components["schemas"]["UsuarioCrianca"];
        UsuarioCrianca: {
            /** Format: uuid */
            childId: string;
            /** Format: uuid */
            familyId: string;
            /** Format: uuid */
            id: string;
            name: string;
            /** Format: uuid */
            pairingId: string;
            /** @enum {string} */
            role: "crianca";
        };
        UsuarioResponsavel: {
            /** Format: email */
            email: string;
            /** Format: uuid */
            familyId: string;
            /** Format: uuid */
            id: string;
            name: string;
            /** @enum {string} */
            role: "responsavel";
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
};
export type $defs = Record<string, never>;
export interface operations {
    AuthController_signUp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Cadastro"];
            };
        };
        responses: {
            /** @description Sucesso */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Tokens"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    AuthController_signIn: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Entrar"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Tokens"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    AuthController_me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Usuario"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    AuthController_refresh: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshToken"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Tokens"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    AuthController_signOut: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshToken"];
            };
        };
        responses: {
            /** @description Feito (sem corpo) */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    BlocosDeEscolhaController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListaDeBlocosDeEscolha"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    BlocosDeEscolhaController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BlocoDeEscolhaEntrada"];
            };
        };
        responses: {
            /** @description Sucesso */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlocoDeEscolha"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    BlocosDeEscolhaController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Feito (sem corpo) */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    BlocosDeEscolhaController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BlocoDeEscolhaEntrada"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlocoDeEscolha"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListaDeCriancas"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CriarCrianca"];
            };
        };
        responses: {
            /** @description Sucesso */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Crianca"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_agenda: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
            };
            header?: never;
            path: {
                childId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Agenda"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description O papel do usuário não permite esta rota */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Crianca"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Feito (sem corpo) */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlterarCrianca"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Crianca"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_getFamily: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Familia"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    FamiliasController_updateFamily: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlterarFamilia"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Familia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    HealthController_check: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Saude"];
                };
            };
        };
    };
    OcorrenciasController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlterarOcorrencia"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_start: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_pause: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_resume: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_retry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    OcorrenciasController_finish: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TerminarOcorrencia"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ocorrencia"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    TarefasController_list: {
        parameters: {
            query?: {
                archived?: string;
                childId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListaDeTarefas"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    TarefasController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CriarTarefa"];
            };
        };
        responses: {
            /** @description Sucesso */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Tarefa"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    TarefasController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Tarefa"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    TarefasController_archive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Feito (sem corpo) */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
    TarefasController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlterarTarefa"];
            };
        };
        responses: {
            /** @description Sucesso */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Tarefa"];
                };
            };
            /** @description Dados fora do formato (VALIDACAO, com `details`) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Sem login ou sessão vencida */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Não existe, ou é de outra família */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Conflito com o estado atual */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
            /** @description Regra de negócio impediu a ação */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Erro"];
                };
            };
        };
    };
}
