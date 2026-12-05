package com.neoobjectpascal;

import java.util.List;

/** Raised when a source file has syntax errors. Nothing from that file is executed. */
public class NeoSyntaxException extends RuntimeException {
    private final List<String> errors;

    public NeoSyntaxException(List<String> errors) {
        super("Erros de sintaxe:\n" + String.join("\n", errors));
        this.errors = List.copyOf(errors);
    }

    /** One entry per error, formatted as {@code arquivo:linha:coluna: mensagem}. */
    public List<String> getErrors() {
        return errors;
    }
}
