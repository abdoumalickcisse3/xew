package studio.milk4code.xew.common.error;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import studio.milk4code.xew.common.web.RequestIdFilter;

/** Toutes les erreurs sortent au format RFC 9457 (ex-7807). */
@RestControllerAdvice
class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
    private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler
    ProblemDetail business(BusinessException e) {
        return ProblemDetail.forStatusAndDetail(e.status(), e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail conflict(ObjectOptimisticLockingFailureException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "La fête vient d'être modifiée ailleurs. Recharge-la, puis réessaie.");
    }

    @Override
    protected ResponseEntity<Object> handleMaxUploadSizeExceededException(MaxUploadSizeExceededException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(e, ProblemDetail.forStatusAndDetail(status, "Cette photo est trop lourde"), headers, status, request);
    }

    /** Laisse Spring Security répondre lui-même aux accès refusés. */
    @ExceptionHandler
    void denied(AccessDeniedException e) {
        throw e;
    }

    /** Rien d'interne ne sort : le requestId permet de retrouver l'erreur dans les journaux. */
    @ExceptionHandler
    ProblemDetail unexpected(Exception e) {
        LOG.error("Erreur inattendue", e);
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Une erreur est survenue. Réessaie dans un instant.");
        problem.setProperty(RequestIdFilter.KEY, MDC.get(RequestIdFilter.KEY));
        return problem;
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        var problem = e.getBody();
        problem.setProperty("errors", e.getFieldErrors().stream().map(f -> f.getField() + " : " + f.getDefaultMessage()).toList());
        return handleExceptionInternal(e, problem, headers, status, request);
    }
}
