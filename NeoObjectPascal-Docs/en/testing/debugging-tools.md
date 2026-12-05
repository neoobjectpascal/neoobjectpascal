# Debugger and VS Code extension

Beyond the testing framework, NeoObjectPascal offers tools to investigate, edit, and run code: an **interactive debugger**, which also has a DAP (Debug Adapter Protocol) mode for editors, and **extensions for VS Code**. This guide introduces both.

## Interactive debugger

To debug a program step by step, run it with the `-d` flag (or `--debug`):

```bash
java -jar neoobjectpascal.jar -d programa.npas
```

The interpreter opens an interactive REPL (Read-Eval-Print Loop) where you control execution. The main commands:

| Command | Action |
|---------|------|
| `b <line>` | adds a breakpoint on the line |
| `d <line>` | removes the breakpoint from the line |
| `list` | lists the active breakpoints |
| `c`, `continue` | continues to the next breakpoint |
| `s`, `step` | runs the next line (step over) |
| `i`, `into` | enters the called function (step into) |
| `o`, `out` | step out of the current function |
| `p <var>` | prints the value of a variable |
| `vars` | lists all variables in the current scope |
| `w <var>` | watches changes to a variable |
| `set <var> <value>` | changes the value of a variable at run time |
| `stack` | shows the call stack |
| `q`, `quit` | exits the debugger and the program |

### An example session

Consider the program below:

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

We place a breakpoint on the summation line, watch `x`, inspect values, and even modify a variable before continuing:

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

::: tip Breakpoint strategy
Place breakpoints at the start of loops, important `if` conditions, function calls, and return points. Combine `w` (watch) with `s` (step) to follow exactly when and where a variable changes.
:::

### DAP mode for editors

For graphical debugging inside an editor, the interpreter exposes a **DAP** server, the same protocol that VS Code and other editors use for visual breakpoints, variable inspection, and step-by-step control:

```bash
java -jar neoobjectpascal.jar --dap
```

In this mode the interpreter does not run a text REPL: it waits for a DAP client (such as VS Code) to connect. You set breakpoints by clicking in the editor's gutter, and use the continue/step/inspect buttons of the interface itself. You normally do not start DAP mode by hand: the VS Code extension does it for you.

**Step Into (F7)** enters the body of class methods and functions in your project (including those defined in another file imported via `uses`), opening the correct file and line. The **Call Stack** shows each stack frame (`Class.method`, functions, and `main`) with its file and line; the **Variables** tab shows the local variables of the selected frame, including `self` inside a method. Use **Step Over** to execute a call without entering it, and **Step Out** to return to the caller.

::: tip Debugging in VS Code
When debugging from VS Code, program output (`WriteLn`) appears in the **Debug Console** while the program runs. Module resolution is rooted at the program's directory, so debugging a program that uses `uses folder.module` works as expected. However, **interactive input (`ReadLn`) is NOT available while debugging**: it returns a default value. For interactive programs, use **Run** instead of the debugger.
:::

While the program is paused, **hovering over a variable** in the editor shows its current value. In the **Variables** panel, the **Set Value** option (right click on a variable) changes the value before you continue, just like the `set` command of the text debugger.

## VS Code extension

NeoObjectPascal offers three extensions for **VS Code** that turn the editor into a complete development environment:

### 1. NeoObjectPascal (`alvarobrito.neoobjectpascal`)

The main extension includes:

- **Syntax highlighting** for `.npas` and `.test.npas` files.
- **Embedded interpreter**: the extension ships the packaged JAR (Java ARchive) in `VS-Code-Extension/bin/`, so you do not need to configure the interpreter path manually.
- **Commands** to run, test, and debug without leaving the editor.

The commands are available through the command palette (`Cmd/Ctrl+Shift+P`):

| Command | Action |
|---------|------|
| `neoobjectpascal.run` | runs the current `.npas` file |
| `neoobjectpascal.debug` | starts the debugger (via DAP) on the current file |
| `neoobjectpascal.runTest` | runs the current `.test.npas` file |
| `neoobjectpascal.runAllTests` | runs all the project's tests recursively |
| `neoobjectpascal.build` | builds a native executable (exe/app/bin) of the project; see [Building native executables](./building-executables) |

### 2. NeoObjectPascal RealCoder (`alvarobrito.neoobjectpascal-realcoder`)

A dark theme inspired by Monokai, with a pure black background and intense neon syntax colors.

### 3. NeoObjectPascal RealCoder Icons (`alvarobrito.neoobjectpascal-realcoder-icons`)

A neon icon theme for VS Code with support for NeoObjectPascal files (`.npas`), inspired by the Material Icon Theme.

::: tip Recommended workflow
Write the code with highlighting and autocomplete, run `neoobjectpascal.runTest` to validate the open file, and use `neoobjectpascal.debug` to follow execution with visual breakpoints. All using the JAR that already comes with the extension.
:::

## Next steps

You now know the debugging tools and the VS Code extensions of NeoObjectPascal. To consult the complete language syntax in one place, continue to the [Language reference](../reference/language-reference).
