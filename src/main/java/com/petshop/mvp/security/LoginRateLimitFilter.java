package com.petshop.mvp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class LoginRateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_ATTEMPTS = 10;
    private static final long WINDOW_MS = 60_000L;

    private final Map<String, AttemptWindow> attempts = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equalsIgnoreCase(request.getMethod())
            || !request.getRequestURI().endsWith("/api/auth/login");
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        String key = request.getRemoteAddr();
        AttemptWindow window = attempts.computeIfAbsent(key, k -> new AttemptWindow());

        synchronized (window) {
            long now = System.currentTimeMillis();
            if (now - window.startMs > WINDOW_MS) {
                window.startMs = now;
                window.count.set(0);
            }
            if (window.count.incrementAndGet() > MAX_ATTEMPTS) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType("application/json");
                response.getWriter().write("{\"message\":\"Muitas tentativas. Aguarde um minuto.\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private static final class AttemptWindow {
        private long startMs = System.currentTimeMillis();
        private final AtomicInteger count = new AtomicInteger(0);
    }
}
