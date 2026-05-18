# Challenge Performance Testing - k6

Proyecto de performance testing para evaluar el endpoint `POST /products/add` de DummyJSON con k6.

## 1. Objetivo

Validar primero que el flujo base funcione correctamente mediante un **smoke test** y luego evaluar el comportamiento del endpoint bajo dos escenarios de carga solicitados en el challenge:

| Escenario | Carga objetivo | Duración |
|---|---:|---:|
| Smoke test | 1 VU / 5 iteraciones | máximo 30 segundos |
| Escenario 1 | 50 TPS | 1 minuto |
| Escenario 2 | 100 TPS | 1 minuto |

El script genera un JWT válido antes de ejecutar la carga y envía un valor único en el campo `title` por cada request.

## 2. Endpoint bajo prueba

```http
POST https://dummyjson.com/products/add
```

Headers requeridos:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

Body enviado:

```json
{
  "title": "k6-50tps-product-...",
  "price": 25.99
}
```

## 3. Generación del token

Antes de iniciar la prueba, se consume el endpoint de autenticación:

```http
POST https://dummyjson.com/auth/login
```

Body:

```json
{
  "username": "emilys",
  "password": "emilyspass",
  "expiresInMins": 30
}
```

El token obtenido se usa en el header `Authorization` de cada request de creación de producto.

## 4. Estructura del proyecto

```text
challenge-performance-pcs/
├── config/
│   └── environments.js
├── docs/
├── reports/
├── results/
├── scripts/
│   ├── run-performance.ps1
│   └── run-performance.sh
├── src/
│   ├── auth.js
│   ├── options.js
│   ├── payload.js
│   ├── productService.js
│   └── reporter.js
├── tests/
│   ├── product-add-smoke.js
│   ├── product-add-50tps.js
│   └── product-add-100tps.js
├── .github/workflows/k6-performance.yml
├── .gitignore
├── package.json
└── README.md
```

## 5. Requisitos previos

Instalar k6.

### Windows con Chocolatey

```powershell
choco install k6 -y
```

### Windows con Winget

```powershell
winget install k6 --source winget
```

### Validar instalación

```bash
k6 version
```

## 6. Ejecución local recomendada

Desde la raíz del proyecto:

### Paso 1: Ejecutar smoke test

```bash
k6 run -e ENV=qa tests/product-add-smoke.js
```

Si el smoke test falla, primero se debe corregir el flujo base antes de ejecutar carga.

### Paso 2: Ejecutar 50 TPS

```bash
k6 run -e ENV=qa tests/product-add-50tps.js
```

### Paso 3: Ejecutar 100 TPS

```bash
k6 run -e ENV=qa tests/product-add-100tps.js
```

### Ejecutar todo en Windows

```powershell
powershell -ExecutionPolicy Bypass -File scripts/run-performance.ps1 -Environment qa
```

### Ejecutar todo en Linux/Mac

```bash
sh scripts/run-performance.sh qa
```

## 7. Manejo de ambientes

Por defecto se usa `ENV=qa`.

Ambientes disponibles:

| Ambiente | Base URL |
|---|---|
| qa | https://dummyjson.com |
| cert | https://dummyjson.com |

Ejemplo para CERT:

```bash
k6 run -e ENV=cert tests/product-add-smoke.js
```

También se puede sobrescribir la URL base y las credenciales de autenticación:

```bash
k6 run -e BASE_URL=https://dummyjson.com -e AUTH_USERNAME=emilys -e AUTH_PASSWORD=emilyspass tests/product-add-smoke.js
```

> Nota: se usan `AUTH_USERNAME` y `AUTH_PASSWORD` para evitar conflicto con la variable `USERNAME` propia de Windows.

## 8. Criterios de aceptación

### Smoke test

El smoke test es una compuerta inicial. Debe aprobar al 100% antes de ejecutar carga.

| Criterio | Umbral |
|---|---:|
| Status HTTP | 201 |
| P95 del tiempo de respuesta | menor a 10 segundos |
| Errores HTTP | 0% |
| Validaciones funcionales correctas | 100% |
| Iteraciones no ejecutadas | 0 |

### Escenarios 50 TPS y 100 TPS

En carga, el objetivo es observar el comportamiento del endpoint bajo los TPS solicitados. Los HTTP 429 por rate limit se reportan como hallazgo de performance y no como error del script.

| Criterio | Umbral técnico observado |
|---|---:|
| P95 del tiempo de respuesta | menor a 10 segundos |
| Errores HTTP | reportado en resultados |
| Validaciones funcionales | reportado en resultados |
| Iteraciones no ejecutadas | reportado en resultados |

## 9. Resultados generados

Después de cada ejecución se generan archivos:

```text
results/summary-smoke.json
results/summary-50tps.json
results/summary-100tps.json
reports/report-smoke.html
reports/report-50tps.html
reports/report-100tps.html
```

Los archivos HTML están pensados como reporte ejecutivo para personas no técnicas.

## 10. Ejecución desde GitHub Actions

El workflow se puede ejecutar manualmente desde la pestaña **Actions**.

Parámetros:

- `environment`: `qa` o `cert`.
- `scenario`: `smoke`, `50`, `100` o `all`.

El pipeline instala k6, ejecuta las pruebas y publica los reportes como artefacto descargable.

## 11. Recomendación para la entrega

Nombre sugerido del repositorio:

```text
challenge-performance-pcs
```

Antes de entregar:

1. Ejecutar el smoke test.
2. Ejecutar 50 TPS.
3. Ejecutar 100 TPS.
4. Revisar los reportes HTML generados en `reports/`.
5. Completar el archivo `docs/reporte-ejecutivo-performance.md` con los resultados reales.
