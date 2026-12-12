import "./src/i18n";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { SettingsProvider } from "./src/context/SettingsContext";
import { WorkDaysProvider } from "./src/context/WorkDaysContext";
import { HomeScreen } from "./src/screens/HomeScreen";

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SettingsProvider>
        <WorkDaysProvider>
          <HomeScreen />
          <StatusBar style="dark" />
        </WorkDaysProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}