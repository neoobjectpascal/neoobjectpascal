package com.neoobjectpascal;

import org.antlr.v4.runtime.CharStreams;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CollectionsLibraryTest {

    private static Object eval(String expression) {
        String code = "uses internal.collections;\n"
                + "var r: Object; var xs: Object;\n"
                + "function dobro(n: Integer): Integer begin return n * 2; end;\n"
                + "function par(n: Integer): Boolean begin return n mod 2 = 0; end;\n"
                + "function soma(a, b): Integer begin return a + b; end;\n"
                + "begin xs := [3, 1, 2, 3]; r := " + expression + "; end.";
        Interpreter interp = new Interpreter();
        interp.visit(SourceParser.parse(CharStreams.fromString(code)));
        return interp.getSymbolTable().get("r").getValue();
    }

    @Test
    @DisplayName("basic queries")
    void basics() {
        assertEquals(4, eval("arraySize(xs)"));
        assertEquals(true, eval("arrayIsEmpty(createArray())"));
        assertEquals(3, eval("arrayFirst(xs)"));
        assertEquals(1, eval("arrayIndexOf(xs, 1)"));
        assertEquals(-1, eval("arrayIndexOf(xs, 9)"));
        assertEquals(2, eval("arrayCount(xs, 3)"));
        assertEquals(true, eval("arrayContains(xs, 2)"));
    }

    @Test
    @DisplayName("transformations return new arrays")
    void transformations() {
        assertEquals(List.of(1, 2, 3, 3), eval("arraySort(xs)"));
        assertEquals(List.of(3, 3, 2, 1), eval("arraySortDesc(xs)"));
        assertEquals(List.of(3, 1, 2), eval("arrayUnique(xs)"));
        assertEquals(List.of(1, 2), eval("arraySlice(xs, 1, 3)"));
        assertEquals(List.of(3, 2, 1, 3), eval("arrayReverse(xs)"));
        assertEquals(List.of(3, 1, 2, 3, 9), eval("arrayAppend(xs, 9)"));
        assertEquals(List.of(1, 2, 3), eval("arrayRange(1, 3)"));
        assertEquals(List.of(List.of(3, 1), List.of(2, 3)), eval("arrayPartition(xs, 2)"));
    }

    @Test
    @DisplayName("aggregation and higher-order functions")
    void aggregation() {
        assertEquals(9, eval("arraySum(xs)"));
        assertEquals(2.25, eval("arrayAverage(xs)"));
        assertEquals(3, eval("arrayMax(xs)"));
        assertEquals(1, eval("arrayMin(xs)"));
        assertEquals("3-1-2-3", eval("arrayJoin(xs, \"-\")"));
        assertEquals(List.of(6, 2, 4, 6), eval("arrayMap(xs, dobro)"));
        assertEquals(List.of(2), eval("arrayFilter(xs, par)"));
        assertEquals(9, eval("arrayReduce(xs, soma, 0)"));
    }

    @Test
    @DisplayName("bad arguments raise catchable errors")
    void errors() {
        assertThrows(NeoException.class, () -> eval("arraySize(42)"));
        assertThrows(NeoException.class, () -> eval("arrayMap(xs, 1)"));
    }
}
