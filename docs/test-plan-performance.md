# Plan de pruebas original del challenge

Este documento describe la entrega histórica y no las instrucciones de ejecución vigentes. Para validar el framework actual y ver sus thresholds, consulta el [README](../README.md).

# Plan de Pruebas de Performance - k6

## 1. Objetivo

Definir la estrategia de pruebas de performance para evaluar el comportamiento del endpoint `POST /products/add` bajo cargas de 50 TPS y 100 TPS durante 1 minuto.

## 2. Alcance

Se evaluará el endpoint:

`POST https://dummyjson.com/products/add`

El flujo contempla:

- Generación previa de JWT.
- Envío de header Authorization.
- Envío de header Content-Type.
- Generación de un valor único para el campo title.
- Validación de respuesta del servicio.

## 3. Flujo técnico evaluado

1. Ejecutar `POST /auth/login`.
2. Obtener el JWT generado.
3. Ejecutar `POST /products/add`.
4. Enviar `Authorization: Bearer <JWT>`.
5. Enviar `Content-Type: application/json`.
6. Generar un `title` único por cada request.
7. Validar status code, tiempo de respuesta y datos principales de respuesta.

## 4. Escenarios definidos

| Escenario | Objetivo | Duración |
|---|---:|---:|
| Smoke test | Validar que el flujo técnico funcione correctamente | Máximo 30 segundos |
| 50 TPS | Evaluar comportamiento con 50 transacciones por segundo | 1 minuto |
| 100 TPS | Evaluar comportamiento con 100 transacciones por segundo | 1 minuto |

## 5. Criterios de evaluación

### Smoke test

| Criterio | Umbral esperado |
|---|---:|
| Status HTTP | 201 |
| Errores HTTP | 0% |
| Checks correctos | 100% |
| P95 de tiempo de respuesta | < 10 segundos |

### Pruebas de carga

| Criterio | Tratamiento |
|---|---|
| TPS real | Debe acercarse al TPS objetivo |
| P95 de tiempo de respuesta | Debe ser menor a 10 segundos |
| Errores HTTP | Se reportan como hallazgo |
| HTTP 429 | Se documenta como posible rate limit |
| Iteraciones no ejecutadas | Se reportan como observación técnica |

## 6. Evidencias esperadas

Al finalizar la ejecución, se generarán evidencias en formato HTML y JSON:

| Escenario | Reporte HTML | Resumen JSON |
|---|---|---|
| Smoke test | `reports/report-smoke.html` | `results/summary-smoke.json` |
| 50 TPS | `reports/report-50tps.html` | `results/summary-50tps.json` |
| 100 TPS | `reports/report-100tps.html` | `results/summary-100tps.json` |

## 7. Comandos de ejecución

Smoke test:

```bash
k6 run -e ENV=qa tests/product-add-smoke.js