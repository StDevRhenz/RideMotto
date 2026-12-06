import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const mobile = path.resolve(root, '../mobile');
const admin = path.resolve(root, '../admin');
const local = (name) => path.resolve(root, 'capture', name);
export default defineConfig({
  root: local('.'), publicDir: path.resolve(root,'public'),
  plugins: [
    {name:'isolated-demo-adapters',enforce:'pre',resolveId(id,importer){
      if (!importer || !importer.replaceAll('\\','/').includes('/mobile/')) return;
      if (/\/services\//.test(id)) return local('mobile-services.ts');
      if (id.endsWith('/useAuthStore')) return local('auth.ts');
      if (id.endsWith('/IpAddress')) return local('address.ts');
      if (id.endsWith('/useCustomerSocket') || id.endsWith('/useMechanicSocket')) return local('sockets.ts');
    }},
    svgr({include:'**/mobile/**/*.svg',svgrOptions:{exportType:'default'}}), react()
  ],
  resolve:{dedupe:['react','react-dom'],alias:[
    {find:'@',replacement:path.join(admin,'src')},
    {find:/^react-native$/,replacement:path.resolve(root,'node_modules/react-native-web')},
    {find:/^@react-navigation\/native$/,replacement:local('navigation.ts')},
    {find:'react-native-safe-area-context',replacement:local('safe-area.tsx')},
    {find:'react-native-maps',replacement:local('map.tsx')},
    {find:/^leaflet$/,replacement:path.join(admin,'node_modules/leaflet/dist/leaflet-src.js')},
    {find:'react-native-calendars',replacement:path.join(mobile,'node_modules/react-native-calendars/src/index.ts')},
    {find:'expo-location',replacement:local('location.ts')},
    {find:'expo-image-picker',replacement:local('image-picker.ts')},
    {find:'expo-media-library',replacement:local('image-picker.ts')},
    {find:'expo-file-system',replacement:local('image-picker.ts')}
  ]},
  define:{global:'globalThis',__DEV__:'false', 'process.env.NODE_ENV':'"development"', 'import.meta.env.VITE_BASE_URL':'"/demo-api"','import.meta.env.VITE_UPLOADS_URL':'"http://127.0.0.1:3200"'},
  server:{port:3200,fs:{allow:[root,mobile,admin]},watch:{ignored:['**/out/**','**/evidence/**']}},
  optimizeDeps:{include:['react','react-dom','react-native-web','@react-native/normalize-colors','react-native-calendars','leaflet'],esbuildOptions:{loader:{'.js':'jsx'}}}
});
