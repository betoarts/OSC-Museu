![Capa do OSC Museu: símbolo de reprodução e ondas de sinal em dourado](assets/capa-readme.png)

# OSC Museu

Aplicativo Android para acionar conteúdo em instalações interativas por OSC. Um vídeo em tela cheia funciona como botão: ao tocá-lo, o tablet envia um comando OSC pela rede e apresenta um vídeo de espera antes de liberar o próximo acionamento.

## Instalação

Baixe o APK disponível nas [Releases](https://github.com/betoarts/OSC-Museu/releases) e instale-o no tablet Android. A versão disponibilizada é um APK de teste assinado em modo debug. O tablet precisa alcançar os equipamentos OSC pela rede.

## Como usar

1. Abra o OSC Museu e toque no vídeo para enviar o comando.
2. Durante a espera, o segundo vídeo é reproduzido uma vez e permanece no quadro final.
3. Após o tempo configurado, o vídeo inicial volta a ficar disponível.

Para abrir as configurações, mantenha pressionado o **canto superior direito por 3 segundos**. No menu é possível editar o endereço OSC, a porta UDP, os destinos IPv4 e o tempo de espera, além de selecionar vídeos armazenados no tablet. As configurações e cópias dos vídeos ficam no armazenamento do aplicativo; limpar seus dados ou desinstalá-lo pode removê-los.

O Android envia OSC diretamente, sem servidor externo. A troca de tela não confirma a entrega do pacote UDP: verifique o recebimento no equipamento.

## Configuração inicial

| Item | Valor padrão |
| --- | --- |
| Endereço OSC | `/composition/columns/2/connect` |
| Argumento | inteiro `1` |
| Porta UDP | `7000` |
| Destinos | `172.30.4.106`, `172.30.4.107`, `172.30.4.108` |
| Espera | 20 segundos |

## Gerar o APK

No Windows, são necessários Node.js, JDK 21 e Android SDK com API 35 e Build-Tools. Não é necessário Android Studio.

```powershell
npm install
npm run android:apk
```

O APK de teste é gerado em `android/app/build/outputs/apk/debug/app-debug.apk`. O comando `npm run android:sdk` instala os componentes do SDK e aceita suas licenças. Para release de produção, configure uma chave própria de assinatura; `npm run android:apk:release` gera um APK sem assinatura.

## Projeto e documentação

- `src/`: interface, configurações e fluxo dos vídeos.
- `android/`: projeto nativo e plugin de envio OSC/UDP.
- `video/`: vídeos padrão incorporados ao aplicativo.
- `server.js`: servidor necessário apenas para a versão web.
- [Documentação completa](DOCUMENTACAO_OSC_MUSEU.md): operação, manutenção e solução de problemas.
- [Configuração do tablet com Fully Kiosk](CONFIGURACAO_TABLET_FULLY.md): inicialização automática, bloqueio e testes.

Para executar a versão web com servidor local, use `npm run dev`. A configuração OSC da versão web fica em `server.js` e é independente da configuração salva no tablet.

## Licença

Este projeto está disponível sob a [Licença MIT](LICENSE).
