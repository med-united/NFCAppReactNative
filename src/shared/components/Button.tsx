import React, { forwardRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
} from "react-native";

import { tokens } from "@shared/theme";

import { MaterialCommunityIcons } from "@expo/vector-icons";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
}

const ButtonComponent: React.ForwardRefRenderFunction<
  TouchableOpacity,
  ButtonProps
> = ({ title, onPress, disabled, icon, style, ...props }, ref) => {
  const buttonStyles: ViewStyle[] = [styles.button];

  if (style) {
    buttonStyles.push(style as ViewStyle);
  }

  if (disabled) {
    buttonStyles.push(styles.disabledButton);
  }

  return (
    <TouchableOpacity
      ref={ref}
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      {icon && <MaterialCommunityIcons name={icon} size={24} color="white" />}
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: tokens.color.primary,
    padding: tokens.spacing.l,
    borderRadius: tokens.borderRadius,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: tokens.spacing.m,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: tokens.font.size.m,
    fontWeight: "bold",
    textAlign: "center",
  },
  disabledButton: {
    backgroundColor: tokens.color.gray,
  },
});

export const Button = forwardRef(ButtonComponent);
