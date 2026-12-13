package fyi.petitlang.portfolio.shared;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.servers.Server;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.beans.factory.annotation.AnnotatedBeanDefinition;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.ClassUtils;

/**
 * The OpenAPI document is the contract the frontend generates its types from
 * (contracts/openapi.json). Records become schemas whose fields are all
 * required, and fields annotated {@code @Nullable} are typed "X or null", so the
 * generated TypeScript matches frontend/src/lib/content/types.ts exactly.
 */
@Configuration(proxyBeanMethods = false)
class OpenApiConfig {

    private static final String BASE_PACKAGE = "fyi.petitlang.portfolio";

    @Bean
    OpenAPI petitlangOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("petitlang.fyi API")
                        .version("v1")
                        .description("Content, live service status and admin API behind https://petitlang.fyi"))
                .servers(List.of(new Server().url("https://api.petitlang.fyi")));
    }

    @Bean
    OpenApiCustomizer recordsAreRequiredAndNullableIsExplicit() {
        Map<String, Class<?>> records = recordsBySimpleName();
        return openApi -> {
            if (openApi.getComponents() == null || openApi.getComponents().getSchemas() == null) {
                return;
            }
            openApi.getComponents().getSchemas().forEach((name, schema) -> {
                Class<?> type = records.get(name);
                if (type != null) {
                    describe(schema, type.getRecordComponents());
                }
            });
        };
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    private static void describe(Schema schema, RecordComponent[] components) {
        Map<String, Schema> properties = schema.getProperties();
        if (properties == null) {
            return;
        }
        schema.setRequired(Arrays.stream(components).map(RecordComponent::getName).toList());
        Map<String, Schema> rewritten = new LinkedHashMap<>(properties);
        for (RecordComponent component : components) {
            Schema property = properties.get(component.getName());
            if (property == null || !component.getAnnotatedType().isAnnotationPresent(Nullable.class)) {
                continue;
            }
            if (property.get$ref() != null) {
                rewritten.put(component.getName(), new Schema().oneOf(List.of(
                        new Schema().$ref(property.get$ref()),
                        new Schema().types(new java.util.LinkedHashSet<>(List.of("null"))))));
            } else {
                property.addType("null");
            }
        }
        schema.setProperties(rewritten);
    }

    /** Every record under the application package, by simple name (schema names are simple names). */
    private static Map<String, Class<?>> recordsBySimpleName() {
        var scanner = new ClassPathScanningCandidateComponentProvider(false) {
            @Override
            protected boolean isCandidateComponent(AnnotatedBeanDefinition definition) {
                return "java.lang.Record".equals(definition.getMetadata().getSuperClassName());
            }
        };
        scanner.addIncludeFilter((reader, factory) ->
                "java.lang.Record".equals(reader.getClassMetadata().getSuperClassName()));
        Map<String, Class<?>> byName = new HashMap<>();
        for (var definition : scanner.findCandidateComponents(BASE_PACKAGE)) {
            Class<?> type = ClassUtils.resolveClassName(definition.getBeanClassName(), OpenApiConfig.class.getClassLoader());
            Class<?> previous = byName.put(type.getSimpleName(), type);
            if (previous != null && previous != type) {
                throw new IllegalStateException("Two records named " + type.getSimpleName()
                        + " would share one OpenAPI schema: " + previous.getName() + " and " + type.getName());
            }
        }
        return byName;
    }
}
