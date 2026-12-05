package com.neoobjectpascal.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.neoobjectpascal.Interpreter;
import org.junit.jupiter.api.Test;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WebRuntimeEventsTest {

    private static final Object PAGE = new Object();
    private static final Object CLICK = new Object();

    /** One route whose page has a single button wired to CLICK; clicks are counted. */
    private static final class FakeInterpreter extends Interpreter {
        int clicks;
        @Override public boolean isCallable(Object value) { return value == PAGE || value == CLICK; }
        @Override public Object callCallback(Object fn, List<Object> args) {
            if (fn == CLICK) { clicks++; return null; }
            Map<String, Object> props = new LinkedHashMap<>();
            props.put("onClick", CLICK);
            return WebNode.of("Button", props, List.of(WebNode.text("+1")));
        }
    }

    private static WebRuntime runtime(FakeInterpreter interp) {
        Map<String, Object> routes = new LinkedHashMap<>();
        routes.put("/", PAGE);
        return new WebRuntime(interp, routes, "t", "light");
    }

    @Test
    void eventFromTheCurrentRenderRunsItsHandler() {
        FakeInterpreter interp = new FakeInterpreter();
        WebRuntime rt = runtime(interp);
        rt.renderRoute("/");

        rt.dispatch("h1", null, rt.getRenderVersion(), "/");

        assertEquals(1, interp.clicks);
    }

    @Test
    void eventFromAnOutdatedRenderOnlyReRenders() {
        FakeInterpreter interp = new FakeInterpreter();
        WebRuntime rt = runtime(interp);
        rt.renderRoute("/");
        long stale = rt.getRenderVersion();
        rt.renderRoute("/"); // e.g. another tab rendered meanwhile

        WebRuntime.EventResult result = rt.dispatch("h1", null, stale, "/");

        assertEquals(0, interp.clicks);
        assertTrue(result.html.contains("data-webink-click"));
    }

    @Test
    void renderAndEventReportTheVersionOfTheirOwnHtml() {
        FakeInterpreter interp = new FakeInterpreter();
        WebRuntime rt = runtime(interp);
        WebRuntime.EventResult first = rt.render("/");
        rt.renderRoute("/"); // another request renders before the client reads the version

        assertEquals(first.version + 1, rt.getRenderVersion());
        WebRuntime.EventResult event = rt.dispatch("h1", null, rt.getRenderVersion(), "/");
        assertEquals(rt.getRenderVersion(), event.version);
    }

    @Test
    void integralJsonNumbersArriveAsIntegers() throws Exception {
        ObjectMapper json = new ObjectMapper();
        assertEquals(3, WebServer.jsonValue(json.readTree("3")));
        assertEquals(3.5, WebServer.jsonValue(json.readTree("3.5")));
        assertEquals(10_000_000_000L, WebServer.jsonValue(json.readTree("10000000000")));
    }

    @Test
    void onlyFlatScriptAndStyleNamesAreServed() {
        assertTrue(WebServer.isAssetName("runtime.js"));
        assertTrue(WebServer.isAssetName("chart.umd.js"));
        assertFalse(WebServer.isAssetName("../internal/math.npas"));
        assertFalse(WebServer.isAssetName("sub/runtime.js"));
        assertFalse(WebServer.isAssetName("shell.html"));
    }
}
