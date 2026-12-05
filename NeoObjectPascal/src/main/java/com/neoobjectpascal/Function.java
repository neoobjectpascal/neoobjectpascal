package com.neoobjectpascal;

import java.util.Collections;
import java.util.List;

public class Function {
    private final String name;
    private final List<String> parameters;
    // Declared type per parameter; an entry is null when the parameter has no type annotation.
    private final List<Type> parameterTypes;
    private final NeoObjectPascalParser.BlockContext body;
    // Scope the function was declared in. Calls run in a child of this scope (lexical scoping),
    // never in a child of the caller's scope.
    private final SymbolTable closure;
    // self and the declaring class captured with the closure (null for top-level functions), so a
    // function nested in a method keeps `self` while a plain function gets no class rights.
    private final ObjectInstance boundInstance;
    private final ClassDefinition boundClass;

    public Function(String name, List<String> parameters, List<Type> parameterTypes,
                    NeoObjectPascalParser.BlockContext body, SymbolTable closure) {
        this(name, parameters, parameterTypes, body, closure, null, null);
    }

    public Function(String name, List<String> parameters, List<Type> parameterTypes,
                    NeoObjectPascalParser.BlockContext body, SymbolTable closure,
                    ObjectInstance boundInstance, ClassDefinition boundClass) {
        this.name = name;
        this.parameters = List.copyOf(parameters);
        this.parameterTypes = Collections.unmodifiableList(parameterTypes);
        this.body = body;
        this.closure = closure;
        this.boundInstance = boundInstance;
        this.boundClass = boundClass;
    }

    public String getName() {
        return name;
    }

    public List<String> getParameters() {
        return parameters;
    }

    public List<Type> getParameterTypes() {
        return parameterTypes;
    }

    public NeoObjectPascalParser.BlockContext getBody() {
        return body;
    }

    public ObjectInstance getBoundInstance() {
        return boundInstance;
    }

    public ClassDefinition getBoundClass() {
        return boundClass;
    }

    public SymbolTable getClosure() {
        return closure;
    }
}
