# Robótica IA — Explorer 001

## Estado de entrega
- Portal público: /robotica-ia; laboratorio propietario: /admin/robotica-ia.
- Simulación explícita en memoria del navegador, exportación JSON manual, sin publicación MQTT, sin órdenes físicas.
- GET /api/robotica/status requiere sesión confirmada y dl_is_admin(); devuelve el bloqueo.
- POST /api/robotica/telemetry devuelve 503 sin persistir ni publicar mensajes.
- supabase/pending/robotica_ia.sql es un borrador no ejecutado, fuera de las migraciones automáticas. No modifica tablas LPX.
- Firmware serial de telemetría sin pines asignados ni salidas físicas. No se compiló ni flasheó.

## Arquitectura objetivo (no conectada)
ESP32 -> MQTT sobre TLS -> gateway persistente (WSL/FastAPI o servicio existente) -> validación -> Supabase -> API de lectura autenticada -> Super Admin / MCP de solo lectura.
Vercel sirve UI y endpoints HTTP; no mantener una conexión MQTT permanente en una función serverless. Usar broker privado con ACL individuales, nunca un tópico público de prueba. MQTT: prefijo privado dl/robots/{device-id}/telemetry/v1, QoS 1, sin retención. No implementar suscripción de comandos en el ESP32 de esta fase. La cámara queda excluida de la ingesta inicial.

## Contrato propuesto
Sobre: version=1, robot_id, boot_id UUID, seq entero no negativo, observed_at UTC, metrics (distance_cm, temperature_c, humidity_pct, rssi_dbm, soil_adc, motion). Valores desconocidos son null. Rechazar valores fuera de rango, campos inesperados, mensajes grandes, tiempos anómalos, robots no registrados y duplicados; received_at lo define servidor. Límite inicial 1 muestra/5s por robot, retención a acordar. No almacenar llaves ni imágenes.
El gateway vincula identidad del dispositivo a robot_id mediante credencial individual, rotación y ACL; no confiar en robot_id enviado por el cliente. No usar service_role en firmware ni navegador.

## MCP propuesto
Herramientas futuras, aún no registradas: list_robots, get_robot_status, get_telemetry (rango limitado), get_firmware_metadata, simulate_command. Autenticación del propietario, mínimos permisos, sin herramienta de movimiento/flash. API/MCP real requiere implementación, pruebas y autorización posterior.

## Seguridad y pruebas
1. Confirmar placa, GPIO, alimentación, ubicación, conexiones e interruptor físico; dejar alimentación del motor desconectada. Confirmar adaptación de nivel del HC-SR04 al ESP32.
2. Validar firmware en banco, sin motores, una lectura por sensor, unidades y calibración. DHT11 y ultrasonido deben informar fallo como null.
3. Autorizar SQL por separado; revisar grants/RLS y probar anon, estudiante y propietario. No activar ingesta hasta definir credenciales y validar anti-replay.
4. Verificar MQTT/TLS y gateway primero solo lectura; comprobar desconexiones y lecturas atrasadas. No actualizar OTA por internet hasta verificar firma, rollback y recuperación.
5. Movimiento requiere otro diseño y aprobación: parada física y watchdog local, límites mecánicos, detección de obstáculos en la dirección del movimiento, tiempo máximo de orden, parada por pérdida de señal, área despejada. Los 25 cm de la simulación son ilustrativos, no un umbral validado para el carrito.
6. Pruebas web: página pública; redirección de visitante y rechazo de estudiante en administración; la API deniega accesos; modo real sin datos; modo simulado aislado, exportación y STOP.
