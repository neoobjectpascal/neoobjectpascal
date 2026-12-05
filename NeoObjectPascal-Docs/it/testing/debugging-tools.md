# Debugger ed estensione di VS Code

Oltre al framework di test, NeoObjectPascal offre strumenti per investigare, modificare ed eseguire il codice: un **debugger interattivo**, con una modalità per gli editor basata su DAP (Debug Adapter Protocol), e tre **estensioni per VS Code**. Questa guida li presenta.

## Debugger interattivo

Per eseguire il debug di un programma passo passo, avvialo con il flag `-d` (o `--debug`):

```bash
java -jar neoobjectpascal.jar -d programa.npas
```

L'interprete apre un REPL (Read-Eval-Print Loop) interattivo in cui controlli l'esecuzione. I comandi principali:

| Comando | Azione |
|---------|------|
| `b <linha>` | aggiunge un breakpoint alla riga |
| `d <linha>` | rimuove il breakpoint dalla riga |
| `list` | elenca i breakpoint attivi |
| `c`, `continue` | continua fino al prossimo breakpoint |
| `s`, `step` | esegue la riga successiva (step over) |
| `i`, `into` | entra nella funzione chiamata (step into) |
| `o`, `out` | esce dalla funzione corrente (step out) |
| `p <var>` | stampa il valore di una variabile |
| `vars` | elenca tutte le variabili dello scope corrente |
| `w <var>` | monitora (watch) le modifiche di una variabile |
| `set <var> <valor>` | modifica il valore di una variabile a runtime |
| `stack` | mostra lo stack delle chiamate |
| `q`, `quit` | termina il debugger e il programma |

### Una sessione di esempio

Considera il programma seguente:

```npas
var x: Integer;
var y: Integer;
var resultado: Integer;

begin
    x := 10;
    y := 20;
    resultado := x + y;
    WriteLn("resultado = ", resultado);
end.
```

Mettiamo un breakpoint sulla riga della somma, osserviamo `x`, ispezioniamo i valori e modifichiamo persino una variabile prima di continuare:

<Output>
debug> b 8
✓ Breakpoint adicionado na linha 8

debug> w x
✓ Watching variável: x

debug> c

⏸ PAUSADO na linha 8
  resultado := x + y;

debug> p x
x = 10 (tipo: INTEGER)

debug> vars
Variáveis locais:
  x = 10 (tipo: INTEGER)
  y = 20 (tipo: INTEGER)
  resultado = null (tipo: INTEGER)

debug> set x 50
✓ x = 50 (anterior: 10)

debug> c
resultado = 70
</Output>

::: tip Strategia dei breakpoint
Metti i breakpoint all'inizio dei loop, sulle condizioni `if` importanti, sulle chiamate di funzione e sui punti di ritorno. Combina `w` (watch) con `s` (step) per seguire esattamente quando e dove una variabile cambia.
:::

### Modalità DAP per gli editor

Per il debug grafico all'interno di un editor, l'interprete espone un server **DAP**, lo stesso protocollo che VS Code e altri editor usano per i breakpoint visivi, l'ispezione delle variabili e il controllo passo passo:

```bash
java -jar neoobjectpascal.jar --dap
```

In questa modalità l'interprete non esegue un REPL testuale: rimane in attesa che un client DAP (come VS Code) si connetta. Definisci i breakpoint facendo clic sul margine dell'editor, e usi i pulsanti di continua/step/ispeziona dell'interfaccia stessa. Di norma non avvii la modalità DAP a mano: lo fa per te l'estensione di VS Code.

Lo **Step Into (F7)** entra nel corpo dei metodi di classe e delle funzioni del tuo progetto (anche quando sono definiti in un altro file importato tramite `uses`), aprendo il file e la riga corretti. La **Call Stack** mostra ogni frame dello stack (`Classe.metodo`, funzioni e `main`) con il relativo file e riga; la scheda **Variables** mostra le variabili locali del frame selezionato, incluso `self` all'interno di un metodo. Usa **Step Over** per eseguire una chiamata senza entrarci e **Step Out** per tornare al chiamante.

Con il programma in pausa, passare il mouse su una variabile nell'editor ne mostra il valore. Nel pannello **Variables**, il comando **Set Value** modifica il valore di una variabile prima di continuare l'esecuzione.

::: tip Debug in VS Code
Durante il debug da VS Code, l'output del programma (`WriteLn`) compare nella **Debug Console** mentre il programma è in esecuzione. La risoluzione dei moduli usa come radice la directory del programma, quindi effettuare il debug di un programma che fa `uses cartella.modulo` funziona come previsto. Tuttavia, l'**input interattivo (`ReadLn`) NON è disponibile durante il debug**: restituisce un valore predefinito. Per i programmi interattivi, usa **Run** invece del debugger.
:::

## Estensione di VS Code

NeoObjectPascal offre tre estensioni per **VS Code** che trasformano l'editor in un ambiente di sviluppo completo:

### 1. NeoObjectPascal (`alvarobrito.neoobjectpascal`)

L'estensione principale include:

- **Evidenziazione della sintassi** per i file `.npas` e `.test.npas`.
- **Interprete integrato**: l'estensione include il JAR (Java ARchive) impacchettato (in `VS-Code-Extension/bin/`), quindi non devi configurare manualmente il percorso dell'interprete.
- **Comandi** per eseguire, testare ed eseguire il debug senza uscire dall'editor.

I comandi sono disponibili tramite la palette dei comandi (`Cmd/Ctrl+Shift+P`):

| Comando | Azione |
|---------|------|
| `neoobjectpascal.run` | esegue il file `.npas` corrente |
| `neoobjectpascal.debug` | avvia il debugger (tramite DAP) sul file corrente |
| `neoobjectpascal.runTest` | esegue il file `.test.npas` corrente |
| `neoobjectpascal.runAllTests` | esegue tutti i test del progetto in modo ricorsivo |
| `neoobjectpascal.build` | genera un eseguibile nativo (exe/app/bin) del progetto, vedi [Creare eseguibili nativi](./building-executables) |

### 2. NeoObjectPascal RealCoder (`alvarobrito.neoobjectpascal-realcoder`)

Tema scuro ispirato a Monokai, con sfondo nero puro e colori neon intensi per la sintassi.

### 3. NeoObjectPascal RealCoder Icons (`alvarobrito.neoobjectpascal-realcoder-icons`)

Tema di icone neon per VS Code con supporto ai file NeoObjectPascal (`.npas`), ispirato a Material Icon Theme.

::: tip Flusso consigliato
Scrivi il codice con evidenziazione e completamento automatico, esegui `neoobjectpascal.runTest` per validare il file aperto, e usa `neoobjectpascal.debug` per seguire l'esecuzione con breakpoint visivi. Il tutto usando il JAR già incluso nell'estensione.
:::

## Prossimi passi

Ora conosci gli strumenti di debug e l'estensione di NeoObjectPascal. Per consultare la sintassi completa del linguaggio in un unico posto, prosegui verso il [Riferimento del linguaggio](../reference/language-reference).
