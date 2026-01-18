import { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

type Props = {
  label: string;
  error?: string;
  rightElement?: ReactNode;
} & TextInputProps;

export const LabeledInput = ({ label, error, rightElement, style, ...props }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {rightElement ? <View style={styles.right}>{rightElement}</View> : null}
      </View>
      <TextInput
        style={[styles.input, error ? styles.inputError : null, style]}
        placeholderTextColor="#8ea0b8"
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  right: {
    marginLeft: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
  },
  inputError: {
    borderColor: '#e11d48',
    backgroundColor: '#0f172a',
  },
  error: {
    color: '#e11d48',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '700',
  },
});
