"""Read-only MQTT subscriber; dry run by default. Does not publish commands."""
import argparse
import json
import os
import queue
import ssl
import threading
import time
from datetime import datetime, timezone
from urllib.request import Request, HTTPRedirectHandler, build_opener, HTTPSHandler
from urllib.parse import urlparse
import re

FRAME_TOPIC="dl/robots/explorer-001/camera/frame/v1"
MAX_FRAME=40960
TOPICS={f"dl/robots/explorer-001/{component}/telemetry/v1":component for component in ("main","camera")}

def valid(topic,payload,retained=False):
    if topic not in TOPICS or retained or len(payload)>2048:
        return None
    try:
        x=json.loads(payload)
        if not isinstance(x,dict) or x.get("robot_id")!="explorer-001" or x.get("version")!=1 or x.get("component")!=TOPICS[topic]:
            return None
        observed=datetime.strptime(x["observed_at"],"%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        if abs((datetime.now(timezone.utc)-observed).total_seconds())>120:
            return None
        return x
    except (ValueError, TypeError, KeyError, UnicodeDecodeError):
        return None

def valid_frame(payload,retained=False):
    if retained or not 15<=len(payload)<=MAX_FRAME+11:return None
    stamp,sep,frame=payload.partition(b"\n")
    if not sep or not re.fullmatch(rb"[0-9]{10}",stamp):return None
    if abs(time.time()-int(stamp))>60 or not frame.startswith(b"\xff\xd8") or not frame.endswith(b"\xff\xd9"):return None
    return stamp.decode("ascii"),frame

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

def send(url,token,x):
    req=Request(url,data=json.dumps(x,separators=(",",":")).encode(),headers={"Content-Type":"application/json","Authorization":f"Bearer {token}"},method="POST")
    opener=build_opener(NoRedirect(),HTTPSHandler(context=ssl.create_default_context()))
    with opener.open(req,timeout=8) as response:
        print(f"{x['component']} -> HTTP {response.status}",flush=True)

def forward_frame(token,stamp,frame):
    req=Request("https://digamelicenciado.vercel.app/api/robotica/camera",data=frame,headers={"Content-Type":"image/jpeg","Authorization":f"Bearer {token}","X-Captured-Unix":stamp},method="POST")
    opener=build_opener(NoRedirect(),HTTPSHandler(context=ssl.create_default_context()))
    with opener.open(req,timeout=8) as response:
        print(f"JPEG -> HTTP {response.status}",flush=True)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--send",action="store_true",help="Explicitly enable forwarding real readings to the configured API")
    parser.add_argument("--camera",action="store_true",help="Explicitly subscribe to private JPEG snapshots (no images saved locally)")
    args=parser.parse_args()
    import paho.mqtt.client as mqtt
    host=os.environ["MQTT_HOST"]
    user=os.environ["MQTT_USER"]
    password=os.environ["MQTT_PASSWORD"]
    url=os.getenv("ROBOT_INGEST_URL","")
    token=os.getenv("ROBOT_GATEWAY_TOKEN","")
    parsed=urlparse(url)
    if args.send and (parsed.scheme!="https" or parsed.hostname!="digamelicenciado.vercel.app" or parsed.path!="/api/robotica/telemetry" or parsed.query or parsed.fragment or parsed.username or parsed.password or parsed.port or not re.fullmatch(r"[a-fA-F0-9]{64}",token)):
        raise SystemExit("Configure the allowed production HTTPS URL and private token first.")
    inbox=queue.Queue(maxsize=32)
    last={}
    def worker():
        while True:
            x=inbox.get()
            try:
                if isinstance(x,tuple):
                    if args.send:forward_frame(token,*x)
                    else:print(f"DRY RUN JPEG {len(x[1])} bytes",flush=True)
                elif args.send: send(url,token,x)
                else: print("DRY RUN",json.dumps(x,separators=(",",":")),flush=True)
            except Exception as exc:
                print("Forwarding failed:",type(exc).__name__,flush=True)
            finally: inbox.task_done()
    threading.Thread(target=worker,daemon=True).start()
    c=mqtt.Client(mqtt.CallbackAPIVersion.VERSION2,client_id="explorer-gateway-"+str(os.getpid()),clean_session=True)
    c.username_pw_set(user,password)
    c.tls_set_context(ssl.create_default_context())
    c.reconnect_delay_set(2,60)
    def on_connect(client,userdata,flags,reason_code,properties):
        if not reason_code.is_failure:
            topics=[(topic,0) for topic in TOPICS]
            if args.camera:topics.append((FRAME_TOPIC,0))
            client.subscribe(topics);print("Connected; subscribed to telemetry"+(" and private JPEG" if args.camera else ""),flush=True)
        else: print("MQTT connection rejected",flush=True)
    def on_message(client,userdata,msg):
        x=valid_frame(msg.payload,msg.retain) if args.camera and msg.topic==FRAME_TOPIC else valid(msg.topic,msg.payload,msg.retain)
        if x is None:return
        now=time.monotonic()
        if now-last.get(msg.topic,-1e9)<(14 if msg.topic==FRAME_TOPIC else 4.5):return
        last[msg.topic]=now
        try:inbox.put_nowait(x)
        except queue.Full:print("Queue full; latest sample discarded",flush=True)
    c.on_connect=on_connect;c.on_message=on_message
    c.connect_async(host,8883,keepalive=30)
    c.loop_forever(retry_first_connection=True)

if __name__=="__main__":
    main()
