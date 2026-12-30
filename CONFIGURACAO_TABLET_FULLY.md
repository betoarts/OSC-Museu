# Configuração do tablet com OSC Museu e Fully Kiosk

Este guia registra a configuração usada para manter o OSC Museu em tela cheia e o Fully Kiosk Browser ativo para gerenciamento pela rede e sensores.

## Ambiente testado

- Tablet: Amazon Fire HD 8, 10ª geração (modelo `KFONWI`).
- Sistema: Fire OS 7, baseado no Android 9 (API 28).
- Fully Kiosk Browser: versão 1.42.5, com licença PLUS informada pelo responsável.
- Aplicativo principal: OSC Museu, pacote `com.nbaallstar.osccontroller`.

Os nomes das opções e as permissões podem variar em outras versões ou modelos. Preserve as configurações existentes de gerenciamento e sensores do Fully.

## Preparação

1. Instale o OSC Museu e o Fully Kiosk Browser no tablet. Use um APK compatível e assinado de forma compatível com atualizações futuras.
2. Ative a licença PLUS do Fully e configure o acesso de gerenciamento pela rede e os sensores necessários para a instalação.
3. Conecte o tablet à rede dos equipamentos OSC e confirme os IPs e a porta de destino.
4. Defina e registre em local seguro o PIN de desbloqueio do tablet e as credenciais administrativas do Fully. Confira como sair do modo quiosque antes de disponibilizar o aparelho ao público.
5. No OSC Museu, mantenha pressionado o canto superior direito por três segundos para acessar endereço OSC, porta, IPs, tempo de espera e vídeos. Salve e teste o recebimento no equipamento.

## Configurar o Fully

1. Abra as configurações do Fully. Em **Kiosk Mode**, procure **Single App Mode** e selecione **OSC Museu** como aplicativo principal.
2. Ative o modo quiosque do Fully e conceda as permissões que forem necessárias para a configuração desejada. Mantenha uma forma de saída administrativa protegida.
3. Em **Device Management**, ative **Launch on Boot** para iniciar o Fully quando o tablet for ligado.
4. Saia das configurações e verifique se o OSC Museu aparece em tela cheia. Confirme que o gerenciamento remoto e os sensores continuam respondendo.

No aparelho testado, o usuário confirmou a seleção do OSC Museu no Single App Mode e a ativação do quiosque. A opção **Launch on Boot** foi observada como ligada. O serviço do Fully permaneceu ativo enquanto o OSC Museu estava em primeiro plano.

## Teste obrigatório em cada tablet

1. Com o tablet acessível a um responsável, reinicie-o.
2. Se aparecer a tela de bloqueio, desbloqueie com o PIN. No Fire testado, o PIN foi necessário após a reinicialização; a abertura anterior ao desbloqueio não foi confirmada.
3. Verifique se o Fully inicia e se o OSC Museu aparece em primeiro plano sem intervenção adicional.
4. Teste, sob supervisão, se os controles de navegação conseguem sair do aplicativo e se a saída administrativa funciona. No teste relatado, não foi possível fechar o OSC Museu.
5. Confirme o acesso de gerenciamento e os sensores do Fully; o serviço em segundo plano, por si só, não comprova cada função.
6. Toque no vídeo e confirme nos receptores o recebimento OSC. Confira também a tela de espera e o retorno ao vídeo inicial.

## Limites e recuperação

O estado Android `mLockTaskModeState=NONE` foi observado durante a configuração testada. Portanto, o teste demonstra o comportamento de bloqueio relatado com o Fully, mas não comprova que o modo nativo de tarefa bloqueada ou Device Owner esteja ativo.

Se o Fully ou o OSC Museu não iniciar, desbloqueie o tablet, confira **Launch on Boot**, **Single App Mode**, licença e permissões, e repita o teste. Se o OSC Museu abrir mas não enviar, verifique rede, IPs e UDP 7000 ou a porta configurada; o protocolo não confirma entrega por si só.

Não remova administradores existentes, altere o proprietário do dispositivo ou redefina o tablet sem avaliar as consequências. O Fire testado tinha o Controle dos Pais da Amazon como administrador do perfil. Alguns métodos de provisionamento para gerenciamento dedicado podem exigir redefinição e afetar dados e configuração existentes.

## Referências

- [Fully Kiosk: uso de outros aplicativos](https://www.fully-kiosk.com/docs/en/faq/otherapps)
- [Fully Kiosk: gerenciamento e inicialização](https://www.fully-kiosk.com/docs/en/configuration/device-management)
- [Android: modo de tarefa bloqueada](https://developer.android.com/work/dpc/dedicated-devices/lock-task-mode)
