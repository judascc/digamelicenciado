# Explorer 001 v1.3.0 — instrucciones para el banco real

**Antes de encender:** guarda tu firmware anterior, desconecta la alimentación de los motores L298N y verifica el divisor de tensión en ECHO del HC-SR04 (entrada ESP32 de 3.3 V). Este firmware no escucha MQTT ni mueve el carro. No uses OTA. No compartas contraseñas ni certificados privados.

## Arduino IDE (Windows)
1. Extrae el ZIP. Instala el core ESP32 de Espressif y la biblioteca PubSubClient. Se requiere core ESP32 compatible con esp_camera y pin_sccb_sda.
2. Abre main_telemetry/main_telemetry.ino, selecciona ESP32 Dev Module y su puerto.
3. Copia secrets.example.h dentro de esa carpeta como secrets.h. Rellena la red Wi-Fi, el hostname de HiveMQ, usuario/contraseña nuevos con permiso solo para el tópico main, y el certificado CA raíz correcto según el proveedor. No uses TLS inseguro.
4. Pulsa Verificar y luego Subir solo en banco sin potencia en motores. Monitor serial 115200.
5. Repite con camera_telemetry/camera_telemetry.ino, seleccionando AI Thinker ESP32-CAM y una credencial distinta de HiveMQ. Sigue las instrucciones de tu programador para el modo de carga y reinicio. La cámara debe salir del modo de carga para funcionar.

No cambies los pines del HC-SR04 (TRIG 5, ECHO 18) salvo que cambie tu conexión. DHT11, PIR y suelo no están conectados; sus lecturas son null. La telemetría llega cada 15 s.

## HiveMQ Cloud (plan existente, sin comprar servicios)
Crea o configura las credenciales independientes con ACL exactas:
- main: publica dl/robots/explorer-001/main/telemetry/v1.
- camera: publica dl/robots/explorer-001/camera/telemetry/v1 y dl/robots/explorer-001/camera/frame/v1.
- gateway: suscribe los tres tópicos anteriores; no publica.

Las contraseñas previamente compartidas deben rotarse. Si el broker actual no permite limitar permisos a estos tópicos, detén el piloto y no actives la cámara. TLS puerto 8883 con CA verificable.

## Gateway en WSL
Desde la carpeta gateway:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp gateway.env.example gateway.env
chmod 600 gateway.env
nano gateway.env
set -a; source gateway.env; set +a
python gateway.py --camera
```
Editar gateway.env con las credenciales de suscripción. Mantener los valores entre comillas simples de shell si contienen caracteres especiales (no publicar el archivo). En este modo DRY RUN no se guarda nada ni se imprime el JPEG. No requiere token real todavía.

## Activación de recepción
Una vez que ambas placas publiquen y el gateway muestre DRY RUN:
- Generar un token local con openssl rand -hex 32. No compartirlo en chat. Colocar el mismo token en gateway.env (ROBOT_GATEWAY_TOKEN) y en Vercel (DL_ROBOT_GATEWAY_TOKEN, Production, Secret).
- En Vercel configurar DL_ROBOT_SUPABASE_SECRET con la clave secreta del proyecto digamelicenciado; nunca en los ESP32. DL_ROBOT_INGEST_ENABLED=true. Aplicar un redeploy.
- En WSL volver a cargar gateway.env y ejecutar python gateway.py --send --camera. Esperar HTTP 201.
- En https://digamelicenciado.vercel.app/admin/robotica-ia seleccionar Real. Los sensores sin conexión muestran guiones.

## Cámara bajo demanda
Conecta por serial y abre monitor 115200. Enviar CAM_ON (con nueva línea): durante 2 minutos se envía un JPEG QVGA cada 15 segundos, hasta 40 KiB. CAM_OFF detiene la captura. El flash queda apagado. En Super Admin > Real > ESP32-CAM > Consultar última imagen se carga la última captura privada. No es transmisión continua. Evita captar a personas sin permiso; no expongas la cámara por HTTP.
Al finalizar Ctrl+C en gateway y apagar las placas. La última imagen permanece privada hasta sobrescribirse o eliminarse por Storage.

## Cambios futuros
El código completo se versiona en GitHub en robotics/explorer-001; el usuario puede descargar nuevas versiones y volver a compilar/subir con Arduino IDE. No hay acceso directo a los USB ni carga automática de código. Firmware no compilado ni probado en hardware desde ChatGPT.
