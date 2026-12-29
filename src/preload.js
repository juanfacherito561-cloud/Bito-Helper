const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('bito', {
  platform: process.platform,
  version: '0.1.0'
});