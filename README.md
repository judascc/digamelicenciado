# Dígame Licenciado · Campus LPX

Motor de aprendizaje progresivo independiente de WordPress. Next.js, React, TypeScript, Supabase y Vercel. La edad cronológica no determina el nivel educativo: cada ruta tiene área, nivel y conocimientos previos.

## Recorrido
- Portal público, rutas de Arduino (10 lecciones), Python y Web (2 lecciones cada una), Matemáticas, Lectura y escritura, Ciencias naturales, Ciencias sociales, Artes y Cultura digital (3 lecciones cada una); 32 lecciones en total y biblioteca WordPress.
- Registro e inicio de sesión con Supabase Auth. El piloto con cuentas permite acceso inmediato si el propietario desactiva Confirm email; se habilita solamente tras provisionar su cuenta privada. El modo exploración sin cuenta no sincroniza datos.
- Campus compacto; progreso y portafolio de práctica. Tres fichas consecutivas por lección: comprensión, práctica y confirmación. Un intento incorrecto conserva el bloqueo de la siguiente lección e invita a reforzar; la respuesta se valida en la RPC de Supabase.
- Tutor contextual con explicaciones, ejemplos y pistas a partir de la lección; no es IA generativa ni conserva mensajes.
- Super Admin privado, estadísticas reales por curso y pares usuario–lección, no notas ni rankings. No se muestran estadísticas inventadas ni datos personales en la vista pública.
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
El proyecto educativo tiene las tablas dl_ y RPC de la migración original (no es necesario aplicar nuevos cambios de esquema). Configurar DL_BACKEND_ENABLED=true solo en producción después de revisar RLS, autenticación y privacidad. DL_SITE_URL debe coincidir con el dominio principal; /auth/callback debe estar permitido en Supabase. Las cuentas del piloto son para mayores de edad. Para acceso inmediato: Authentication → Providers → Email → Confirm email desactivado. Activar únicamente tras crear al propietario y probar las políticas de acceso. La cuenta se registra sin comprobar la titularidad del correo; configurar verificación y recuperación antes del lanzamiento general. El seed de las seis rutas nuevas está en supabase/seeds/lpx_multidisciplinary.sql (solo contenido, sin cambios de esquema).

### Propietario
El Super Admin exige usuario autenticado y correo confirmado, UUID en dl_admins y coincidencia exacta con DL_ADMIN_USER_ID y DL_ADMIN_EMAIL configurados privadamente. El propietario debe crear primero su cuenta educativa desde Authentication → Users → Add user con una contraseña nueva y Auto Confirm User; después el operador debe autorizar exclusivamente ese UUID. No guardar credenciales en GitHub.

### Pendientes
- Validar el registro y sesión de una cuenta real y probar RLS entre dos cuentas; revisar SMTP y recuperación de cuenta antes de activar confirmación de correo.
- Revisar formalmente la política de datos y el procedimiento de derechos del titular antes de un lanzamiento masivo o atención de menores.
- Tutor generativo: requiere proveedor, presupuesto, consentimiento, límites de uso y medidas de seguridad. No se contratan servicios.
- Nuevas áreas, contenido y evaluación adaptativa más profunda requieren versionado y revisión curricular.
