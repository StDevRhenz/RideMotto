### frontend (Aug 28 2025)

```bash

## Notes
Kakausapin naten ang backend using  
async/await fetch with JSON payload  
JSON.stringify send na naka json format from frontend to backend  
response.json() - pabalik sa frontend from backend  

## Command  
this command will check the current react list: npm list react-native  
this command will rebuild the whole system: npm start -- --reset-cache
this command will check if theirs a conflict dependecies: npx expo-doctor --verbose
this command will check and update the whole system: npx expo install --check

## Dependencies installed  
# Blank template set up (link: https://reactnative.dev/docs/typescript)  
npx create-expo-app@latest . --template expo-template-blank-typescript (0.79.6)  
npm install babel-preset-expo --save-dev
npm install react-native@0.79.5 (downgrade)

# Tailwind set up (link: https://www.nativewind.dev/docs/getting-started/installation)  
npm install nativewind react-native-reanimated@~3.17.4 react-native-safe-area-context@5.4.0  
npm install --dev tailwindcss@^3.4.17 prettier-plugin-tailwindcss@^0.5.11  
npx tailwindcss init  

## Other Dependencies   
npm install @react-navigation/native-stack  
npm install @react-navigation/native  
npx expo install react-native-safe-area-context
npm install @react-navigation/bottom-tabs --save
npx expo install react-native-screens react-native-worklets
npm install --save-dev prettier prettier-plugin-tailwindcss
npm install react-native-dotenv
npx expo install expo-constants
npm install dotenv
npx expo install @react-native-async-storage/async-storage
npm install @reduxjs/toolkit react-redux

expo upgrade Dependencies
npm install expo@54.0.8 (from 54.0.7 to 54.0.8) (09/17/25)

## TechStack  
--React Native + typscripts + native wind  











Future Testing Dependencies(Hindi pa na lalagay sa packagejson)
https://www.youtube.com/watch?v=0yScewOhjmU
npm install typescript ts-node @types/node --save-dev
npm install jest ts-jest @types/jest --save-dev



Dapat sa Admin side or staff ung pag edit ng specialization