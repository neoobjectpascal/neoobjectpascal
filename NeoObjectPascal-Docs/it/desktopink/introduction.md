# DesktopInk: introduzione

**DesktopInk** crea finestre desktop native a partire da un programma NeoObjectPascal. È il terzo framework di interfaccia del linguaggio, accanto a TerminalInk (terminale) e WebInk (browser), e segue lo stesso modello: lo stato vive in variabili globali, gli handler sono funzioni normali e la schermata è una funzione che restituisce un albero di componenti.

La finestra è una vera finestra Swing, senza dipendenze esterne.

```npas
uses desktopink;

var cliques: Integer;

function contar(): Boolean
begin
    cliques := cliques + 1;
    return true;
end;

function tela(): Object
begin
    return Window(#{}, [
        Heading(#{ level: 1 }, "Contador"),
        Text(#{}, "Cliques: " + cliques),
        Button(#{ onClick: contar }, "Somar")
    ]);
end;

begin
    cliques := 0;
    render(#{ principal: tela }, #{ title: "Contador", width: 480, height: 320, centered: true });
end.
```

- `uses desktopink;` registra i componenti e `render`.
- `render(schermate, opzioni)` apre la finestra e blocca il programma finché non viene chiusa. La prima funzione di `schermate` è la schermata mostrata.
- In un ambiente senza schermo (per esempio un server di CI (Continuous Integration)), `render` non apre nulla, stampa un avviso nel terminale e ritorna.

::: tip TerminalInk, WebInk e DesktopInk non si mescolano
Un programma usa un solo framework di interfaccia. Mescolare `desktopink` con `terminalink` o `webink` genera un errore.
:::

## Opzioni di rendering

Il secondo argomento di `render` accetta queste opzioni:

| Opzione | Default | Effetto |
| --- | --- | --- |
| `title` | `"DesktopInk"` | Titolo della finestra |
| `width`, `height` | `960`, `720` | Dimensione iniziale in pixel |
| `centered` | `true` | Centra la finestra sullo schermo (ignorato con `maximized`) |
| `maximized` | `false` | Apre la finestra massimizzata |
| `theme` | `"auto"` | `"light"`, `"dark"`, `"system"` o `"auto"` (gli ultimi due seguono l'aspetto del sistema) |

## Tema

DesktopInk ha un tema chiaro e uno scuro, ciascuno con 13 colori semantici (sfondo, testo, primario, secondario, bordo, distruttivo e altri). I valori `"system"` e `"auto"` scelgono tra i due in base alla luminosità dello sfondo del Look and Feel attivo di Swing; `"auto"` è il valore predefinito.

Il tema viene fissato all'apertura della finestra e non può essere cambiato durante l'esecuzione.

## Componenti

DesktopInk offre componenti di layout, testo e stato, input, dati e una finestra modale. Vedi la [lista completa dei componenti](./components).

## Ciclo di aggiornamento

1. L'utente interagisce con un componente.
2. Swing chiama l'handler NeoObjectPascal corrispondente, che modifica lo stato globale.
3. Il runtime ridisegna: chiama di nuovo la funzione della schermata e sostituisce il contenuto della finestra con il nuovo albero.

Ridisegnano la finestra: `onClick` di `Button`, `onChange` di `Select`, di `Checkbox` e delle celle di `Table`, `onRowClick`, `onSave` e `onClose` del modal.

L'`onChange` di `TextInput`, `PasswordInput` e `TextArea` invece non ridisegna la finestra, di proposito: sostituire il campo a ogni tasto gli toglierebbe il focus e il cursore. Il nuovo valore è già nello stato e compare al prossimo evento che ridisegna.

Gli handler girano sull'EDT (Event Dispatch Thread), il thread degli eventi di Swing. Un handler lento blocca la finestra finché non termina.

## Limiti noti

- Non c'è navigazione tra schermate (`navigate`) né cambio di tema durante l'esecuzione (`setTheme`), che esistono in TerminalInk e WebInk.
- Non ci sono grafici (`Chart`), che esistono in WebInk.
- Ogni evento ricostruisce l'intero albero dei componenti; schermate molto grandi possono diventare lente.

::: tip Eseguibile nativo
Usa `--build` per generare un eseguibile nativo. Vedi [Creare eseguibili nativi](../testing/building-executables).
:::

Prosegui con tutti i [Componenti DesktopInk](./components).
