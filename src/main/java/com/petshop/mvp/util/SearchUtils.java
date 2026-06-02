package com.petshop.mvp.util;

public final class SearchUtils {

    private SearchUtils() {
    }

    public static String escapeRegex(String term) {
        if (term == null || term.isBlank()) {
            return "";
        }
        return term.trim().replaceAll("([\\\\.*+?\\[\\]^${}()|])", "\\\\$1");
    }
}
