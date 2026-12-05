package com.neoobjectpascal;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/**
 * {@code uses internal.collections}: utilities over the language's native arrays (java.util.List).
 * Indexes are 0-based, like {@code a[0]}. Every function returns a new array and never changes
 * the one it received.
 */
final class CollectionsLibrary {

    private CollectionsLibrary() {}

    static void register(Interpreter interp) {
        interp.registerNative("createArray", (a, i) -> new ArrayList<>());
        interp.registerNative("arraySize", (a, i) -> list(a, 0).size());
        interp.registerNative("arrayIsEmpty", (a, i) -> list(a, 0).isEmpty());
        interp.registerNative("arrayIsNotEmpty", (a, i) -> !list(a, 0).isEmpty());
        interp.registerNative("arrayFirst", (a, i) -> list(a, 0).isEmpty() ? null : list(a, 0).get(0));
        interp.registerNative("arrayLast", (a, i) -> {
            List<Object> l = list(a, 0);
            return l.isEmpty() ? null : l.get(l.size() - 1);
        });

        interp.registerNative("arrayContains", (a, i) -> indexOf(list(a, 0), arg(a, 1)) >= 0);
        interp.registerNative("arrayIndexOf", (a, i) -> indexOf(list(a, 0), arg(a, 1)));
        interp.registerNative("arrayCount", (a, i) -> {
            int count = 0;
            for (Object item : list(a, 0)) if (same(item, arg(a, 1))) count++;
            return count;
        });

        interp.registerNative("arrayReverse", (a, i) -> {
            List<Object> copy = new ArrayList<>(list(a, 0));
            Collections.reverse(copy);
            return copy;
        });
        interp.registerNative("arraySlice", (a, i) -> slice(list(a, 0), integer(a, 1), integer(a, 2)));
        interp.registerNative("arraySort", (a, i) -> sorted(list(a, 0), false));
        interp.registerNative("arraySortDesc", (a, i) -> sorted(list(a, 0), true));
        interp.registerNative("arrayUnique", (a, i) -> {
            List<Object> result = new ArrayList<>();
            for (Object item : list(a, 0)) if (indexOf(result, item) < 0) result.add(item);
            return result;
        });
        interp.registerNative("arrayConcat", (a, i) -> {
            List<Object> result = new ArrayList<>(list(a, 0));
            result.addAll(list(a, 1));
            return result;
        });
        interp.registerNative("arrayAppend", (a, i) -> {
            List<Object> result = new ArrayList<>(list(a, 0));
            result.add(arg(a, 1));
            return result;
        });

        interp.registerNative("arraySum", (a, i) -> sum(list(a, 0)));
        interp.registerNative("arrayAverage", (a, i) -> {
            List<Object> l = list(a, 0);
            if (l.isEmpty()) throw new NeoException("arrayAverage: array vazio");
            return ((Number) sum(l)).doubleValue() / l.size();
        });
        interp.registerNative("arrayMax", (a, i) -> extreme(list(a, 0), true));
        interp.registerNative("arrayMin", (a, i) -> extreme(list(a, 0), false));
        interp.registerNative("arrayJoin", (a, i) -> {
            StringBuilder sb = new StringBuilder();
            String separator = arg(a, 1) == null ? "" : String.valueOf(arg(a, 1));
            List<Object> l = list(a, 0);
            for (int k = 0; k < l.size(); k++) {
                if (k > 0) sb.append(separator);
                sb.append(l.get(k));
            }
            return sb.toString();
        });

        interp.registerNative("arrayMap", (a, i) -> {
            Object fn = callable(i, a, 1, "arrayMap");
            List<Object> result = new ArrayList<>();
            for (Object item : list(a, 0)) result.add(i.callCallback(fn, java.util.Arrays.asList(item)));
            return result;
        });
        interp.registerNative("arrayFilter", (a, i) -> {
            Object fn = callable(i, a, 1, "arrayFilter");
            List<Object> result = new ArrayList<>();
            for (Object item : list(a, 0)) {
                if (Boolean.TRUE.equals(i.callCallback(fn, java.util.Arrays.asList(item)))) result.add(item);
            }
            return result;
        });
        interp.registerNative("arrayReduce", (a, i) -> {
            Object fn = callable(i, a, 1, "arrayReduce");
            Object acc = arg(a, 2);
            for (Object item : list(a, 0)) acc = i.callCallback(fn, java.util.Arrays.asList(acc, item));
            return acc;
        });
        interp.registerNative("arrayForEach", (a, i) -> {
            Object fn = callable(i, a, 1, "arrayForEach");
            for (Object item : list(a, 0)) i.callCallback(fn, java.util.Arrays.asList(item));
            return list(a, 0);
        });

        interp.registerNative("arrayRange", (a, i) -> {
            List<Object> result = new ArrayList<>();
            for (int k = integer(a, 0); k <= integer(a, 1); k++) result.add(k);
            return result;
        });
        interp.registerNative("arrayFill", (a, i) -> new ArrayList<>(Collections.nCopies(Math.max(0, integer(a, 0)), arg(a, 1))));
        interp.registerNative("arrayZip", (a, i) -> {
            List<Object> left = list(a, 0);
            List<Object> right = list(a, 1);
            List<Object> result = new ArrayList<>();
            for (int k = 0; k < Math.min(left.size(), right.size()); k++) {
                result.add(new ArrayList<>(java.util.Arrays.asList(left.get(k), right.get(k))));
            }
            return result;
        });
        interp.registerNative("arrayPartition", (a, i) -> {
            int size = integer(a, 1);
            if (size <= 0) throw new NeoException("arrayPartition: o tamanho deve ser maior que zero");
            List<Object> l = list(a, 0);
            List<Object> result = new ArrayList<>();
            for (int k = 0; k < l.size(); k += size) result.add(new ArrayList<>(l.subList(k, Math.min(k + size, l.size()))));
            return result;
        });
    }

    // ---- helpers ----

    private static Object arg(List<Object> args, int index) {
        return index < args.size() ? args.get(index) : null;
    }

    @SuppressWarnings("unchecked")
    private static List<Object> list(List<Object> args, int index) {
        Object value = arg(args, index);
        if (value instanceof List) return (List<Object>) value;
        throw new NeoException("Esperava um array no argumento " + (index + 1) + ", recebeu " + describe(value));
    }

    private static int integer(List<Object> args, int index) {
        Object value = arg(args, index);
        if (value instanceof Number) return ((Number) value).intValue();
        throw new NeoException("Esperava um inteiro no argumento " + (index + 1) + ", recebeu " + describe(value));
    }

    private static Object callable(Interpreter interp, List<Object> args, int index, String fn) {
        Object value = arg(args, index);
        if (!interp.isCallable(value)) throw new NeoException(fn + ": o argumento " + (index + 1) + " deve ser uma função");
        return value;
    }

    private static String describe(Object value) {
        return value == null ? "nil" : value.getClass().getSimpleName();
    }

    private static boolean same(Object a, Object b) {
        if (a instanceof Number && b instanceof Number) {
            return ((Number) a).doubleValue() == ((Number) b).doubleValue();
        }
        return a == null ? b == null : a.equals(b);
    }

    private static int indexOf(List<Object> l, Object value) {
        for (int k = 0; k < l.size(); k++) if (same(l.get(k), value)) return k;
        return -1;
    }

    private static List<Object> slice(List<Object> l, int start, int end) {
        int from = Math.max(0, Math.min(start, l.size()));
        int to = Math.max(from, Math.min(end, l.size()));
        return new ArrayList<>(l.subList(from, to));
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    private static int compare(Object a, Object b) {
        if (a instanceof Number && b instanceof Number) {
            return Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue());
        }
        if (a instanceof Comparable && b != null && a.getClass() == b.getClass()) {
            return ((Comparable) a).compareTo(b);
        }
        throw new NeoException("Não é possível comparar " + describe(a) + " com " + describe(b));
    }

    private static List<Object> sorted(List<Object> l, boolean descending) {
        List<Object> copy = new ArrayList<>(l);
        Comparator<Object> order = CollectionsLibrary::compare;
        copy.sort(descending ? order.reversed() : order);
        return copy;
    }

    private static Object sum(List<Object> l) {
        boolean real = false;
        double total = 0;
        for (Object item : l) {
            if (!(item instanceof Number)) throw new NeoException("arraySum: elemento não numérico " + describe(item));
            real |= !(item instanceof Integer || item instanceof Long);
            total += ((Number) item).doubleValue();
        }
        return real ? (Object) total : (Object) (int) total;
    }

    private static Object extreme(List<Object> l, boolean max) {
        if (l.isEmpty()) return null;
        Object best = l.get(0);
        for (Object item : l) {
            int c = compare(item, best);
            if (max ? c > 0 : c < 0) best = item;
        }
        return best;
    }
}
