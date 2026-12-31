'use strict';
/* 測試共用的瀏覽器啟動參數。無頭瀏覽器預設用 CPU 模擬顯示卡(SwiftShader),3D 畫面一開就吃滿 CPU:主遊戲同時開 3 份要 48 秒,用顯示晶片 3 秒。
   Windows 走 D3D11;別的系統(沒有顯示晶片的雲端機器)照舊用軟體算。畫圖的工具不用這個,免得畫出來的圖變掉。 */
module.exports = { args: process.platform === 'win32' && !process.env.SOFT_GL ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
