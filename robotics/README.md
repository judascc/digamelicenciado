# Explorer 001 v1.1 — Laboratorio de solo lectura

## Archivos
- `explorer-001/main_telemetry/`: ESP32 DevKit; HC-SR04, RSSI y estado, sin órdenes.
- `explorer-001/camera_telemetry/`: AI Thinker; inicialización de cámara y RSSI, sin vídeo, flash ni órdenes.
- `gateway/`: suscriptor MQTT Python que valida tópico, frescura y origen; por defecto imprime únicamente; modo --send explícito.
- `supabase/pending/robotica_ia.sql`: SQL de la migración aditiva autorizada; consultar historial remoto antes de intentar reaplicarla.
- APIs: GET /api/robotica/status requiere propietario; POST /api/robotica/telemetry requiere configuración privada.
- El Super Admin consulta las últimas 60 lecturas de cada componente y distingue datos simulados de reales. Las simulaciones no se guardan.

## 1. Seguridad física
Guardar copias del firmware anterior. Desconectar BATERÍA / alimentación de potencia de motores, no confiar exclusivamente en software. Verificar jumpers ENA/ENB y adaptación eléctrica del sensor ECHO al nivel del ESP32 antes de conectar. Estos sketches sustituyen temporalmente el movimiento y el vídeo; nunca enviar comandos, no hacer OTA. Compilar y probar primero sin actuadores. No se ha verificado el hardware ni compilado para la placa real.

## 2. HiveMQ
Rotar las contraseñas Wi-Fi y MQTT compartidas. Crear tres credenciales privadas, una por componente y una para el gateway, si el plan existente admite ACL por tópico; si no, mantener el piloto desconectado hasta disponer de un broker aislado. No contratar un plan.
- ESP32 principal: publicar exclusivamente en `dl/robots/explorer-001/main/telemetry/v1`.
- ESP32-CAM: publicar exclusivamente en `dl/robots/explorer-001/camera/telemetry/v1`.
- Gateway: suscribirse exclusivamente a ambos tópicos, sin permisos de publicación.
- TLS puerto 8883, certificado raíz verificado del proveedor, sin setInsecure(). QoS 0 (PubSubClient), sin retención.
- No abrir puertos LAN ni publicar vídeo.

## 3. Arduino IDE
Abrir cada .ino en su carpeta; instalar PubSubClient y el core ESP32 de Espressif que incluya esp_camera. Seleccionar la placa ESP32 Dev Module o AI Thinker ESP32-CAM, respectivamente. Copiar secrets.example.h a secrets.h localmente; rellenar nueva credencial de cada dispositivo, SSID y CA raíz verificada. No compartir el archivo. Compilar primero; no flashear hasta confirmar el banco seguro y no conectar motores. Monitor serial a 115200: se imprimirá un JSON de telemetría tras sincronizar el reloj y conectar MQTT.

## 4. Gateway WSL
Desde robotics/gateway:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp gateway.env.example gateway.env
chmod 600 gateway.env
# Editar gateway.env localmente, sin subirlo a GitHub.
set -a; source gateway.env; set +a
python gateway.py
```
Este modo solo lee e imprime. Si hay muestras válidas se comprueba que la conexión funciona. No se guarda nada.

## 5. Activación de ingesta (solo tras pruebas de banco y permisos de broker)
Generar un token con `openssl rand -hex 32` en WSL. Guardarlo localmente y poner el mismo token en gateway.env como ROBOT_GATEWAY_TOKEN y en Vercel como DL_ROBOT_GATEWAY_TOKEN (Secret, Production). Configurar DL_ROBOT_SUPABASE_SECRET como clave de servidor de Supabase (nunca en ESP32, gateway o cliente). Activar DL_ROBOT_INGEST_ENABLED=true solo en Production; redeploy necesario.
La API comprueba token, versión, tipo/tamaño, reloj, robot y componente; la DB deduplica con UUID de arranque/seq y ventana de cinco segundos. No acepta órdenes. La clave de servidor debe custodiarse estrictamente. El gateway se limita al dominio de producción, no sigue redirecciones.
```bash
python gateway.py --send
```
Comprobar HTTP 201, abrir el Super Admin, seleccionar Datos reales y componente. Si aparecen 503, no se almacena ninguna medición. Si el reloj está desfasado >120 s, se rechaza el mensaje. Detener el gateway con Ctrl+C.
## Límites
El alta Explorer es configuración, no prueba de conexión; sin filas de telemetría no hay medidas reales. Wi-Fi y sensor HC-SR04 se reportan; otros sensores son null. La cámara solo anuncia la inicialización. No hay inferencia de distancia segura, navegación, streaming, endpoint de comandos, servicio pagado ni MCP específico; ChatGPT puede consultar mediante la conexión existente de Supabase. Definir retención antes de operar 24/7 (hasta 34.560 registros/día si ambas placas publican cada 5 segundos).

## Dashboard histórico recuperado (v1.2)
Inspirado en el panel propio `app/esp32data/page.tsx` del repositorio Duitama Conecta, commit histórico `f4547f8d8ab7090414c9f21cf9fc4e8768fd3dc2`. Se recuperaron la distribución de cámara, controles direccionales, modos manual/auto, velocidad, iluminación y sensores. No se copiaron los endpoints antiguos ni sus credenciales. La simulación usa un entorno geométrico en Canvas, rayos de percepción y cámara generada; el gráfico y los sensores virtuales se calculan a partir de la posición. El modo real continúa siendo de solo lectura, sin vídeo público ni órdenes. No hay nueva migración, registros de simulación persistentes ni cambios a Duitama Conecta.

## Versión 1.3 — Captura privada y telemetría
El ESP32 principal conserva los mismos pines y exclusivamente el sensor HC-SR04. Temperatura, humedad, PIR y suelo permanecen null hasta instalar los sensores; no se inventan datos. Ambos componentes publican telemetría cada 15 segundos. En el ESP32-CAM, QVGA JPEG de hasta 40 KiB, sin flash, sin servidor HTTP. Captura desactivada al arrancar: en monitor serial a 115200, enviar CAM_ON con nueva línea para habilitar 2 minutos (máximo ocho imágenes, una cada 15 s); CAM_OFF detiene la captura. No apuntar a personas sin consentimiento. El gateway requiere permiso adicional de suscripción al tópico dl/robots/explorer-001/camera/frame/v1 y la cámara permiso de publicación a ese mismo tópico. Gateway --camera incluye imágenes, por defecto solo informa tamaño. Gateway --send --camera reenvía a la API privada; no hay historial de imágenes. El endpoint GET /api/robotica/camera exige administrador; solo devuelve la última imagen y hora de recepción. El bucket dl-robot-camera es privado, máximo 40960 bytes, MIME image/jpeg, con un único objeto explorer-001/latest.jpg. No se abre ningún puerto ni se habilitan movimientos. El usuario debe decidir cuándo capturar y detener todo al terminar las pruebas; no hay nuevos planes contratados.
