# OSC Museu — documentação

## Visão geral

O OSC Museu é uma aplicação para tablet Android que apresenta um vídeo em tela cheia. O próprio vídeo funciona como botão: ao ser tocado, a aplicação tenta enviar um comando OSC aos equipamentos configurados e exibe uma tela de espera. O aplicativo Android não precisa de servidor para funcionar; ele envia os pacotes diretamente pela rede.

Também existe uma versão web para execução em navegador. Nessa versão, o navegador se comunica com um servidor Node.js, que faz o envio OSC.

## Operação no tablet

Para preparar o Fire com inicialização automática e bloqueio via Fully Kiosk, consulte [Configuração do tablet com Fully Kiosk](CONFIGURACAO_TABLET_FULLY.md).

1. Conecte o tablet à rede que permite acesso aos equipamentos OSC.
2. Abra **OSC Museu**. O vídeo inicial aparece em tela cheia e se repete.
3. Toque em qualquer parte do vídeo para acionar o comando Play.
4. O vídeo de espera aparece e toca uma vez. Ao terminar, permanece no quadro final.
5. Após o tempo configurado (20 segundos por padrão), o vídeo inicial retorna e pode ser acionado novamente.

O intervalo é mantido na memória da página; reiniciar o aplicativo ou recarregar a página reinicia o bloqueio. A tela de espera aparece mesmo se ocorrer falha de envio; atualmente o aplicativo não mostra uma confirmação ou erro na tela.

## Configuração OSC

No Android, mantenha pressionado o canto superior direito da tela por três segundos para abrir o menu oculto. Edite o endereço OSC, a porta UDP, os destinos IPv4 (um por linha) e o tempo de espera em segundos; depois toque em **Salvar**. Os valores ficam gravados no armazenamento local do aplicativo e continuam disponíveis após fechá-lo. Apagar os dados do aplicativo ou desinstalá-lo pode remover essas configurações. Alterações aplicam-se ao próximo acionamento; uma espera já iniciada mantém o prazo original. O menu está disponível no APK Android; a versão web usa a configuração do servidor.

O menu mostra também os **acionamentos registrados** neste tablet. Conta cada toque aceito após o tempo de espera, mesmo que o envio OSC falhe; não identifica pessoas únicas nem confirma o recebimento. Começa em zero na instalação desta versão, não recupera acionamentos anteriores e pode ser apagado ao limpar os dados ou desinstalar o aplicativo.

### Trocar vídeos no tablet

No mesmo menu, use **Vídeo inicial** ou **Vídeo de espera** para abrir o seletor de arquivos do Android e escolher um vídeo compatível. Toque em **Salvar** para copiar os arquivos selecionados para o armazenamento do aplicativo. Eles permanecem disponíveis após fechar o app e mesmo se o arquivo original for movido. É necessário espaço livre no tablet. Para voltar aos arquivos incorporados ao APK, marque a opção de restaurar o vídeo padrão e salve. Apagar os dados do app ou desinstalá-lo pode remover os vídeos importados. A reprodução depende do formato e dos codecs suportados pelo tablet.

| Item | Valor atual |
| --- | --- |
| Transporte | UDP |
| Endereço OSC | `/composition/columns/2/connect` |
| Argumento | inteiro `1` |
| Porta | `7000` |
| Destinos | `172.30.4.106`, `172.30.4.107`, `172.30.4.108` |

No Android, o plugin nativo monta e envia o pacote para cada destino. O envio UDP não confirma que o equipamento recebeu ou executou o comando. Para validar a instalação, faça um teste no tablet e confirme o recebimento nos equipamentos ou em um monitor OSC na mesma rede.

Na versão web, o servidor também contém um evento `stop`, mas a interface atual não possui botão Stop nem envia esse evento.

## Instalação do APK

O APK de teste gerado pelo projeto fica em:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

Copie o arquivo para o tablet, abra-o e siga as instruções de instalação do Android. Se solicitado, autorize a instalação de aplicativos pela origem usada para abrir o arquivo. Para atualizar uma instalação existente, o novo APK precisa ter uma assinatura compatível com a versão instalada.

O projeto usa identificador Android `com.nbaallstar.osccontroller` e tem `minSdkVersion` 23. A compatibilidade e a reprodução devem ser verificadas no tablet de destino.

## Gerar um novo APK no Windows

São necessários Node.js, JDK 21 e Android SDK com plataforma API 35 e Build-Tools. Não é necessário abrir o Android Studio. Configure `JAVA_HOME` para o JDK 21 e `ANDROID_HOME` ou `ANDROID_SDK_ROOT` para a raiz do SDK; o script também procura o SDK em `%LOCALAPPDATA%\Android\Sdk`.

Na pasta do projeto:

```powershell
npm install
npm run android:apk
```

O comando compila a interface, sincroniza os arquivos com o projeto Android e gera o APK de teste no caminho indicado acima. Para configurar o SDK com o instalador fornecido pelo projeto, execute `npm run android:sdk` com JDK 21 ativo. Esse script baixa componentes, aceita as licenças do SDK e configura variáveis de ambiente do usuário.

`npm run android:apk:release` gera um APK de release **sem assinatura**. Para instalá-lo ou distribuí-lo, é necessário configurar e preservar uma chave de assinatura apropriada.

## Alterações frequentes

- **Tempo de espera, IP, porta e endereço OSC do APK:** use o menu oculto no tablet. Os valores padrão de fábrica estão em `DEFAULT_SETTINGS` em `src/main.js`.
- **Configuração OSC da versão web:** atualize também os destinos e endereços correspondentes em `server.js`. As configurações Android e web são independentes.
- **Vídeos:** use o seletor no menu do tablet. Para alterar os arquivos padrão incorporados ao APK, substitua `video/intro.mp4` (acionamento, em loop) e `video/waiting.mp4` (espera, uma reprodução) e gere outro APK.
- **Nome do app:** altere `appName` em `capacitor.config.json` e os nomes em `android/app/src/main/res/values/strings.xml`.

Alterações no código ou nos vídeos exigem gerar e instalar um novo APK com `npm run android:apk`; alterações feitas no menu do tablet não exigem novo build.

## Estrutura principal

| Caminho | Função |
| --- | --- |
| `index.html` | Elementos dos vídeos e botão de acionamento |
| `src/main.js` | Fluxo da interface, tempo de espera e escolha entre OSC nativo e servidor web |
| `src/style.css` | Apresentação em tela cheia |
| `video/` | Arquivos MP4 incorporados ao build |
| `android/app/src/main/java/com/nbaallstar/osccontroller/OscPlugin.java` | Codificação e envio OSC/UDP no Android |
| `android/app/src/main/java/com/nbaallstar/osccontroller/MainActivity.java` | Registro do plugin e modo tela cheia Android |
| `server.js` | Servidor Socket.IO e envio OSC da versão web |
| `scripts/build-apk.ps1` | Sincronização e compilação do APK |

## Solução de problemas

**O toque não aciona o equipamento:** confirme que instalou o APK atualizado, que o tablet está na rede correta e que os três IPs e a porta UDP 7000 são alcançáveis. Verifique no receptor o endereço OSC e o tipo inteiro do argumento. Como UDP não confirma a entrega, use um monitor OSC ou logs do receptor para confirmar a chegada.

**A tela de espera aparece, mas nada acontece:** a interface não informa falhas de envio; a troca de tela por si só não confirma que o OSC foi entregue. Verifique a rede e o receptor.

**O Gradle informa `invalid source release: 21`:** confirme `java -version` e `JAVA_HOME`, e use um JDK 21.

**O Gradle não encontra o SDK:** instale os componentes com `npm run android:sdk` ou configure `ANDROID_HOME` para a raiz de uma instalação existente. O script de build cria `android/local.properties` com o caminho selecionado.

**O comando npm não encontra `package.json`:** abra o terminal na pasta raiz do projeto antes de executar os comandos.
