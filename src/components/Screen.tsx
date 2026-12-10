import React from "react";
import { StyleProp, ViewStyle } from "react-native";
import {
  SafeAreaView,
  type Edge,
} from "react-native-safe-area-context";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: Edge[];
};

/** Root screen container with react-native-safe-area-context insets. */
export function Screen({
  children,
  style,
  edges = ["top", "left", "right"],
}: Props) {
  return (
    <SafeAreaView style={[{ flex: 1 }, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}