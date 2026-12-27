# Dígame Licenciado · Campus LPX

Repositorio del motor educativo de Dígame Licenciado, independiente de WordPress y de otras aplicaciones. Next.js 16.2.9, React 19, TypeScript, Tailwind CSS, Supabase SSR preparado.

## Piloto: qué está funcionando
- Portal público adaptable; catálogo por áreas, curso Arduino desde cero (4 módulos, 10 lecciones), módulos preliminares de Python y Web (2 lecciones cada uno).
- LPX tipo scrolling: concepto, ejemplo, reto, criterios, reflexión y pregunta; avance secuencial; retroalimentación, repetición, portafolio autorreportado. No hay certificación verificada.
- Campus estudiante con estadísticas calculadas a partir del progreso local; sin cuentas reales hasta activar backend.
- Constructor docente de módulos y lecciones; borrador local y exportación JSON. No publica.
- Super Admin privado /admin, deniega por defecto. /demo/admin solo muestra estructura y cifras públicas del catálogo/WordPress, sin datos privados ni métricas inventadas.
- WordPress: consulta API pública (revalidación de 1 hora) y respaldo de artículos/categorías consultados el 27/12/2026. No replica artículos completos ni necesita plugin de pago. Enlace al sitio original y a eventos/tienda.

## Ejecución
```bash
npm ci
npm run dev
npm run lint
npm run test
npm run build
```

## Backend, seguridad y activación (NO aplicada)
La migración aditiva en supabase/migrations/202612270001_diglic_lpx.sql está preparada, **no autorizada para aplicar**. Usa tablas con prefijo dl_ en public, sin tocar tablas existentes, auth.users ni políticas ajenas. RLS activa, select restringido, RPC con validación transaccional de respuestas/prerrequisitos, roles otorgados solo por propietario. No usar service_role en frontend ni publicarlo. Las evaluaciones son formativas, las reflexiones autorreportadas; no usar como prueba certificada.

1. Revisar y probar la migración en ambiente aislado; pedir autorización antes de aplicarla en la base de producción existente. Verificar tablas, RPC, RLS con dos usuarios y admin.
2. Confirmar UUID de la misma cuenta propietaria usada en los proyectos anteriores e insertar **solo ese UUID** en dl_admins desde un operador autorizado. Configurar DL_ADMIN_USER_ID y DL_ADMIN_EMAIL en variables privadas del proyecto; nunca en GitHub.
3. Completar .env.example en variables de despliegue, configurar URLs de redirección de Supabase, confirmación de correo/SMTP y términos de tratamiento de datos. No cambiar site URL global de otros proyectos sin autorización.
4. Activar DL_BACKEND_ENABLED=true solamente tras validar. Confirmar login, alta, sesión, progreso persistente, postulación, RLS, revisión y admin. Si falta configuración permanece el piloto.
5. En una siguiente fase: cursos creados por docente revisados y publicados mediante versionado del catálogo; seguimiento/cohorte, rúbricas de evidencias revisadas, proyectos, mecanismos de soporte, eventos, pagos y certificados con revisión.

## Modelo comercial
Cursos, talleres, eventos, tienda de tecnología y patrocinios identificados. Reparto docente a definir por contrato, no comprometido. Tabla de transacciones explícitamente de prueba, sin integrar pasarelas ni procesar cobros. No se han creado ingresos ficticios.

## Integración editorial
WordPress sigue siendo canal de adquisición y publicación. La aplicación consume extractos, mantiene enlaces canónicos originales y enlaza a las páginas existentes. En WordPress, la página Entrar a LPX será el enlace de entrada a la app tras confirmar su URL pública. Evitar redirecciones globales o eliminar contenido.
