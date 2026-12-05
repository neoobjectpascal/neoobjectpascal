package com.neoobjectpascal;

import java.util.List;

/** Conversions applied when a value is stored in a typed variable or bound to a typed parameter. */
final class TypeCoercion {

    private TypeCoercion() {}

    /**
     * Declares each parameter in {@code scope}, converting the argument to the parameter's declared
     * type. Missing arguments leave the parameter unset (null); extra arguments are ignored.
     */
    static void bindParameters(SymbolTable scope, List<String> names, List<Type> types, List<Object> args) {
        for (int i = 0; i < names.size(); i++) {
            String name = names.get(i);
            Type type = types != null && i < types.size() ? types.get(i) : null;
            Object value = i < args.size() ? coerce(type, args.get(i)) : null;
            scope.put(name, new Symbol(name, type, value));
        }
    }

    static Object coerce(Type type, Object value) {
        if (type == null) return value;
        switch (type) {
            case INTEGER:
                if (value instanceof String) {
                    try { return Integer.parseInt(((String) value).trim()); }
                    catch (NumberFormatException e) { throw new NeoException("Cannot convert '" + value + "' to Integer"); }
                }
                if (value instanceof Double) return ((Double) value).intValue();
                return value;
            case REAL:
                if (value instanceof Integer) return ((Integer) value).doubleValue();
                if (value instanceof String) {
                    try { return Double.parseDouble(((String) value).trim()); }
                    catch (NumberFormatException e) { throw new NeoException("Cannot convert '" + value + "' to Real"); }
                }
                return value;
            case BOOLEAN:
                if (value instanceof String) return Boolean.parseBoolean((String) value);
                return value;
            case CURRENCY:
                if (value instanceof java.math.BigDecimal) return value;
                if (value instanceof Number) return new java.math.BigDecimal(value.toString());
                if (value instanceof String) {
                    try { return new java.math.BigDecimal(((String) value).trim()); }
                    catch (NumberFormatException e) { throw new NeoException("Cannot convert '" + value + "' to Currency"); }
                }
                return value;
            case DATE:
                if (value instanceof java.time.LocalDate) return value;
                if (value instanceof String) {
                    try { return java.time.LocalDate.parse(((String) value).trim()); }
                    catch (Exception e) { throw new NeoException("Cannot parse '" + value + "' as Date (expected yyyy-MM-dd)"); }
                }
                return value;
            case TIME:
                if (value instanceof java.time.LocalTime) return value;
                if (value instanceof String) {
                    try { return java.time.LocalTime.parse(((String) value).trim()); }
                    catch (Exception e) { throw new NeoException("Cannot parse '" + value + "' as Time (expected HH:mm[:ss])"); }
                }
                return value;
            case DATETIME:
                if (value instanceof java.time.LocalDateTime) return value;
                if (value instanceof String) {
                    try { return java.time.LocalDateTime.parse(((String) value).trim().replace(' ', 'T')); }
                    catch (Exception e) { throw new NeoException("Cannot parse '" + value + "' as DateTime (expected yyyy-MM-ddTHH:mm[:ss])"); }
                }
                return value;
            default:
                return value;
        }
    }

    static Object defaultValue(Type type) {
        if (type == null) return null;
        switch (type) {
            case INTEGER: return 0;
            case REAL: return 0.0;
            case BOOLEAN: return false;
            default: return "";
        }
    }
}
