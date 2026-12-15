import "./src/i18n";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { PaydayLedgerProvider } from "./src/context/PaydayLedgerContext";
import { SettingsProvider } from "./src/context/SettingsContext";
import { WorkDaysProvider } from "./src/context/WorkDaysContext";
import { HomeScreen } from "./src/screens/HomeScreen";

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SettingsProvider>
        <PaydayLedgerProvider>
          <WorkDaysProvider>
            <HomeScreen />
            <StatusBar style="dark" />
          </WorkDaysProvider>
        </PaydayLedgerProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}