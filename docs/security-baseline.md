# Línea base de seguridad · 2026-12-10

El proyecto no declara dependencias npm. La revisión sí incluye el ejecutable oficial de Grafana k6: se verificó el SHA-256 del archivo Linux amd64 de k6 2.4.0 y se consultaron en OSV los 83 módulos Go con versión extraídos de su información de compilación.

| Módulo incluido | Versión | Aviso | Remediación publicada por OSV |
| --- | --- | --- | --- |
| `github.com/gorilla/websocket` | 1.5.3 | [GO-2026-6278](https://osv.dev/vulnerability/GO-2026-6278) | Revisar el rango aplicable a la rama 1.5.3 y esperar un binario oficial corregido |
| `go.opentelemetry.io/otel` | 1.46.0 | [GO-2026-6975](https://osv.dev/vulnerability/GO-2026-6975) | 1.47.0 |
| `go.opentelemetry.io/otel/sdk` y `go.opentelemetry.io/otel/trace` | 1.46.0 | [GO-2026-6974](https://osv.dev/vulnerability/GO-2026-6974), alias GHSA-q7gw-24fr-5p69 | 1.47.0 |
| `golang.org/x/crypto` | 0.58.0 | [GO-2026-5932](https://osv.dev/vulnerability/GO-2026-5932) | OSV señala una versión preliminar corregida; confirmar con la próxima versión estable de Grafana k6 |

El resultado son **cuatro avisos distintos en cinco módulos**, contando los alias una sola vez. Es una detección por versión, no una comprobación de que el smoke alcance el código afectado ni un análisis exhaustivo del runner o de la biblioteca estándar de Go. **La auditoría no está en cero.** Antes de integrar, reevaluar con un binario oficial compatible que incluya las correcciones o documentar una decisión explícita sobre los hallazgos abiertos. No usar una compilación nightly para saltar la revisión.

La validación automatizada solo usa HTTP en loopback, sin secretos, con permisos de lectura, acciones fijadas por SHA y el binario verificado por hash. Los reportes JSON excluyen el resultado de `setup()`, que contiene el token de autenticación.
