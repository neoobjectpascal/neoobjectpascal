package com.neoobjectpascal;

import org.antlr.v4.runtime.CharStreams;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Runs every example that needs no terminal, browser, window, network or keyboard, and fails on
 * syntax errors, uncaught runtime errors, anything printed to stderr, or a failing {@code test}.
 */
class ExamplesTest {

    private static final Path EXAMPLES = Paths.get("examples");
    private static final Pattern INTERACTIVE =
            Pattern.compile("uses\\s+[^;]*\\b(terminalink|webink|desktopink|http)\\b|ReadLn|showMenu");

    @TestFactory
    @DisplayName("non-interactive examples run cleanly")
    Stream<DynamicTest> examples() throws IOException {
        List<Path> files;
        try (Stream<Path> paths = Files.list(EXAMPLES)) {
            files = paths.filter(p -> p.toString().endsWith(".npas")).sorted().collect(Collectors.toList());
        }
        assertTrue(files.size() > 20, "examples folder not found from " + Paths.get("").toAbsolutePath());
        return files.stream()
                .filter(ExamplesTest::isNonInteractive)
                .map(p -> DynamicTest.dynamicTest(p.getFileName().toString(), () -> runExample(p)));
    }

    @TestFactory
    @DisplayName("every example parses, including the interactive ones")
    Stream<DynamicTest> allExamplesParse() throws IOException {
        try (Stream<Path> paths = Files.walk(EXAMPLES)) {
            return paths.filter(p -> p.toString().endsWith(".npas")).sorted().collect(Collectors.toList()).stream()
                    .map(p -> DynamicTest.dynamicTest(EXAMPLES.relativize(p).toString(),
                            () -> SourceParser.parse(CharStreams.fromPath(p))));
        }
    }

    @TestFactory
    @DisplayName("every internal library loads")
    Stream<DynamicTest> internalLibraries() {
        return Stream.of("math", "string", "datetime", "file", "collections")
                .map(lib -> DynamicTest.dynamicTest(lib, () -> {
                    Interpreter interp = new Interpreter();
                    interp.visit(SourceParser.parse(CharStreams.fromString("uses internal." + lib + "; begin end.")));
                }));
    }

    private static boolean isNonInteractive(Path p) {
        try {
            return !INTERACTIVE.matcher(Files.readString(p)).find();
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    private static void runExample(Path file) throws IOException {
        PrintStream out = System.out;
        PrintStream err = System.err;
        ByteArrayOutputStream errors = new ByteArrayOutputStream();
        System.setOut(new PrintStream(new ByteArrayOutputStream(), true, StandardCharsets.UTF_8));
        System.setErr(new PrintStream(errors, true, StandardCharsets.UTF_8));
        try {
            Interpreter interp = new Interpreter(EXAMPLES.toString() + "/");
            boolean isTest = file.toString().endsWith(".test.npas");
            interp.setTestMode(isTest);
            interp.visit(SourceParser.parse(CharStreams.fromPath(file)));
            for (TestResult result : interp.getTestResults()) {
                assertTrue(result.isPassed(), result.getTestName() + ": " + result.getErrorMessage());
            }
        } finally {
            System.setOut(out);
            System.setErr(err);
        }
        assertEquals("", errors.toString(StandardCharsets.UTF_8), "stderr of " + file);
    }
}
