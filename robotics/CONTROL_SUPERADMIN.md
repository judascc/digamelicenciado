# Control compartido Explorer 001 (fase 1)
Estado: preparado, no habilitado en producción. No aplicar SQL sin aprobación.
- API admin: GET /api/robotica/control y POST con una única acción de cámara.
- Puente USB: POST /api/robotica/control/bridge con token de control independiente.
- Migración exclusivamente aditiva: supabase/pending/robotica_camera_control.sql.
- Habilitación: DL_ROBOT_CONTROL_ENABLED=true, DL_ROBOT_CONTROL_TOKEN aleatorio
  de 64 hex, DL_ROBOT_SUPABASE_SECRET exclusivamente servidor.
- MCP 0.4.1, firmware existente 1.4.0. Puente local opcional, nunca se abre
  un servidor local público. Sesión 15 min, sin movimiento, una orden a la vez,
  expiración de 25 s y no reintento físico. ACK o estado explícito sin confirmar.
- Las imágenes se conservan en el bucket privado existente como última JPEG;
  no se modifica retención ni cámara por defecto. Se requiere gateway MQTT
  de lectura y WiFi ESP32-CAM, actualmente no verificado. Ver imagen en web
  mediante Consultar última imagen. No es streaming ni un feed visible en ChatGPT.
- Las acciones del navegador se auditan en su tabla; las del chat tienen ACK
  local, no se mezclan aún en el historial web.
