# Challenge Performance Testing · k6

Framework en JavaScript para validar el flujo de autenticación y creación de productos. Conserva los escenarios del challenge: smoke, 50 TPS y 100 TPS. La [entrega original](https://github.com/PaulSuyCa/challenge-performance-psc/tree/9a216640e99d2ea4f2a6420131c50ff0c259ff5e) y el [reporte histórico](docs/reporte-ejecutivo-performance.md) se mantienen como referencia. Los resultados de la API simulada no miden la capacidad de DummyJSON ni la de un entorno real.

## Validación reproducible

Requisitos: k6 **2.4.0**, Python 3, Bash y curl. En Windows, usa WSL o Git Bash con estas herramientas disponibles.

```bash
bash scripts/verify-smoke.sh
```

El script levanta una API efímera en `127.0.0.1:18080`. Verifica un smoke que debe aprobar y otro que devuelve HTTP 429 y debe fallar con el código 99 de k6. Se comprueban los conteos y que el JSON no contenga los datos de autenticación de `setup()`. Actions ejecuta esta misma validación en cada PR a `main` y permite lanzarla también manualmente. El workflow no ejecuta carga contra servicios externos.

## Escenarios

| Escenario | Modelo | Criterios |
| --- | --- | --- |
| Smoke | 1 VU, 5 iteraciones, máximo 30 s + término ordenado | 5 envíos, HTTP 201, 100% de transacciones válidas, 0% de errores HTTP, ninguna iteración perdida |
| 50 TPS | Tasa constante durante 60 s | 3000 envíos, >95% de transacciones válidas, <1% de errores HTTP, ninguna iteración perdida |
| 100 TPS | Tasa constante durante 60 s | 6000 envíos, >95% de transacciones válidas, <1% de errores HTTP, ninguna iteración perdida |

Para todos los escenarios, P95 y máximo quedan por debajo de 10 s. El reporte separa TPS objetivo, enviados y exitosos; estos últimos cuentan solicitudes que pasan todas las validaciones. Se contabiliza HTTP 429 por separado. El HTML refleja los thresholds evaluados por k6 en lugar de aplicar una regla distinta.

### Ejecución fuera de CI

Por defecto, `ENV=local` solo admite loopback HTTP; para ejecutar los escenarios de forma individual, inicia primero la API simulada en otra terminal:

```bash
python3 fixtures/catalog_api.py http://127.0.0.1:18080
```

```bash
k6 run tests/product-add-smoke.js
# Solo contra una instancia propia o expresamente autorizada para esa carga:
bash scripts/run-performance.sh local
```

Para QA o CERT, configura `ENV`, una `BASE_URL` HTTPS autorizada y las variables `AUTH_USERNAME` / `AUTH_PASSWORD`. No guardes credenciales en el repo. DummyJSON queda como referencia histórica, no como destino de ejecución. El script orquestador exige primero un smoke aprobado. En PowerShell, usa `./scripts/run-performance.ps1 -Environment qa` después de configurar el destino y las credenciales.

## Evidencias

Se generan reportes HTML en `reports/` y JSON en `results/`. Actions sube los resultados de los smoke positivo y negativo durante siete días. Los avisos de error evitan registrar cuerpos de respuesta y tokens.
