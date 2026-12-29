export const cameraBucket="dl-robot-camera";
export const cameraPath="explorer-001/latest.jpg";
export const maxFrameBytes=40960;
export function validFrame(data:Uint8Array,stamp:string|null,now=Date.now()){
 if(!stamp||!/^\d{10}$/.test(stamp)||Math.abs(now-Number(stamp)*1000)>60000)return false;
 return data.length>=4&&data.length<=maxFrameBytes&&data[0]===255&&data[1]===216&&data.at(-2)===255&&data.at(-1)===217;
}
