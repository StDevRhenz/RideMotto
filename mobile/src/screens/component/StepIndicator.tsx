import React from "react";
import { View, StyleSheet } from "react-native";

interface StepIndicatorProps {
  currentStep: number; // 1, 2, or 3
  totalSteps?: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, totalSteps = 3 }) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: totalSteps }).map((_, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber <= currentStep;
        return (
          <View
            key={index}
            style={[styles.line, { backgroundColor: isActive ? "#3b82f6" : "#d1d5db" }]}
          />
        );
      })}
    </View>
  );
};

export default StepIndicator;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    gap: 6,
  },
  line: {
    height: 5,
    width: 60,
    borderRadius: 5,
  },
});
