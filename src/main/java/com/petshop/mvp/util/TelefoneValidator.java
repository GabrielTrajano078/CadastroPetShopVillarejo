package com.petshop.mvp.util;

public final class TelefoneValidator {

    private TelefoneValidator() {
    }

    public static boolean isValid(String telefone) {
        if (telefone == null) {
            return false;
        }
        String digits = telefone.replaceAll("\\D", "");
        return digits.length() == 10 || digits.length() == 11;
    }
}
