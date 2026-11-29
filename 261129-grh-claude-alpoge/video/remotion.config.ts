import { Config } from "@remotion/cli/config";

// 无 GPU 机器：全部走软件渲染。Remotion 的 Chromium 用 swangle/软件光栅即可，
// 本片不使用 WebGL，所以这里只把编码与并发固定下来。
Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setCrf(18);
Config.setConcurrency(10);
Config.setChromiumOpenGlRenderer("swangle");
