const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cy', {
  weatherFriends: () => ipcRenderer.invoke('weather-friends-current'),
  onWeatherPresenter: callback => {
    const handler = (_, presenter) => callback(presenter);
    ipcRenderer.on('weather-presenter', handler);
    return () => ipcRenderer.removeListener('weather-presenter', handler);
  }
});
