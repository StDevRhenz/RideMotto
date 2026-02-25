import './styles/App.css'
import { ThemeProvider } from "@/components/theme-provider"

import MainNavigator from './navigation/MainNavigator';

const App = () => {
  return (
  <ThemeProvider>
    <MainNavigator />
  </ThemeProvider>
  )
}

export default App