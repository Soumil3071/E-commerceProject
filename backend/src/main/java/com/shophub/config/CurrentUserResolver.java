package com.shophub.config;

import com.shophub.model.AuthToken;
import com.shophub.model.User;
import com.shophub.repo.AuthTokenRepository;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

@Component
public class CurrentUserResolver implements HandlerMethodArgumentResolver {
    private final AuthTokenRepository tokens;

    public CurrentUserResolver(AuthTokenRepository tokens) {
        this.tokens = tokens;
    }

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(CurrentUser.class)
                && User.class.isAssignableFrom(parameter.getParameterType());
    }

    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mav,
                                  NativeWebRequest request, WebDataBinderFactory binderFactory) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            throw ApiException.unauthorized();
        }
        return tokens.findWithUserByToken(header.substring(7).trim())
                .map(AuthToken::getUser)
                .filter(user -> !user.isBlocked())
                .orElseThrow(ApiException::unauthorized);
    }
}
