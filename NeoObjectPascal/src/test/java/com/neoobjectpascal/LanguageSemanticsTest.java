package com.neoobjectpascal;

import org.antlr.v4.runtime.CharStreams;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Language semantics fixed in the 2026-12 audit (see CHANGELOG). */
class LanguageSemanticsTest {

    private static Interpreter run(String code) {
        Interpreter interp = new Interpreter();
        interp.visit(SourceParser.parse(CharStreams.fromString(code, "teste.npas")));
        return interp;
    }

    private static Object valueOf(String code, String var) {
        return run(code).getSymbolTable().get(var).getValue();
    }

    private static String stdout(String code) {
        PrintStream original = System.out;
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        System.setOut(new PrintStream(buffer, true, StandardCharsets.UTF_8));
        try {
            run(code);
        } finally {
            System.setOut(original);
        }
        return buffer.toString(StandardCharsets.UTF_8).replace("\r\n", "\n");
    }

    // ---- C1: java blocks with deep nesting ----

    @Test
    @DisplayName("java block accepts braces nested more than one level, and braces inside strings")
    void javaBlockDeepNesting() {
        String code = "var r: Integer; begin r := java:() {\n"
                + "  int total = 0;\n"
                + "  for (int i = 0; i < 3; i++) {\n"
                + "    if (i > 0) { total += i; }\n"
                + "  }\n"
                + "  String s = \"}{\"; char c = '}';\n"
                + "  // comentário com } solto\n"
                + "  /* outro { */\n"
                + "  return total + s.length() - 2;\n"
                + "}; end.";
        assertEquals(3, valueOf(code, "r"));
    }

    // ---- C2: syntax errors stop execution ----

    @Test
    @DisplayName("syntax errors are reported with file and line and nothing runs")
    void syntaxErrorsAreFatal() {
        NeoSyntaxException ex = assertThrows(NeoSyntaxException.class,
                () -> SourceParser.parse(CharStreams.fromString("begin\n  WriteLn(1 +);\nend.", "prog.npas")));
        assertFalse(ex.getErrors().isEmpty());
        assertTrue(ex.getErrors().get(0).startsWith("prog.npas:2:"), ex.getErrors().get(0));
    }

    // ---- C3: mocking standalone functions ----

    @Test
    @DisplayName("mock and verify work on standalone functions")
    void mockFunction() {
        Interpreter interp = run("function desconto(v: Integer): Integer begin return v * 10; end;\n"
                + "test \"mock\" begin\n"
                + "  var d: Integer;\n"
                + "  mock desconto thenReturn 50;\n"
                + "  d := desconto(100);\n"
                + "  expect(d).toBe(50);\n"
                + "  verify desconto;\n"
                + "end;");
        List<TestResult> results = interp.getTestResults();
        assertEquals(1, results.size());
        assertTrue(results.get(0).isPassed(), results.get(0).getErrorMessage());
    }

    @Test
    @DisplayName("mocks and recorded calls do not leak from one test into the next")
    void mocksAreIsolatedPerTest() {
        Interpreter interp = run("function f(): Integer begin return 1; end;\n"
                + "test \"primeiro\" begin var x: Integer; mock f thenReturn 9; x := f(); expect(x).toBe(9); end;\n"
                + "test \"segundo\" begin var y: Integer; y := f(); expect(y).toBe(1); end;\n"
                + "test \"terceiro\" begin verify f; end;");
        List<TestResult> results = interp.getTestResults();
        assertTrue(results.get(0).isPassed(), results.get(0).getErrorMessage());
        assertTrue(results.get(1).isPassed(), results.get(1).getErrorMessage());
        assertFalse(results.get(2).isPassed(), "verify must not see calls made by earlier tests");
    }

    // ---- A1: pipe restores the caller scope ----

    @Test
    @DisplayName("|> restores the scope after the function returns")
    void pipeRestoresScope() {
        String code = "var r: Integer;\n"
                + "function dobro(n: Integer): Integer begin return n * 2; end;\n"
                + "begin r := 5 |> dobro; var depois: Integer; depois := 1; end.";
        Interpreter interp = run(code);
        assertEquals(10, interp.getSymbolTable().get("r").getValue());
        // `depois` must live in the global scope, not in a leaked function scope.
        assertTrue(interp.getSymbolTable().getAllSymbols().containsKey("depois"));
        assertEquals(1, interp.getSymbolTable().get("depois").getValue());
    }

    // ---- A2: unknown functions are errors ----

    @Test
    @DisplayName("calling an unknown function raises a catchable error")
    void unknownFunction() {
        NeoException ex = assertThrows(NeoException.class, () -> run("begin naoExiste(1); end."));
        assertTrue(ex.getMessage().contains("naoExiste"));
        assertEquals("pegou", valueOf("var m: String; begin try begin naoExiste(); end catch (e) begin m := \"pegou\"; end; end.", "m"));
    }

    @Test
    @DisplayName("a variable holding a function reference can be called")
    void callFunctionReference() {
        String code = "var r: Integer; var f: Object;\n"
                + "function triplo(n: Integer): Integer begin return n * 3; end;\n"
                + "begin f := triplo; r := f(4); end.";
        assertEquals(12, valueOf(code, "r"));
    }

    // ---- A3: undeclared assignment ----

    @Test
    @DisplayName("assigning to an undeclared variable raises an error")
    void undeclaredAssignment() {
        NeoException ex = assertThrows(NeoException.class, () -> run("begin fantasma := 1; end."));
        assertTrue(ex.getMessage().contains("fantasma"));
    }

    // ---- A4: real division, div and mod ----

    @Test
    @DisplayName("/ always returns Real; div and mod work on integers")
    void divisionOperators() {
        assertEquals(3.5, valueOf("var r: Real; begin r := 7 / 2; end.", "r"));
        assertEquals(3.5, valueOf("var r: Object; begin r := 7 / 2; end.", "r"));
        assertEquals(3, valueOf("var r: Integer; begin r := 7 div 2; end.", "r"));
        assertEquals(-3, valueOf("var r: Integer; begin r := -7 div 2; end.", "r"));
        assertEquals(1, valueOf("var r: Integer; begin r := 7 mod 3; end.", "r"));
        assertThrows(NeoException.class, () -> run("var r: Integer; begin r := 7 div 0; end."));
        assertThrows(NeoException.class, () -> run("var r: Integer; begin r := 7.5 div 2; end."));
    }

    @Test
    @DisplayName("internal.math keeps integer semantics with div")
    void mathLibrary() {
        String code = "uses internal.math; var a: Boolean; var b: Integer;"
                + " begin a := isEven(10); b := gcd(12, 18); end.";
        Interpreter interp = run(code);
        assertEquals(Boolean.TRUE, interp.getSymbolTable().get("a").getValue());
        assertEquals(6, interp.getSymbolTable().get("b").getValue());
    }

    // ---- M1: lexical scope ----

    @Test
    @DisplayName("functions do not see the caller's local variables")
    void lexicalScope() {
        String code = "var r: String;\n"
                + "function le(): String begin return segredo; end;\n"
                + "function chamador(): String begin var segredo: String; segredo := \"vazou\"; return le(); end;\n"
                + "begin r := chamador(); end.";
        assertEquals(null, valueOf(code, "r"));
    }

    @Test
    @DisplayName("a nested function closes over its own call, even when the outer function recurses")
    void nestedFunctionPerCall() {
        String code = "var r: Integer;\n"
                + "function outer(n): Integer\n"
                + "begin\n"
                + "  var x: Integer;\n"
                + "  function inner(): Integer begin return x; end;\n"
                + "  x := n;\n"
                + "  if n > 0 then outer(n - 1);\n"
                + "  return inner();\n"
                + "end;\n"
                + "begin r := outer(2); end.";
        assertEquals(2, valueOf(code, "r"));
    }

    @Test
    @DisplayName("a plain function called from a method does not inherit the method's class rights")
    void functionDoesNotInheritClassContext() {
        String code = "class Cofre\n"
                + "  private function segredo(): Integer begin return 42; end;\n"
                + "  public function abrir(outro: Cofre): Integer begin return espiar(outro); end;\n"
                + "end;\n"
                + "function espiar(c: Cofre): Integer begin return c.segredo(); end;\n"
                + "var a: Cofre; var r: Integer;\n"
                + "begin a := new Cofre(); r := a.abrir(a); end.";
        assertThrows(NeoException.class, () -> run(code));
    }

    @Test
    @DisplayName("functions still read and write globals")
    void globalsVisible() {
        String code = "var contador: Integer;\n"
                + "function soma(): Boolean begin contador := contador + 1; return true; end;\n"
                + "begin contador := 1; soma(); soma(); end.";
        assertEquals(3, valueOf(code, "contador"));
    }

    // ---- M2: method visibility ----

    private static final String CONTA = "class Conta\n"
            + "  var saldo: Integer;\n"
            + "  constructor Create() begin self.saldo := 10; end;\n"
            + "  private function interno(): Integer begin return self.saldo; end;\n"
            + "  protected function base(): Integer begin return 1; end;\n"
            + "  public function publico(): Integer begin return self.interno() + self.base(); end;\n"
            + "end;\n"
            + "class Poupanca extends Conta\n"
            + "  public function extra(): Integer begin return self.base(); end;\n"
            + "  public function tenta(): Integer begin return self.interno(); end;\n"
            + "end;\n";

    @Test
    @DisplayName("private and protected methods are enforced; fields stay accessible")
    void methodVisibility() {
        assertEquals(11, valueOf(CONTA + "var c: Conta; var r: Integer; begin c := new Conta(); r := c.publico(); end.", "r"));
        assertEquals(10, valueOf(CONTA + "var c: Conta; var r: Integer; begin c := new Conta(); r := c.saldo; end.", "r"));
        assertEquals(1, valueOf(CONTA + "var p: Poupanca; var r: Integer; begin p := new Poupanca(); r := p.extra(); end.", "r"));
        assertEquals(11, valueOf(CONTA + "var p: Poupanca; var r: Integer; begin p := new Poupanca(); r := p.publico(); end.", "r"));
        assertThrows(NeoException.class,
                () -> run(CONTA + "var c: Conta; var r: Integer; begin c := new Conta(); r := c.interno(); end."));
        assertThrows(NeoException.class,
                () -> run(CONTA + "var c: Conta; var r: Integer; begin c := new Conta(); r := c.base(); end."));
        assertThrows(NeoException.class,
                () -> run(CONTA + "var p: Poupanca; var r: Integer; begin p := new Poupanca(); r := p.tenta(); end."));
    }

    // ---- M3: parameter types ----

    @Test
    @DisplayName("arguments are converted to the declared parameter type")
    void parameterCoercion() {
        String code = "var r: Object;\n"
                + "function metade(n: Real): Real begin return n; end;\n"
                + "begin r := metade(3); end.";
        assertEquals(3.0, valueOf(code, "r"));
    }

    @Test
    @DisplayName("WriteLn of an integer division prints a Real")
    void divisionOutput() {
        assertEquals("3.5\n", stdout("begin WriteLn(7 / 2); end."));
    }

    // ---- CSV rows are indexable lists ----

    @Test
    @DisplayName("CSV.parse stores rows as lists, so rows[i][j] works")
    void csvRowsAreIndexable() {
        String code = "var dados: Object; var r: String;\n"
                + "begin CSV.parse(\"nome,idade\nCarina,30\") into dados;\n"
                + "r := dados[1][0]; end.";
        assertEquals("Carina", valueOf(code, "r"));
        assertEquals("nome custa idade\nCarina custa 30\n",
                stdout("var ls: Object; var l: Object;\n"
                        + "begin CSV.parse(\"nome,idade\nCarina,30\") into ls;\n"
                        + "for l in ls do WriteLn(l[0], \" custa \", l[1]); end."));
    }

    @Test
    @DisplayName("malformed JSON raises a catchable error instead of leaving the variable empty")
    void malformedJsonFails() {
        assertThrows(NeoException.class,
                () -> run("var d: Object; begin JSON.parse('{\"nome\": ') into d; end."));
        String out = stdout("var d: Object; var e: String;\n"
                + "begin try begin JSON.parse('{\"nome\": ') into d; end\n"
                + "catch (e) begin WriteLn(\"Capturado\"); end; end.");
        assertEquals("Capturado\n", out);
    }

    // ---- Numeric parameters reject non-numeric strings ----

    @Test
    @DisplayName("a non-numeric String bound to an Integer or Real raises a catchable error")
    void nonNumericStringToNumberFails() {
        String fn = "function dobro(n: Integer): Integer begin return n * 2; end;\n";
        assertEquals(84, valueOf("var r: Integer;\n" + fn + "begin r := dobro(' 42 '); end.", "r"));
        assertThrows(NeoException.class,
                () -> run("var r: Integer;\n" + fn + "begin r := dobro('abc'); end."));
        assertThrows(NeoException.class, () -> run("var x: Integer; begin x := 'abc'; end."));
        assertThrows(NeoException.class, () -> run("var x: Real; begin x := 'abc'; end."));
        assertEquals("Capturado: Cannot convert 'abc' to Integer\n",
                stdout("var e: String;\n" + fn
                        + "begin try begin dobro('abc'); end catch (e) begin WriteLn(\"Capturado: \", e); end; end."));
    }

    // ---- Lists and the arithmetic operators ----

    @Test
    @DisplayName("+ joins two lists into a new list and leaves both operands unchanged")
    void plusConcatenatesLists() {
        String code = "var a: Object; var b: Object; var c: Object; begin a := [1, 2]; b := [3]; c := a + b; end.";
        Interpreter interp = run(code);
        assertEquals(List.of(1, 2, 3), interp.getSymbolTable().get("c").getValue());
        assertEquals(List.of(1, 2), interp.getSymbolTable().get("a").getValue());
        assertEquals(List.of(3), interp.getSymbolTable().get("b").getValue());
    }

    @Test
    @DisplayName("+ builds a list of rows, the shape a Table expects")
    void plusAppendsRows() {
        String code = "var m: Object; begin m := []; m := m + [[\"Ana\", \"Admin\"]]; m := m + [[\"Bia\", \"Editor\"]]; end.";
        assertEquals(List.of(List.of("Ana", "Admin"), List.of("Bia", "Editor")), valueOf(code, "m"));
    }

    @Test
    @DisplayName("arithmetic between a list and a non-list fails instead of yielding 0")
    void listArithmeticMismatchFails() {
        for (String expr : new String[] {"[1] + 5", "5 + [1]", "[1] - [1]", "[1] * 2", "#{ a: 1 } + 1"}) {
            NeoException e = assertThrows(NeoException.class,
                    () -> run("var x: Object; begin x := " + expr + "; end."), expr);
            assertTrue(e.getMessage().contains("lista") || e.getMessage().contains("registro"), e.getMessage());
        }
    }

    @Test
    @DisplayName("an unassigned variable counts as an empty list next to a list")
    void unassignedPlusListIsList() {
        assertEquals(List.of(List.of(1)), valueOf("var m: Object; begin m := m + [[1]]; end.", "m"));
        assertEquals(List.of(2), valueOf("var m: Object; var r: Object; begin r := [2] + m; end.", "r"));
    }

    @Test
    @DisplayName("div and mod with a list fail instead of yielding 0")
    void intOpsRejectLists() {
        assertThrows(NeoException.class, () -> run("var x: Object; begin x := [1] div 2; end."));
        assertThrows(NeoException.class, () -> run("var x: Object; begin x := [4] mod 2; end."));
    }

    @Test
    @DisplayName("an unassigned variable still counts as 0 in arithmetic")
    void nullStillCountsAsZero() {
        assertEquals(1, valueOf("var n: Object; var r: Integer; begin r := n + 1; end.", "r"));
    }
}
