export const SPECIAL_CHARACTER_PATTERN = /[!@#$%^&*(),.?":{}|<>\[\]\\/\-_+=~`';]/;

export const getPasswordRequirements = (password = "") => [
  { label: "At least 8 characters", valid: password.length >= 8 },
  { label: "1 uppercase letter (A-Z)", valid: /[A-Z]/.test(password) },
  { label: "1 lowercase letter (a-z)", valid: /[a-z]/.test(password) },
  { label: "1 number (0-9)", valid: /[0-9]/.test(password) },
  {
    label: "1 special character (!@#$%^&*_-+=~ etc.)",
    valid: SPECIAL_CHARACTER_PATTERN.test(password),
  },
];

export const getPasswordStrengthError = (password = "") => {
  const failedRequirement = getPasswordRequirements(password).find((requirement) => !requirement.valid);
  return failedRequirement ? `Password requires: ${failedRequirement.label}.` : "";
};
