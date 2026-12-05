package com.neoobjectpascal;

import org.antlr.v4.runtime.BaseErrorListener;
import org.antlr.v4.runtime.CharStream;
import org.antlr.v4.runtime.CommonTokenStream;
import org.antlr.v4.runtime.RecognitionException;
import org.antlr.v4.runtime.Recognizer;

import java.util.ArrayList;
import java.util.List;

/**
 * Single entry point for turning NeoObjectPascal source into a parse tree.
 * Syntax errors are collected instead of printed, and any error makes {@link #parse} throw,
 * so a program with invalid syntax never runs half of its statements.
 */
public final class SourceParser {

    private SourceParser() {}

    public static NeoObjectPascalParser.ProgramContext parse(CharStream input) {
        String source = displayName(input.getSourceName());
        ErrorCollector collector = new ErrorCollector(source);

        NeoObjectPascalLexer lexer = new NeoObjectPascalLexer(input);
        lexer.removeErrorListeners();
        lexer.addErrorListener(collector);
        NeoObjectPascalParser parser = new NeoObjectPascalParser(new CommonTokenStream(lexer));
        parser.removeErrorListeners();
        parser.addErrorListener(collector);

        NeoObjectPascalParser.ProgramContext program = parser.program();
        if (!collector.errors.isEmpty()) {
            throw new NeoSyntaxException(collector.errors);
        }
        return program;
    }

    private static String displayName(String sourceName) {
        if (sourceName == null || sourceName.isEmpty() || sourceName.equals(CharStream.UNKNOWN_SOURCE_NAME)) {
            return "<entrada>";
        }
        return sourceName;
    }

    private static final class ErrorCollector extends BaseErrorListener {
        private final String source;
        private final List<String> errors = new ArrayList<>();

        ErrorCollector(String source) {
            this.source = source;
        }

        @Override
        public void syntaxError(Recognizer<?, ?> recognizer, Object offendingSymbol, int line,
                                int charPositionInLine, String msg, RecognitionException e) {
            errors.add(source + ":" + line + ":" + (charPositionInLine + 1) + ": " + msg);
        }
    }
}
