import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NO_STATE_INCOME_TAX_NOTE, US_STATES, getStateByCode } from "../data/usStates";
import { colors, radius, spacing } from "../theme";

type Props = {
  visible: boolean;
  selectedCode: string;
  onSelect: (code: string) => void;
  onClose: () => void;
};

export function StatePicker({ visible, selectedCode, onSelect, onClose }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return US_STATES;
    return US_STATES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
    );
  }, [query]);

  const noTax = filtered.filter((s) => !s.hasIncomeTax);
  const withTax = filtered.filter((s) => s.hasIncomeTax);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Select state</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>Done</Text>
          </Pressable>
        </View>
        <TextInput
          style={styles.search}
          placeholder="Search state"
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        <ScrollView keyboardShouldPersistTaps="handled">
          {noTax.length > 0 ? (
            <>
              <Text style={styles.section}>No state income tax</Text>
              {noTax.map((s) => (
                <StateRow
                  key={s.code}
                  code={s.code}
                  name={s.name}
                  selected={s.code === selectedCode}
                  onPress={() => {
                    onSelect(s.code);
                    onClose();
                  }}
                />
              ))}
            </>
          ) : null}
          {withTax.length > 0 ? (
            <>
              <Text style={styles.section}>State income tax</Text>
              {withTax.map((s) => (
                <StateRow
                  key={s.code}
                  code={s.code}
                  name={s.name}
                  selected={s.code === selectedCode}
                  subtitle={`~${s.defaultWithholdingPercent}% default`}
                  onPress={() => {
                    onSelect(s.code);
                    onClose();
                  }}
                />
              ))}
            </>
          ) : null}
        </ScrollView>
        {getStateByCode(selectedCode) && !getStateByCode(selectedCode)!.hasIncomeTax ? (
          <Text style={styles.footerNote}>{NO_STATE_INCOME_TAX_NOTE}</Text>
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

function StateRow({
  code,
  name,
  selected,
  subtitle,
  onPress,
}: {
  code: string;
  name: string;
  selected: boolean;
  subtitle?: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.row, selected && styles.rowSelected]} onPress={onPress}>
      <View>
        <Text style={styles.rowName}>{name}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      <Text style={styles.rowCode}>{code}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  close: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  search: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    color: colors.text,
  },
  section: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceMuted,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.selectedLight,
  },
  rowName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  rowSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rowCode: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  footerNote: {
    fontSize: 11,
    color: colors.textSecondary,
    padding: spacing.md,
    textAlign: "center",
  },
});