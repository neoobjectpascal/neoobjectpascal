package com.neoobjectpascal;

import java.util.*;

class InterpreterState {

    // Program-level scope. Methods run in a child of it, and top-level functions close over it.
    final SymbolTable globalScope = new SymbolTable();
    SymbolTable symbolTable = globalScope;
    final Map<String, Function> functions = new HashMap<>();
    final Map<String, ClassDefinition> classes = new HashMap<>();
    final Map<String, InterfaceDefinition> interfaces = new HashMap<>();
    // Java-backed built-in functions callable by name (e.g. TerminalInk widgets).
    final Map<String, NativeFunction> nativeFunctions = new HashMap<>();
    // Names of native modules already registered via `uses` (avoid double registration).
    final Set<String> loadedNativeModules = new HashSet<>();
    ObjectInstance currentInstance = null;
    // Class that declares the method currently running (lexical, not the runtime class of self).
    // Used to enforce private/protected method visibility.
    ClassDefinition currentClass = null;
    final List<TestResult> testResults = new ArrayList<>();
    final MockManager mockManager = new MockManager();
    Debugger debugger = new Debugger();
    boolean isTestMode = false;
    boolean suppressWarnings = false;
    String baseDirectory = "./";
    Scanner inputScanner = new Scanner(System.in);

    static Type resolveType(NeoObjectPascalParser.TypeContext ctx) {
        if (ctx.TYPE_INTEGER() != null) return Type.INTEGER;
        if (ctx.TYPE_STRING() != null) return Type.STRING;
        if (ctx.TYPE_BOOLEAN() != null) return Type.BOOLEAN;
        if (ctx.TYPE_REAL() != null) return Type.REAL;
        if (ctx.TYPE_DOUBLE() != null) return Type.REAL;   // Double is an alias of Real
        if (ctx.TYPE_FLOAT() != null) return Type.REAL;    // Float is an alias of Real
        if (ctx.TYPE_DATE() != null) return Type.DATE;
        if (ctx.TYPE_TIME() != null) return Type.TIME;
        if (ctx.TYPE_DATETIME() != null) return Type.DATETIME;
        if (ctx.TYPE_CURRENCY() != null) return Type.CURRENCY;
        if (ctx.TYPE_OBJECT() != null) return Type.OBJECT;
        if (ctx.ARRAY() != null) return Type.ARRAY;
        return Type.OBJECT;
    }

    /** Declared types of a parameter list, with null for parameters that have no annotation. */
    static List<Type> parameterTypes(NeoObjectPascalParser.ParameterListContext ctx) {
        List<Type> types = new ArrayList<>();
        if (ctx != null) {
            for (NeoObjectPascalParser.ParameterContext p : ctx.parameter()) {
                types.add(p.type() != null ? resolveType(p.type()) : null);
            }
        }
        return types;
    }

    static List<String> parameterNames(NeoObjectPascalParser.ParameterListContext ctx) {
        List<String> names = new ArrayList<>();
        if (ctx != null) {
            for (NeoObjectPascalParser.ParameterContext p : ctx.parameter()) {
                names.add(p.identifier().getText());
            }
        }
        return names;
    }
}
