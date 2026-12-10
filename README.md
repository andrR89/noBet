# Block Bets

Protótipo gratuito de extensão Chrome para bloquear sites de apostas e oferecer uma pausa opcional de 30 segundos quando um endereço é barrado.

## Teste local

1. Abra `chrome://extensions` e ative **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione a pasta `extensao`.
3. Para testar sem abrir uma casa de apostas, digite `https://teste.bet.br/`. A regra brasileira bloqueia todo o sufixo `.bet.br`.
4. Para bloquear outros endereços, adicione um domínio por linha no painel da extensão.

A interface acompanha o idioma do Chrome. Há traduções para português do Brasil e de Portugal, inglês, espanhol, francês e alemão. O painel guarda os domínios extras no perfil do Chrome. A extensão não registra as tentativas de acesso, não exige conta e não consulta serviços externos para decidir o bloqueio.

## Fontes

- [HaGeZi Gambling](https://github.com/hagezi/dns-blocklists#gambling), dados sob [GPL-3.0](extensao/licencas/hagezi-license.txt). O [snapshot original](fontes/hagezi.txt.gz) é transformado em regras locais, com validação e deduplicação.
- A regra adicional `bet.br` é uma decisão do projeto e abrange domínios sob esse sufixo. A base cobre também domínios internacionais presentes no HaGeZi. O filtro atua por domínio enquanto a extensão estiver habilitada.
- A página de bloqueio aponta para informações da [OMS](https://www.who.int/news-room/fact-sheets/detail/gambling/), do [Ministério da Saúde](https://www.gov.br/saude/pt-br/campanhas-da-saude/2026/apostas-online) e da [autoexclusão brasileira](https://www.gov.br/fazenda/pt-br/composicao/orgaos/secretaria-de-premios-e-apostas/autoexclusao/perguntas-frequentes-autoexclusao/).

## Gerar o pacote

`python3 scripts/empacotar.py` gera o ZIP em `dist/`. Para gerar as regras novamente, descompacte o snapshot da lista como `hagezi.txt` e execute `python3 scripts/gerar-listas.py DIRETORIO_DA_LISTA`.
