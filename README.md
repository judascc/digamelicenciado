# Dígame Licenciado · Campus LPX

Motor de aprendizaje progresivo independiente de WordPress. Next.js, React, TypeScript, Supabase y Vercel. La edad cronológica no determina el nivel educativo: cada ruta tiene área, nivel y conocimientos previos.

## Recorrido
- Portal público informativo: catálogo y cronograma descriptivo; sin navegación a recursos externos. Privado: /campus, /campus/rutas, /campus/cursos/[slug], /campus/aprender/[slug] y /campus/perfil; requieren sesión. Rutas de Arduino (10 lecciones), Python y Web (2 lecciones cada una), Matemáticas, Lectura y escritura, Ciencias naturales, Ciencias sociales, Artes y Cultura digital (3 lecciones cada una); 32 lecciones en total y biblioteca WordPress.
- Registro e inicio de sesión con Supabase Auth. El piloto con cuentas permite acceso inmediato si el propietario desactiva Confirm email; se habilita solamente tras provisionar su cuenta privada. Ya no hay modo exploración de lecciones sin cuenta.
- Campus compacto; progreso y portafolio de práctica. Tres fichas consecutivas por lección: comprensión, práctica y confirmación. Un intento incorrecto conserva el bloqueo de la siguiente lección e invita a reforzar; la respuesta se valida en la RPC de Supabase.
- Tutor contextual por ficha con explicaciones, ejemplos y pistas a partir de la lección; no es IA generativa ni conserva mensajes. Se registra solo la categoría de ayuda.
- Seguimiento en Supabase: etapa, fecha de lectura y práctica, borrador y criterios, intentos idempotentes, categorías de ayuda y revisiones. La siguiente ficha exige las confirmaciones anteriores. Las métricas nuevas no reconstruyen actividad histórica. El endpoint anterior de intentos exige recargar el campus; la RPC original conserva compatibilidad, por lo que LPX no es un sistema de examen seguro.
- Super Admin privado, estadísticas reales por curso, ficha, intentos, refuerzo y pares usuario–lección, no notas ni rankings. No se muestran estadísticas inventadas ni datos personales en la vista pública.
- Colaboración docente pausada, rutas redirigidas y API de envío desactivada; tablas y borradores históricos conservados.
- Sin cobros ni certificación oficial.

## Ejecución
```bash
npm ci
npm run lint
npm run test
npm run build
```

## Backend
El proyecto educativo tiene las tablas dl_ y RPC de la migración original (incluye la migración aditiva 202612270002_lpx_learning_journey.sql). Configurar DL_BACKEND_ENABLED=true solo en producción después de revisar RLS, autenticación y privacidad. DL_SITE_URL debe coincidir con el dominio principal; /auth/callback debe estar permitido en Supabase. Las cuentas del piloto son para mayores de edad. Para acceso inmediato: Authentication → Providers → Email → Confirm email desactivado. Activar únicamente tras crear al propietario y probar las políticas de acceso. La cuenta se registra sin comprobar la titularidad del correo; configurar verificación y recuperación antes del lanzamiento general. El seed de las seis rutas nuevas está en supabase/seeds/lpx_multidisciplinary.sql (solo contenido, sin cambios de esquema).

### Propietario
El Super Admin exige usuario autenticado, no anónimo, y confirmación interna de Auth. La RPC dl_is_admin valida el UUID en dl_admins y su vínculo al propietario (dl_private.owner_config, UUID y correo exactos), de forma centralizada en la base. El login /acceso?destino=admin no admite altas públicas; una cuenta normal no obtiene permisos administrativos. El propietario debe crear primero su cuenta educativa desde Authentication → Users → Add user con una contraseña nueva y Auto Confirm User; después el operador debe autorizar exclusivamente ese UUID. No guardar credenciales en GitHub.

### Pendientes
- Validar el registro y sesión de una cuenta real y probar RLS entre dos cuentas; revisar SMTP y recuperación de cuenta antes de activar confirmación de correo.
- Revisar formalmente la política de datos y el procedimiento de derechos del titular antes de un lanzamiento masivo o atención de menores.
- Tutor generativo: requiere proveedor, presupuesto, consentimiento, límites de uso y medidas de seguridad. No se contratan servicios.
- Nuevas áreas, contenido y evaluación adaptativa más profunda requieren versionado y revisión curricular.
