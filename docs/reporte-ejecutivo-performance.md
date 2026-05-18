# Reporte Ejecutivo de Performance

## 1. Resumen

Se evaluó el endpoint `POST https://dummyjson.com/products/add` con dos niveles de carga: 50 TPS y 100 TPS, cada uno durante un minuto.

La prueba considera la generación previa de un JWT válido y el envío de un valor único en el campo `title` para cada request.

## 2. Objetivo de la prueba

Determinar si el servicio responde correctamente bajo cargas de 50 y 100 transacciones por segundo, manteniendo tiempos de respuesta menores a 10 segundos y una tasa de error controlada.

## 3. Criterios de aceptación

| Criterio | Umbral esperado |
|---|---:|
| P95 de tiempo de respuesta | < 10 segundos |
| Tiempo máximo de respuesta | < 10 segundos |
| Errores HTTP | < 1% |
| Validaciones funcionales correctas | > 95% |
| Iteraciones no ejecutadas | 0 |

## 4. Resultados

Completar esta tabla con la información generada en los reportes HTML o JSON luego de ejecutar las pruebas.

| Escenario | TPS objetivo | TPS real | Requests | Error HTTP | P95 | Resultado |
|----------|--------------|----------|----------|------------|-----|-----------|
| Smoke | N/A | N/A | 5 | 0% | 269.62 ms | OK |
| 50 TPS | 50 | 48.98 | 2939 | 47.52% | 431.68 ms | Observado |
| 100 TPS | 100 | 97.70 | 5862 | 64.37% | 481.58 ms | Observado |

## 5. Análisis de resultados

La prueba Smoke finalizó correctamente, con 5 requests ejecutados, 0% de errores HTTP y un P95 de 269.62 ms. Esto confirma que el flujo base funciona correctamente: autenticación, generación de JWT, envío de headers, body de creación de producto y validación de respuesta.

En el escenario de 50 TPS, k6 logró generar una carga real aproximada de 48.98 TPS, muy cercana al objetivo definido. Sin embargo, se observó un 47.52% de errores HTTP, principalmente asociados a respuestas 429 por límite de solicitudes. Esto indica que el servicio empieza a restringir el tráfico bajo una carga sostenida cercana a 50 TPS.

En el escenario de 100 TPS, k6 también logró aproximarse al objetivo, alcanzando 97.70 TPS reales. No obstante, el porcentaje de errores HTTP aumentó a 64.37%, lo que evidencia una mayor degradación del servicio frente al incremento de carga.

A nivel de tiempos de respuesta, los valores P95 se mantuvieron por debajo de 1 segundo en ambos escenarios de carga. Sin embargo, el alto porcentaje de errores HTTP impide considerar estable el comportamiento del endpoint para 50 TPS y 100 TPS.

## 6. Conclusión ejecutiva

El endpoint `POST /products/add` funciona correctamente en condiciones normales, lo cual fue validado mediante la prueba Smoke.

Sin embargo, al ejecutar pruebas de carga sostenida de 50 TPS y 100 TPS durante 1 minuto, el servicio presentó un alto porcentaje de respuestas HTTP 429, indicando que se superó el límite permitido de solicitudes.

Por lo tanto, se concluye que el endpoint no soporta de manera estable una carga sostenida de 50 TPS ni de 100 TPS en el ambiente evaluado. El principal factor limitante no fue el tiempo de respuesta, sino la cantidad de solicitudes rechazadas por rate limit.

Se recomienda validar con el equipo responsable si el límite de solicitudes observado corresponde a una restricción esperada del ambiente o si debe ajustarse la capacidad del servicio para soportar mayores volúmenes de tráfico.

## 7. Observaciones técnicas

- El script de k6 logró generar una carga cercana a los TPS objetivo.
- El uso de títulos únicos por request permitió evitar duplicidad en la creación de productos.
- El JWT fue generado previamente en la etapa de setup.
- Los errores HTTP 429 no corresponden a un error del script, sino a una respuesta del servicio ante exceso de solicitudes.
- El escenario de 100 TPS presentó mayor degradación que el escenario de 50 TPS.
